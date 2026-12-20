import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  RecaptchaVerifier,
  signInWithCustomToken,
  signInWithPhoneNumber,
  type ConfirmationResult,
} from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Phone,
  X,
} from 'lucide-react';
import { auth } from '../firebase';
import { useApp } from '../contexts/AppContext';
import { extractFirebaseErrorCode } from '../lib/validation';
import { MnfLogo } from './MnfLogo';

type CountryChoice = 'bd' | 'outside' | null;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatBangladeshE164(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('880')) return `+${digits}`;
  if (digits.startsWith('0')) return `+88${digits}`;
  return `+880${digits}`;
}

function BiLabel({
  bn,
  en,
  className = '',
}: {
  bn: string;
  en: string;
  className?: string;
}) {
  return (
    <span className={`block leading-tight ${className}`}>
      <span className="block text-base font-extrabold">{bn}</span>
      <span className="block text-[11px] font-medium opacity-80 mt-0.5">{en}</span>
    </span>
  );
}

export function AuthModal() {
  const { authModalOpen, closeAuthModal } = useApp();

  // Country must be explicitly selected before login can proceed
  const [country, setCountry] = useState<CountryChoice>(null);

  // Bangladesh mobile OTP state
  const [mobile, setMobile] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  // Outside Bangladesh email OTP state
  const [email, setEmail] = useState('');
  const [emailOtpSent, setEmailOtpSent] = useState(false);

  // Shared 6-digit OTP boxes
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Feedback
  const [busy, setBusy] = useState(false);
  const [errorBn, setErrorBn] = useState('');
  const [errorEn, setErrorEn] = useState('');
  const [noticeBn, setNoticeBn] = useState('');
  const [noticeEn, setNoticeEn] = useState('');

  // Reset state whenever modal opens
  useEffect(() => {
    if (!authModalOpen) return;
    setCountry(null);
    setMobile('');
    setEmail('');
    setConfirmationResult(null);
    setEmailOtpSent(false);
    setOtpDigits(['', '', '', '', '', '']);
    setResendCooldown(0);
    setErrorBn('');
    setErrorEn('');
    setNoticeBn('');
    setNoticeEn('');
  }, [authModalOpen]);

  // Countdown timer for resend OTP
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  // Cleanup invisible recaptcha on unmount
  useEffect(() => {
    return () => {
      if (recaptchaRef.current) {
        try {
          recaptchaRef.current.clear();
        } catch {
          // ignore
        }
        recaptchaRef.current = null;
      }
    };
  }, []);

  if (!authModalOpen) return null;

  const clearMessages = () => {
    setErrorBn('');
    setErrorEn('');
    setNoticeBn('');
    setNoticeEn('');
  };

  const clearRecaptcha = () => {
    if (recaptchaRef.current) {
      try {
        recaptchaRef.current.clear();
      } catch {
        // ignore
      }
      recaptchaRef.current = null;
    }
    const container = document.getElementById('mnf-login-recaptcha');
    if (container) {
      container.replaceChildren();
    }
  };

  const handleClose = () => {
    clearRecaptcha();
    clearMessages();
    closeAuthModal();
  };

  const selectCountry = (next: 'bd' | 'outside') => {
    clearMessages();
    clearRecaptcha();
    setCountry(next);
    setConfirmationResult(null);
    setEmailOtpSent(false);
    setOtpDigits(['', '', '', '', '', '']);
    setResendCooldown(0);
  };

  // ---------------- 6-BOX OTP INPUT HELPERS ----------------
  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = clean;
      return next;
    });
    if (clean && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (otpDigits[index]) {
        setOtpDigits((prev) => {
          const next = [...prev];
          next[index] = '';
          return next;
        });
      } else if (index > 0) {
        otpRefs.current[index - 1]?.focus();
        setOtpDigits((prev) => {
          const next = [...prev];
          next[index - 1] = '';
          return next;
        });
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i += 1) {
      next[i] = pasted[i];
    }
    setOtpDigits(next);
    otpRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  // ---------------- OPTION 1: BANGLADESH MOBILE 6-DIGIT SMS OTP ----------------
  const sendMobileOtp = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    clearMessages();

    if (country !== 'bd') {
      setErrorBn('আগে দেশ সিলেক্ট করুন');
      setErrorEn('Please select your location first');
      return;
    }

    const e164 = formatBangladeshE164(mobile);
    if (!/^\+8801[3-9]\d{8}$/.test(e164)) {
      setErrorBn('সঠিক মোবাইল নাম্বার লিখুন (+880 1XXXXXXXXX)');
      setErrorEn('Please enter a valid Bangladesh mobile number');
      return;
    }

    setBusy(true);
    try {
      clearRecaptcha();
      recaptchaRef.current = new RecaptchaVerifier(auth, 'mnf-login-recaptcha', {
        size: 'invisible',
      });
      const result = await signInWithPhoneNumber(auth, e164, recaptchaRef.current);
      setConfirmationResult(result);
      setOtpDigits(['', '', '', '', '', '']);
      setResendCooldown(60);
      setNoticeBn(`${e164} নাম্বারে ৬ সংখ্যার OTP পাঠানো হয়েছে`);
      setNoticeEn(`6-digit OTP sent to ${e164}`);
      window.setTimeout(() => otpRefs.current[0]?.focus(), 80);
    } catch (err) {
      clearRecaptcha();
      const code = extractFirebaseErrorCode(err);
      if (code === 'auth/operation-not-allowed') {
        setErrorBn('Firebase-এ Phone OTP চালু নেই');
        setErrorEn('Please enable Phone Sign-In in Firebase Console → Authentication.');
      } else if (code === 'auth/too-many-requests') {
        setErrorBn('অনেকবার চেষ্টা হয়েছে, একটু পরে আবার চেষ্টা করুন');
        setErrorEn('Too many requests. Please wait and try again.');
      } else if (code === 'auth/invalid-phone-number') {
        setErrorBn('মোবাইল নাম্বারটি সঠিক নয়');
        setErrorEn('Invalid mobile number format.');
      } else {
        const raw = err instanceof Error ? err.message : String(err);
        setErrorBn('মোবাইলে OTP পাঠানো যায়নি');
        setErrorEn(code && !raw.includes(code) ? `${raw} (${code})` : raw);
      }
    } finally {
      setBusy(false);
    }
  };

  const verifyMobileOtp = async (e: FormEvent) => {
    e.preventDefault();
    clearMessages();

    if (country !== 'bd' || !confirmationResult) {
      setErrorBn('আগে দেশ সিলেক্ট করে OTP নিন');
      setErrorEn('Select location and request OTP first');
      return;
    }

    const code = otpDigits.join('');
    if (!/^\d{6}$/.test(code)) {
      setErrorBn('৬ সংখ্যার OTP নাম্বার লিখুন');
      setErrorEn('Please enter all 6 digits');
      return;
    }

    setBusy(true);
    try {
      await confirmationResult.confirm(code);
      handleClose();
    } catch {
      setErrorBn('ভুল OTP, আবার চেষ্টা করুন');
      setErrorEn('Incorrect or expired OTP. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  // ---------------- OPTION 2: OUTSIDE BANGLADESH EMAIL 6-DIGIT OTP ----------------
  const sendEmailOtp = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    clearMessages();

    if (country !== 'outside') {
      setErrorBn('আগে দেশ সিলেক্ট করুন');
      setErrorEn('Please select your location first');
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setErrorBn('সঠিক Email লিখুন');
      setErrorEn('Please enter a valid email address');
      return;
    }

    setBusy(true);
    try {
      const resp = await fetch('/api/login-email-otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        cooldownSeconds?: number;
        retryAfter?: number;
        messageBn?: string;
        messageEn?: string;
      };
      if (!resp.ok || !data.ok) {
        if (typeof data.retryAfter === 'number' && data.retryAfter > 0) {
          setResendCooldown(data.retryAfter);
        }
        setErrorBn(data.messageBn || 'Email-এ OTP পাঠানো যায়নি');
        setErrorEn(data.messageEn || 'Could not send 6-digit OTP email');
        return;
      }

      setEmailOtpSent(true);
      setOtpDigits(['', '', '', '', '', '']);
      setResendCooldown(data.cooldownSeconds || 60);
      setNoticeBn(`${trimmedEmail} ইমেইলে ৬ সংখ্যার OTP নাম্বার পাঠানো হয়েছে`);
      setNoticeEn(`6-digit OTP sent to ${trimmedEmail} (no link, only code)`);
      window.setTimeout(() => otpRefs.current[0]?.focus(), 80);
    } catch {
      setErrorBn('সার্ভারের সাথে সংযোগ হয়নি, আবার চেষ্টা করুন');
      setErrorEn('Could not reach server. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const verifyEmailOtp = async (e: FormEvent) => {
    e.preventDefault();
    clearMessages();

    if (country !== 'outside' || !emailOtpSent) {
      setErrorBn('আগে দেশ সিলেক্ট করে OTP নিন');
      setErrorEn('Select location and request OTP first');
      return;
    }

    const code = otpDigits.join('');
    const trimmedEmail = email.trim().toLowerCase();
    if (!/^\d{6}$/.test(code)) {
      setErrorBn('৬ সংখ্যার OTP নাম্বার লিখুন');
      setErrorEn('Please enter all 6 digits');
      return;
    }

    setBusy(true);
    try {
      const resp = await fetch('/api/login-email-otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail, code }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        customToken?: string;
        messageBn?: string;
        messageEn?: string;
      };
      if (!resp.ok || !data.ok || !data.customToken) {
        setErrorBn(data.messageBn || 'ভুল OTP, আবার চেষ্টা করুন');
        setErrorEn(data.messageEn || 'Incorrect OTP. Please try again.');
        return;
      }

      await signInWithCustomToken(auth, data.customToken);
      handleClose();
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      setErrorBn('Login সম্পন্ন করা যায়নি, আবার চেষ্টা করুন');
      setErrorEn(raw);
    } finally {
      setBusy(false);
    }
  };

  const isOtpStep =
    (country === 'bd' && Boolean(confirmationResult)) ||
    (country === 'outside' && emailOtpSent);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mnf-auth-title"
    >
      <div className="bg-white text-slate-900 rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 overflow-hidden my-auto lang-bn">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#064e3b] to-[#059669] px-5 py-4 text-white relative">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="absolute top-3.5 right-3.5 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3 pr-11">
            <MnfLogo size="sm" />
            <div id="mnf-auth-title">
              <span className="block text-xl font-extrabold leading-tight">লগইন করুন</span>
              <span className="block text-xs font-medium text-white/90 mt-0.5">
                Login with 6-Digit OTP
              </span>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
          <div id="mnf-login-recaptcha" />

          {/* Error Message (Big Bangla, small English below) */}
          {(errorBn || errorEn) && (
            <div className="rounded-2xl bg-red-50 border-2 border-red-200 text-red-800 px-4 py-3 flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-sm font-extrabold break-words">{errorBn}</p>
                {errorEn && (
                  <p className="text-[11px] font-medium text-red-700/90 mt-0.5 break-words">
                    {errorEn}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Notice Message (Big Bangla, small English below) */}
          {(noticeBn || noticeEn) && (
            <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-200 text-emerald-900 px-4 py-3 flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-sm font-extrabold break-words">{noticeBn}</p>
                {noticeEn && (
                  <p className="text-[11px] font-medium text-emerald-800/90 mt-0.5 break-words">
                    {noticeEn}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* STEP 1: MANDATORY COUNTRY SELECTION */}
          <div className="space-y-2.5">
            <div className="text-center">
              <p className="text-base font-extrabold text-slate-900">আপনি কোথায় আছেন?</p>
              <p className="text-xs font-medium text-slate-500">Select where you are located</p>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {/* Option 1: Bangladesh */}
              <button
                type="button"
                onClick={() => selectCountry('bd')}
                className={`w-full px-4 py-4 rounded-2xl border-2 text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                  country === 'bd'
                    ? 'border-[#064e3b] bg-emerald-50 text-[#064e3b] shadow-sm'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-300'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                    country === 'bd'
                      ? 'bg-[#064e3b] text-white'
                      : 'bg-emerald-50 text-[#064e3b]'
                  }`}
                >
                  <MapPin className="w-6 h-6" />
                </div>
                <BiLabel bn="১. আমি বাংলাদেশে আছি" en="I am in Bangladesh" />
              </button>

              {/* Option 2: Outside Bangladesh */}
              <button
                type="button"
                onClick={() => selectCountry('outside')}
                className={`w-full px-4 py-4 rounded-2xl border-2 text-left flex items-center gap-3.5 transition-all cursor-pointer ${
                  country === 'outside'
                    ? 'border-[#1D4ED8] bg-blue-50 text-[#1D4ED8] shadow-sm'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-blue-300'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                    country === 'outside'
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-blue-50 text-[#1D4ED8]'
                  }`}
                >
                  <Globe className="w-6 h-6" />
                </div>
                <BiLabel bn="২. আমি বিদেশে আছি" en="I am outside Bangladesh" />
              </button>
            </div>
          </div>

          {/* Block Login when no country is selected */}
          {country === null && (
            <div className="rounded-2xl bg-slate-50 border border-dashed border-slate-300 px-4 py-4 text-center">
              <p className="text-sm font-extrabold text-slate-700">
                Login করতে আগে দেশ সিলেক্ট করুন
              </p>
              <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                You must select your location before logging in
              </p>
            </div>
          )}

          {/* OPTION 1 FORM: BANGLADESH -> MOBILE NUMBER -> 6-DIGIT OTP */}
          {country === 'bd' && !confirmationResult && (
            <form onSubmit={sendMobileOtp} className="space-y-3.5 pt-2 border-t border-slate-200">
              <label htmlFor="bd-login-mobile" className="block text-slate-900">
                <BiLabel bn="মোবাইল নাম্বার লিখুন" en="Enter Mobile Number (+880)" />
              </label>

              <div className="flex items-stretch rounded-2xl border-2 border-slate-300 bg-slate-50 overflow-hidden focus-within:bg-white focus-within:border-[#059669]">
                <span className="px-3.5 bg-emerald-50 text-[#064e3b] font-extrabold text-base flex items-center border-r-2 border-slate-200 tabular-nums">
                  +880
                </span>
                <input
                  id="bd-login-mobile"
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="17XXXXXXXX"
                  className="flex-1 min-h-[54px] px-3.5 bg-transparent text-lg font-bold tabular-nums focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[56px] rounded-2xl bg-gradient-to-r from-[#064e3b] to-[#059669] text-white inline-flex items-center justify-center gap-2.5 disabled:opacity-60 cursor-pointer shadow-sm"
              >
                {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <Phone className="w-5 h-5" />}
                <BiLabel bn="OTP পাঠান" en="Send 6-Digit SMS OTP" className="text-left" />
              </button>
            </form>
          )}

          {/* OPTION 2 FORM: OUTSIDE BD -> EMAIL -> 6-DIGIT OTP (NO LINK) */}
          {country === 'outside' && !emailOtpSent && (
            <form onSubmit={sendEmailOtp} className="space-y-3.5 pt-2 border-t border-slate-200">
              <label htmlFor="outside-login-email" className="block text-slate-900">
                <BiLabel bn="Email লিখুন" en="Enter your Email address" />
              </label>

              <div className="relative">
                <Mail className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  id="outside-login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className="w-full min-h-[54px] pl-12 pr-4 rounded-2xl border-2 border-slate-300 bg-slate-50 focus:bg-white focus:border-[#1D4ED8] focus:outline-none text-base font-bold"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[56px] rounded-2xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white inline-flex items-center justify-center gap-2.5 disabled:opacity-60 cursor-pointer shadow-sm"
              >
                {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <Mail className="w-5 h-5" />}
                <BiLabel bn="OTP পাঠান" en="Send 6-Digit Email OTP" className="text-left" />
              </button>
            </form>
          )}

          {/* 6-DIGIT OTP VERIFICATION BOXES (SHARED FOR BOTH OPTIONS) */}
          {isOtpStep && (
            <form
              onSubmit={country === 'bd' ? verifyMobileOtp : verifyEmailOtp}
              className="space-y-4 pt-2 border-t border-slate-200"
            >
              <div className="text-center">
                <p className="text-base font-extrabold text-slate-900">
                  {country === 'bd'
                    ? 'মোবাইলে আসা ৬ সংখ্যার OTP লিখুন'
                    : 'Email এ আসা ৬ সংখ্যার OTP লিখুন'}
                </p>
                <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                  {country === 'bd'
                    ? 'Enter the 6-digit OTP sent to your mobile'
                    : 'Enter the 6-digit OTP number sent to your email'}
                </p>
              </div>

              <div className="flex items-center justify-center gap-2" dir="ltr">
                {otpDigits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      otpRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? 'one-time-code' : 'off'}
                    maxLength={1}
                    value={digit}
                    aria-label={`OTP digit ${index + 1}`}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    onPaste={handleOtpPaste}
                    className={`w-11 h-14 sm:w-12 sm:h-14 rounded-2xl border-2 bg-slate-50 focus:bg-white focus:outline-none text-center text-2xl font-extrabold tabular-nums ${
                      country === 'bd'
                        ? 'border-emerald-300 text-[#064e3b] focus:border-[#059669] focus:ring-2 focus:ring-emerald-100'
                        : 'border-blue-300 text-[#1D4ED8] focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-100'
                    }`}
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={busy || otpDigits.join('').length !== 6}
                className={`w-full min-h-[56px] rounded-2xl text-white inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer shadow-sm ${
                  country === 'bd'
                    ? 'bg-gradient-to-r from-[#064e3b] to-[#059669]'
                    : 'bg-[#1D4ED8] hover:bg-[#1E40AF]'
                }`}
              >
                {busy && <Loader2 className="w-5 h-5 animate-spin" />}
                <BiLabel bn="Login করুন" en="Verify OTP & Login" />
              </button>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    clearMessages();
                    setOtpDigits(['', '', '', '', '', '']);
                    if (country === 'bd') {
                      clearRecaptcha();
                      setConfirmationResult(null);
                    } else {
                      setEmailOtpSent(false);
                    }
                  }}
                  className="text-xs font-bold text-slate-600 hover:underline cursor-pointer"
                >
                  {country === 'bd' ? 'নাম্বার পরিবর্তন' : 'Email পরিবর্তন'}
                </button>

                <button
                  type="button"
                  disabled={resendCooldown > 0 || busy}
                  onClick={() => void (country === 'bd' ? sendMobileOtp() : sendEmailOtp())}
                  className="text-xs font-extrabold text-[#064e3b] disabled:text-slate-400 hover:underline cursor-pointer disabled:cursor-not-allowed"
                >
                  {resendCooldown > 0
                    ? `আবার OTP পাঠান (${resendCooldown}s)`
                    : 'আবার OTP পাঠান / Resend OTP'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
