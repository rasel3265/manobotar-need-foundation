import { ADMIN_EMAIL, BLOOD_GROUPS, type BloodGroup } from './constants';

// Regex patterns and limits mirrored directly from firebase-blueprint.json
export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const PHONE_PATTERN = /^[+0-9\-\s()]{6,30}$/;
export const OPTIONAL_PHONE_PATTERN = /^(|[+0-9\-\s()]{6,30})$/;
export const DATE_PATTERN = /^(|\d{4}-\d{2}-\d{2})$/;
export const HTTPS_URL_PATTERN = /^https:\/\/.*/;

export const LIMITS = {
  firstName: 80,
  lastName: 80,
  nameMin: 2,
  nameMax: 100,
  ageMin: 18,
  ageMax: 65,
  profileAgeMax: 75,
  phoneMin: 6,
  phoneMax: 30,
  addressMin: 2,
  addressMax: 250,
  hospitalMin: 2,
  hospitalMax: 180,
  bagsMin: 1,
  bagsMax: 20,
  emailMax: 160,
  contactMin: 4,
  contactMax: 160,
  subjectMin: 2,
  subjectMax: 160,
  messageMin: 5,
  messageMax: 2000,
  photoUrlMax: 500,
} as const;

export function isValidBloodGroup(value: string): value is BloodGroup {
  return (BLOOD_GROUPS as readonly string[]).includes(value);
}

export function sanitizeDialPhone(raw: string): string {
  return raw.replace(/[^\d+]/g, '');
}

export function toWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('880')) return digits;
  if (digits.startsWith('0')) return `88${digits}`;
  return digits;
}

export function normalizePhoneKey(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('880') && digits.length >= 13) return digits;
  if (digits.startsWith('01') && digits.length === 11) return `88${digits}`;
  if (digits.startsWith('1') && digits.length === 10) return `880${digits}`;
  return digits;
}

export function formatBdE164(raw: string): string {
  const key = normalizePhoneKey(raw);
  if (!key) return '';
  return key.startsWith('+') ? key : `+${key}`;
}

export function getDonorEligibility(lastDonationDate: string): {
  eligible: boolean;
  daysRemaining: number;
  daysSince: number | null;
} {
  if (!lastDonationDate || !DATE_PATTERN.test(lastDonationDate)) {
    return { eligible: true, daysRemaining: 0, daysSince: null };
  }
  const parsed = new Date(`${lastDonationDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { eligible: true, daysRemaining: 0, daysSince: null };
  }
  const now = new Date();
  const diffMs = now.getTime() - parsed.getTime();
  const daysSince = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const waitDays = 90;
  if (daysSince < 0) {
    return { eligible: false, daysRemaining: waitDays, daysSince: 0 };
  }
  const remaining = Math.max(0, waitDays - daysSince);
  return {
    eligible: remaining === 0,
    daysRemaining: remaining,
    daysSince,
  };
}

export function buildBloodRequestMailto(params: {
  patientName: string;
  bloodGroup: string;
  bagsNeeded: number;
  hospitalName: string;
  phone: string;
  isEmergency: boolean;
}): string {
  const urgencyLabel = params.isEmergency ? 'EMERGENCY (জরুরি)' : 'Normal (সাধারণ)';
  const subject = `[${params.isEmergency ? 'EMERGENCY ' : ''}Blood Request] ${params.bloodGroup} (${params.bagsNeeded} bag${params.bagsNeeded > 1 ? 's' : ''}) - ${params.patientName}`;
  const bodyLines = [
    'MNF - Manobotar Need Foundation (মানবতার নীড় ফাউন্ডেশন)',
    'New Blood Request Details:',
    '----------------------------------------',
    `Urgency: ${urgencyLabel}`,
    `Patient Name: ${params.patientName}`,
    `Blood Group: ${params.bloodGroup}`,
    `Bags Needed: ${params.bagsNeeded}`,
    `Hospital Name: ${params.hospitalName}`,
    `Contact Phone: ${params.phone}`,
    '----------------------------------------',
    'Sent via MNF Mobile Web App',
  ];
  return `mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
}

export function buildContactMailto(params: {
  name: string;
  contact: string;
  subject: string;
  message: string;
}): string {
  const fullSubject = `[MNF Contact] ${params.subject}`;
  const bodyLines = [
    'MNF - Manobotar Need Foundation Contact Message',
    '----------------------------------------',
    `Name: ${params.name}`,
    `Email / Phone: ${params.contact}`,
    `Subject: ${params.subject}`,
    '',
    params.message,
  ];
  return `mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent(fullSubject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
}

export function buildDonorJoinRequestMailto(params: {
  name: string;
  age?: number;
  phone: string;
  bloodGroup: string;
  address: string;
  lastDonationDate?: string;
  hasPhoto?: boolean;
}): string {
  const subject = `[Donor Join Request] ${params.bloodGroup} - ${params.name}`;
  const bodyLines = [
    'MNF - Manobotar Need Foundation (মানবতার নীড় ফাউন্ডেশন)',
    'New Request to Join as Blood Donor:',
    '----------------------------------------',
    `Name: ${params.name}`,
    ...(params.age && params.age > 0 ? [`Age: ${params.age}`] : []),
    `Blood Group: ${params.bloodGroup}`,
    `Phone Number: ${params.phone}`,
    `Address: ${params.address}`,
    `Last Donation Date: ${params.lastDonationDate || 'Not specified'}`,
    ...(params.hasPhoto ? ['Photo: Selected in app (please attach your photo to this email if needed)'] : []),
    '----------------------------------------',
    'Please review and add this donor from Add Donor (Admin Only).',
  ];
  return `mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
}

export function formatReadableDate(dateStr: string, lang: 'en' | 'bn'): string {
  if (!dateStr) return lang === 'bn' ? 'উল্লেখ নেই' : 'Not recorded';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export async function compressAvatarToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const size = 192;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function extractFirebaseErrorCode(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    return String((err as { code: unknown }).code);
  }
  return '';
}

export function isPermissionError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes('Missing or insufficient permissions') || msg.includes('PERMISSION_DENIED');
}

export function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.toLowerCase().includes('quota exceeded');
}
