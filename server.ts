import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const OTP_SECRET = process.env.OTP_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_PATTERN = /^\d{6}$/;
const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_VERIFY_ATTEMPTS = 5;
const IP_WINDOW_MS = 15 * 60 * 1000;
const IP_MAX_SENDS = 15;

interface OtpEntry {
  hash: string;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
}

interface IpRateEntry {
  count: number;
  resetAt: number;
}

interface ServiceAccountCreds {
  project_id: string;
  client_email: string;
  private_key: string;
  token_uri?: string;
}

const otpStore = new Map<string, OtpEntry>();
const ipSendStore = new Map<string, IpRateEntry>();

function hashOtp(email: string, code: string): string {
  return crypto.createHmac('sha256', OTP_SECRET).update(`login:${email}:${code}`).digest('hex');
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'hex');
  const bufB = Buffer.from(b, 'hex');
  if (bufA.length !== bufB.length || bufA.length === 0) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function checkIpSendLimit(ip: string): boolean {
  const now = Date.now();
  const current = ipSendStore.get(ip);
  if (!current || now >= current.resetAt) {
    ipSendStore.set(ip, { count: 1, resetAt: now + IP_WINDOW_MS });
    return true;
  }
  if (current.count >= IP_MAX_SENDS) return false;
  current.count += 1;
  return true;
}

function getSmtpConfig(): { host: string; port: number; user: string; pass: string } | null {
  const user = process.env.SMTP_USER?.trim() || '';
  const pass = process.env.SMTP_PASS?.trim() || '';
  if (!user || !pass) return null;
  const host =
    process.env.SMTP_HOST?.trim() ||
    (user.toLowerCase().endsWith('@gmail.com') ? 'smtp.gmail.com' : '');
  if (!host) return null;
  const port = Number(process.env.SMTP_PORT || (host === 'smtp.gmail.com' ? 465 : 587));
  return { host, port, user, pass };
}

function isEmailSenderConfigured(): boolean {
  return Boolean(getSmtpConfig());
}

function parseServiceAccount(): ServiceAccountCreds | null {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ServiceAccountCreds>;
    if (
      typeof parsed.project_id === 'string' &&
      typeof parsed.client_email === 'string' &&
      typeof parsed.private_key === 'string'
    ) {
      return {
        project_id: parsed.project_id,
        client_email: parsed.client_email,
        private_key: parsed.private_key.replace(/\\n/g, '\n'),
        token_uri: typeof parsed.token_uri === 'string' ? parsed.token_uri : undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

async function getGoogleAdminAccessToken(sa: ServiceAccountCreds): Promise<string> {
  const tokenUri = sa.token_uri || 'https://oauth2.googleapis.com/token';
  const nowSec = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/identitytoolkit',
      aud: tokenUri,
      iat: nowSec,
      exp: nowSec + 3600,
    })
  ).toString('base64url');

  const signer = crypto.createSign('RSA-SHA256');
  signer.update(`${header}.${payload}`);
  const signature = signer.sign(sa.private_key, 'base64url');
  const resp = await fetch(tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${header}.${payload}.${signature}`,
    }).toString(),
  });
  if (!resp.ok) throw new Error(`Admin token exchange failed (${resp.status})`);
  const data = (await resp.json()) as { access_token?: string };
  if (!data.access_token) throw new Error('Missing access_token');
  return data.access_token;
}

function createFirebaseCustomToken(sa: ServiceAccountCreds, uid: string): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({
      iss: sa.client_email,
      sub: sa.client_email,
      aud: 'https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit',
      iat: nowSec,
      exp: nowSec + 3600,
      uid,
    })
  ).toString('base64url');

  const signer = crypto.createSign('RSA-SHA256');
  signer.update(`${header}.${payload}`);
  const signature = signer.sign(sa.private_key, 'base64url');
  return `${header}.${payload}.${signature}`;
}

async function ensureAuthUidByEmail(sa: ServiceAccountCreds, email: string): Promise<string> {
  const accessToken = await getGoogleAdminAccessToken(sa);
  const baseUrl = `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(sa.project_id)}`;
  const headers = {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
  };

  const lookupResp = await fetch(`${baseUrl}/accounts:lookup`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ email: [email] }),
  });
  if (lookupResp.ok) {
    const data = (await lookupResp.json()) as { users?: Array<{ localId?: string }> };
    const existingUid = data.users?.[0]?.localId;
    if (existingUid) return existingUid;
  }

  const createResp = await fetch(`${baseUrl}/accounts`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ email, emailVerified: true }),
  });
  if (!createResp.ok) {
    throw new Error(`Account creation failed (${createResp.status})`);
  }
  const created = (await createResp.json()) as { localId?: string };
  if (!created.localId) throw new Error('Missing localId on created account');
  return created.localId;
}

async function sendOtpEmail(recipient: string, code: string): Promise<void> {
  const smtp = getSmtpConfig();
  if (!smtp) throw new Error('SMTP not configured');

  const fromAddress = process.env.EMAIL_FROM?.trim() || smtp.user;
  const subject = `${code} - মানবতার নীড় ফাউন্ডেশন লগইন OTP`;
  const textBody = [
    'মানবতার নীড় ফাউন্ডেশন (Manobotar Need Foundation)',
    '',
    `আপনার ৬ সংখ্যার লগইন OTP কোড: ${code}`,
    `Your 6-digit login OTP code is: ${code}`,
    '',
    'এই কোডটির মেয়াদ ১০ মিনিট। কারও সাথে শেয়ার করবেন না।',
    'This code expires in 10 minutes. Do not share it with anyone.',
  ].join('\n');

  const htmlBody = `
    <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:460px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;background:#ffffff;">
      <h2 style="margin:0 0 4px;color:#064e3b;font-size:20px;">মানবতার নীড় ফাউন্ডেশন</h2>
      <p style="margin:0 0 18px;color:#059669;font-size:13px;font-weight:600;">Manobotar Need Foundation</p>
      <p style="margin:0 0 12px;color:#1e293b;font-size:15px;">আপনার ৬ সংখ্যার লগইন OTP কোড:<br/><span style="font-size:12px;color:#64748b;">Your 6-digit login OTP code:</span></p>
      <div style="margin:16px 0;padding:18px;border-radius:12px;background:#ecfdf5;border:2px solid #059669;text-align:center;">
        <span style="font-size:34px;font-weight:800;letter-spacing:10px;color:#064e3b;font-family:monospace;">${code}</span>
      </div>
      <p style="margin:0;color:#64748b;font-size:12px;line-height:1.5;">
        এই কোডটির মেয়াদ ১০ মিনিট। কারও সাথে শেয়ার করবেন না।<br/>
        This code expires in 10 minutes. Do not share it with anyone.
      </p>
    </div>
  `.trim();

  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.port === 465,
    auth: {
      user: smtp.user,
      pass: smtp.pass,
    },
  });

  await transporter.sendMail({
    from: fromAddress,
    to: recipient,
    subject,
    text: textBody,
    html: htmlBody,
  });
}

setInterval(() => {
  const now = Date.now();
  for (const [k, v] of otpStore.entries()) {
    if (now >= v.expiresAt) otpStore.delete(k);
  }
  for (const [k, v] of ipSendStore.entries()) {
    if (now >= v.resetAt) ipSendStore.delete(k);
  }
}, 5 * 60 * 1000).unref();

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/login-email-otp/send', async (req: Request, res: Response) => {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!rawEmail || rawEmail.length > 160 || !EMAIL_PATTERN.test(rawEmail)) {
      res.status(400).json({
        ok: false,
        messageBn: 'সঠিক Email লিখুন',
        messageEn: 'Please enter a valid email address',
      });
      return;
    }

    if (!isEmailSenderConfigured()) {
      res.status(503).json({
        ok: false,
        error: 'smtp_not_configured',
        messageBn: 'Email OTP পাঠাতে Settings → Secrets-এ SMTP_USER এবং SMTP_PASS (Gmail App Password) দিন',
        messageEn: 'Add SMTP_USER and SMTP_PASS (Gmail App Password) in Settings → Secrets to send 6-digit OTP emails.',
      });
      return;
    }

    const ip = req.ip || 'unknown';
    if (!checkIpSendLimit(ip)) {
      res.status(429).json({
        ok: false,
        messageBn: 'অনেকবার চেষ্টা হয়েছে, কিছুক্ষণ পরে আবার চেষ্টা করুন',
        messageEn: 'Too many requests, please wait a few minutes.',
      });
      return;
    }

    const existing = otpStore.get(rawEmail);
    const now = Date.now();
    if (existing && now - existing.lastSentAt < RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((RESEND_COOLDOWN_MS - (now - existing.lastSentAt)) / 1000);
      res.status(429).json({
        ok: false,
        retryAfter: waitSec,
        messageBn: `আবার কোড নিতে ${waitSec} সেকেন্ড অপেক্ষা করুন`,
        messageEn: `Please wait ${waitSec} seconds before resending.`,
      });
      return;
    }

    const code = String(crypto.randomInt(100000, 1000000));
    otpStore.set(rawEmail, {
      hash: hashOtp(rawEmail, code),
      expiresAt: now + OTP_TTL_MS,
      attempts: 0,
      lastSentAt: now,
    });

    try {
      await sendOtpEmail(rawEmail, code);
      res.json({ ok: true, cooldownSeconds: Math.floor(RESEND_COOLDOWN_MS / 1000) });
    } catch (err) {
      otpStore.delete(rawEmail);
      const msg = err instanceof Error ? err.message : 'SMTP error';
      console.error('Login Email OTP send error:', msg);
      res.status(502).json({
        ok: false,
        messageBn: 'Email-এ OTP পাঠানো যায়নি, আবার চেষ্টা করুন',
        messageEn: 'Could not send 6-digit OTP email. Please check SMTP settings.',
      });
    }
  });

  app.post('/api/login-email-otp/verify', async (req: Request, res: Response) => {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const rawCode = typeof req.body?.code === 'string' ? req.body.code.trim() : '';

    if (!EMAIL_PATTERN.test(rawEmail)) {
      res.status(400).json({
        ok: false,
        messageBn: 'সঠিক Email লিখুন',
        messageEn: 'Please enter a valid email address',
      });
      return;
    }
    if (!CODE_PATTERN.test(rawCode)) {
      res.status(400).json({
        ok: false,
        messageBn: '৬ সংখ্যার OTP নাম্বার লিখুন',
        messageEn: 'Please enter the full 6-digit OTP number',
      });
      return;
    }

    const entry = otpStore.get(rawEmail);
    if (!entry) {
      res.status(400).json({
        ok: false,
        messageBn: 'কোনো সক্রিয় OTP নেই, আবার কোড পাঠান',
        messageEn: 'No active OTP found. Please resend.',
      });
      return;
    }
    if (Date.now() >= entry.expiresAt) {
      otpStore.delete(rawEmail);
      res.status(400).json({
        ok: false,
        messageBn: 'OTP এর মেয়াদ শেষ হয়েছে, আবার কোড পাঠান',
        messageEn: 'OTP expired. Please request a new code.',
      });
      return;
    }
    if (entry.attempts >= MAX_VERIFY_ATTEMPTS) {
      otpStore.delete(rawEmail);
      res.status(429).json({
        ok: false,
        messageBn: 'অনেকবার ভুল হয়েছে, আবার কোড পাঠান',
        messageEn: 'Too many wrong attempts. Please request a new code.',
      });
      return;
    }

    if (!safeEqualHex(entry.hash, hashOtp(rawEmail, rawCode))) {
      entry.attempts += 1;
      if (entry.attempts >= MAX_VERIFY_ATTEMPTS) otpStore.delete(rawEmail);
      res.status(400).json({
        ok: false,
        messageBn: 'ভুল OTP, আবার চেষ্টা করুন',
        messageEn: 'Incorrect OTP, please try again',
      });
      return;
    }

    const sa = parseServiceAccount();
    if (!sa) {
      res.status(503).json({
        ok: false,
        error: 'admin_not_configured',
        messageBn: 'Email OTP দিয়ে Login চালু করতে Settings → Secrets-এ FIREBASE_SERVICE_ACCOUNT_JSON দিন',
        messageEn: 'Add FIREBASE_SERVICE_ACCOUNT_JSON in Settings → Secrets to complete Email OTP login.',
      });
      return;
    }

    try {
      const uid = await ensureAuthUidByEmail(sa, rawEmail);
      otpStore.delete(rawEmail);
      const customToken = createFirebaseCustomToken(sa, uid);
      res.json({ ok: true, customToken });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Auth token error';
      console.error('Custom token error:', msg);
      res.status(502).json({
        ok: false,
        messageBn: 'Login সম্পন্ন করা যায়নি, আবার চেষ্টা করুন',
        messageEn: 'Could not complete login right now.',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Not Found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

void startServer();
