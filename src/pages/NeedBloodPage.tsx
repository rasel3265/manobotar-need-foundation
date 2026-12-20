import { useState, type FormEvent } from 'react';
import { addDoc, collection, getDocs, limit, query, serverTimestamp, where } from 'firebase/firestore';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Droplet,
  Home,
  Loader2,
  Mail,
  PhoneCall,
  RotateCcw,
  Search,
  Send,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { ADMIN_EMAIL, BLOOD_GROUPS } from '../lib/constants';
import {
  isPermissionError,
  isValidBloodGroup,
  LIMITS,
  PHONE_PATTERN,
  sanitizeDialPhone,
} from '../lib/validation';

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_ACCESS_KEY = 'dfcc0fa8-9c2f-4769-8565-9eb9efe25eac';

const RELATION_OPTIONS = [
  { value: 'I Am Patient', label: 'আমি নিজেই রোগী / I Am Patient' },
  { value: 'My Brother', label: 'আমার ভাই / My Brother' },
  { value: 'My Sister', label: 'আমার বোন / My Sister' },
  { value: 'My Son', label: 'আমার ছেলে / My Son' },
  { value: 'My Daughter', label: 'আমার মেয়ে / My Daughter' },
  { value: 'My Husband', label: 'আমার স্বামী / My Husband' },
  { value: 'My Wife', label: 'আমার স্ত্রী / My Wife' },
  { value: 'My Father', label: 'আমার বাবা / My Father' },
  { value: 'My Mother', label: 'আমার মা / My Mother' },
  { value: 'My Relative', label: 'আমার আত্মীয় / My Relative' },
  { value: 'My Friend', label: 'আমার বন্ধু / My Friend' },
  { value: 'My Female Friend', label: 'আমার বান্ধবী / My Female Friend' },
] as const;

const BAG_OPTIONS = [
  { value: '1 Bag', count: 1, label: '১ ব্যাগ / 1 Bag' },
  { value: '2 Bag', count: 2, label: '২ ব্যাগ / 2 Bag' },
  { value: '3 Bag', count: 3, label: '৩ ব্যাগ / 3 Bag' },
  { value: '4 Bag', count: 4, label: '৪ ব্যাগ / 4 Bag' },
  { value: '5 Bag', count: 5, label: '৫ ব্যাগ / 5 Bag' },
  { value: 'More Than 5 Bag', count: 6, label: '৫ ব্যাগের বেশি / More Than 5 Bag' },
] as const;

const HEMOGLOBIN_OPTIONS = [
  { value: 'Below 4', label: '৪ এর নিচে / Below 4' },
  { value: '4-5', label: '4-5' },
  { value: '5-6', label: '5-6' },
  { value: '6-7', label: '6-7' },
  { value: '7-8', label: '7-8' },
  { value: '8-9', label: '8-9' },
  { value: '9-10', label: '9-10' },
  { value: '10-11', label: '10-11' },
  { value: '11-12', label: '11-12' },
  { value: 'Above 12', label: '১২ এর উপরে / Above 12' },
  { value: "Don't Know", label: 'জানা নেই / Don\'t Know' },
] as const;

type ApplicantType = 'I Am Patient' | 'Other Person';

interface SubmittedSummary {
  plainText: string;
  mailtoUrl: string;
}

interface SearchDonorItem {
  id: string;
  name: string;
  bloodGroup: string;
  phone: string;
  district: string;
  upazila: string;
  currentAddress: string;
  availability: 'Available' | 'Not Available';
  consent: boolean;
}

function BilingualLabel({
  htmlFor,
  bn,
  en,
  required,
  className = '',
}: {
  htmlFor?: string;
  bn: string;
  en: string;
  required?: boolean;
  className?: string;
}) {
  return (
    <label htmlFor={htmlFor} className={`block mb-1.5 leading-tight ${className}`}>
      <span className="block text-[13.5px] font-bold text-slate-900">
        {bn}
        {required && <span className="text-[#D32F2F] ml-0.5">*</span>}
      </span>
      <span className="block text-[11px] font-medium text-slate-500 mt-0.5">{en}</span>
    </label>
  );
}

export function NeedBloodPage() {
  const { user, profile, setPage } = useApp();

  // ---------------- Find Blood Donor Search System ----------------
  const [searchGroup, setSearchGroup] = useState('');
  const [searchDistrict, setSearchDistrict] = useState('');
  const [searchBusy, setSearchBusy] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchDonorItem[]>([]);
  const [searchError, setSearchError] = useState('');

  // ---------------- Blood Request Form ----------------
  const [applicantType, setApplicantType] = useState<ApplicantType>('I Am Patient');
  const [guardianMobile, setGuardianMobile] = useState('');
  const [applicantName, setApplicantName] = useState(
    profile ? `${profile.firstName} ${profile.lastName}`.trim() : ''
  );
  const [applicantMobile, setApplicantMobile] = useState(profile?.phone || '');
  const [patientName, setPatientName] = useState('');
  const [patientMobile, setPatientMobile] = useState(profile?.phone || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [relation, setRelation] = useState<string>('I Am Patient');
  const [patientProblem, setPatientProblem] = useState('');
  const [bloodGroup, setBloodGroup] = useState<string>('O+');
  const [kotoBag, setKotoBag] = useState<string>('1 Bag');
  const [hemoglobin, setHemoglobin] = useState<string>("Don't Know");
  const [bloodDate, setBloodDate] = useState('');
  const [bloodTime, setBloodTime] = useState('');
  const [bloodPlace, setBloodPlace] = useState('');
  const [hospitalName, setHospitalName] = useState('');
  const [location, setLocation] = useState('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fallbackSummary, setFallbackSummary] = useState<SubmittedSummary | null>(null);
  const [submitted, setSubmitted] = useState<SubmittedSummary | null>(null);
  const [copied, setCopied] = useState(false);

  const handleFindDonors = async (e: FormEvent) => {
    e.preventDefault();
    setSearchError('');
    setSearchBusy(true);
    setHasSearched(true);

    try {
      const q = query(collection(db, 'donors'), where('listed', '==', true), limit(100));
      const snap = await getDocs(q);
      const distQuery = searchDistrict.trim().toLowerCase();

      const matches: SearchDonorItem[] = snap.docs
        .map((docSnap) => {
          const d = docSnap.data();
          const availability: 'Available' | 'Not Available' =
            d.availability === 'Not Available' ? 'Not Available' : 'Available';
          return {
            id: docSnap.id,
            name: String(d.name || ''),
            bloodGroup: String(d.bloodGroup || ''),
            phone: String(d.phone || ''),
            district: String(d.district || ''),
            upazila: String(d.upazila || ''),
            currentAddress: String(d.currentAddress || ''),
            availability,
            consent: typeof d.consent === 'boolean' ? d.consent : true,
          };
        })
        .filter((item) => {
          if (searchGroup && item.bloodGroup !== searchGroup) return false;
          if (distQuery) {
            const loc = `${item.district} ${item.upazila} ${item.currentAddress}`.toLowerCase();
            if (!loc.includes(distQuery)) return false;
          }
          return true;
        });

      setSearchResults(matches);
    } catch (err) {
      setSearchResults([]);
      if (!isPermissionError(err)) {
        try {
          handleFirestoreError(err, OperationType.LIST, 'donors');
        } catch {
          // Show clean bilingual message below
        }
        setSearchError(
          'রক্তদাতা খুঁজতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন। / Could not load donors. Please try again.'
        );
      }
    } finally {
      setSearchBusy(false);
    }
  };

  const handleApplicantTypeChange = (next: ApplicantType) => {
    setApplicantType(next);
    if (next === 'I Am Patient') {
      setRelation('I Am Patient');
    } else if (relation === 'I Am Patient') {
      setRelation('My Relative');
    }
  };

  const buildSummary = (): SubmittedSummary => {
    const lines = [
      'MNFBD - Manobotar Need Foundation (মানবতার নীড় ফাউন্ডেশন)',
      'New Blood Request Details:',
      '----------------------------------------',
      `Applicant Type: ${applicantType}`,
      ...(applicantType === 'I Am Patient'
        ? [`Guardian Mobile: ${guardianMobile.trim()}`]
        : [
            `Applicant Name: ${applicantName.trim()}`,
            `Applicant Mobile: ${applicantMobile.trim()}`,
          ]),
      `Patient Name: ${patientName.trim()}`,
      `Patient Mobile: ${patientMobile.trim()}`,
      ...(email.trim() ? [`Email: ${email.trim()}`] : []),
      `Relation: ${relation}`,
      `Patient Problem: ${patientProblem.trim()}`,
      `Blood Group: ${bloodGroup}`,
      `Bags Needed: ${kotoBag}`,
      `Hemoglobin: ${hemoglobin}`,
      `Blood Date: ${bloodDate}`,
      `Blood Time: ${bloodTime}`,
      `District / Place: ${bloodPlace.trim()}`,
      `Hospital Name: ${hospitalName.trim()}`,
      `Hospital Address: ${location.trim()}`,
      '----------------------------------------',
      'Sent via MNFBD Mobile Web App',
    ];
    const plainText = lines.join('\n');
    const subject = `New Blood Request - ${bloodGroup} (${kotoBag}) - ${patientName.trim()}`;
    const mailtoUrl = `mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(plainText)}`;
    return { plainText, mailtoUrl };
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setFallbackSummary(null);

    const tPatient = patientName.trim();
    const tPatientMobile = patientMobile.trim();
    const tGuardian = guardianMobile.trim();
    const tApplicantName = applicantName.trim();
    const tApplicantMobile = applicantMobile.trim();
    const tProblem = patientProblem.trim();
    const tPlace = bloodPlace.trim();
    const tHospital = hospitalName.trim();
    const tLocation = location.trim();

    if (applicantType === 'I Am Patient') {
      if (!PHONE_PATTERN.test(tGuardian)) {
        setError(
          'অনুগ্রহ করে পিতা / মাতার সঠিক মোবাইল নম্বর দিন। / Please enter a valid guardian mobile number.'
        );
        return;
      }
    } else {
      if (tApplicantName.length < LIMITS.nameMin || tApplicantName.length > LIMITS.nameMax) {
        setError(
          'অনুগ্রহ করে আবেদনকারীর সঠিক নাম লিখুন। / Please enter a valid applicant name.'
        );
        return;
      }
      if (!PHONE_PATTERN.test(tApplicantMobile)) {
        setError(
          'অনুগ্রহ করে আবেদনকারীর সঠিক মোবাইল নম্বর দিন। / Please enter a valid applicant mobile number.'
        );
        return;
      }
    }

    if (tPatient.length < LIMITS.nameMin || tPatient.length > LIMITS.nameMax) {
      setError('অনুগ্রহ করে রোগীর সঠিক নাম লিখুন। / Please enter a valid patient name.');
      return;
    }
    if (!PHONE_PATTERN.test(tPatientMobile)) {
      setError(
        'অনুগ্রহ করে রোগীর সঠিক মোবাইল নম্বর দিন। / Please enter a valid patient mobile number.'
      );
      return;
    }
    if (!isValidBloodGroup(bloodGroup)) {
      setError('সঠিক রক্তের গ্রুপ নির্বাচন করুন। / Please select a valid blood group.');
      return;
    }
    if (tProblem.length < 2) {
      setError(
        'অনুগ্রহ করে সংক্ষেপে লিখুন কিসের জন্য রক্ত লাগবে। / Please briefly describe why blood is needed.'
      );
      return;
    }
    if (!bloodDate || !bloodTime || tPlace.length < 2 || tHospital.length < 2 || tLocation.length < 2) {
      setError(
        'তারিখ, সময়, জেলা/স্থান, হাসপাতালের নাম এবং ঠিকানা পূরণ করুন। / Please fill in date, time, district/place, hospital name, and address.'
      );
      return;
    }

    const summary = buildSummary();
    const bagCount = BAG_OPTIONS.find((b) => b.value === kotoBag)?.count ?? 1;

    setBusy(true);
    try {
      if (user) {
        try {
          await addDoc(collection(db, 'bloodRequests'), {
            ownerId: user.uid,
            patientName: tPatient.slice(0, LIMITS.nameMax),
            bloodGroup,
            bagsNeeded: bagCount,
            hospitalName: `${tHospital} (${tPlace})`.slice(0, LIMITS.hospitalMax),
            phone: tPatientMobile.slice(0, LIMITS.phoneMax),
            isEmergency: true,
            status: 'open',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          try {
            handleFirestoreError(err, OperationType.CREATE, 'bloodRequests');
          } catch {
            // Non-blocking Firestore copy
          }
        }
      }

      const formData = new FormData();
      formData.append('access_key', WEB3FORMS_ACCESS_KEY);
      formData.append('subject', 'New Blood Request - Manobotar Need Foundation');
      formData.append('from_name', 'Manobotar Need Foundation - Blood Request');
      formData.append('Applicant_Type', applicantType);
      if (applicantType === 'I Am Patient') {
        formData.append('Guardian_Mobile', tGuardian);
      } else {
        formData.append('Applicant_Name', tApplicantName);
        formData.append('Applicant_Mobile', tApplicantMobile);
      }
      formData.append('Patient_Name', tPatient);
      formData.append('Patient_Mobile', tPatientMobile);
      if (email.trim()) formData.append('Email', email.trim());
      formData.append('Relation', relation);
      formData.append('Patient_Problem', tProblem);
      formData.append('Blood_Group', bloodGroup);
      formData.append('Koto_Bag', kotoBag);
      formData.append('Hemoglobin', hemoglobin);
      formData.append('Blood_Date', bloodDate);
      formData.append('Blood_Time', bloodTime);
      formData.append('Blood_Place', tPlace);
      formData.append('Hospital_Name', tHospital);
      formData.append('Location', tLocation);

      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        body: formData,
      });

      const data = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (response.ok && data?.success) {
        setSubmitted(summary);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setFallbackSummary(summary);
        setError(
          data?.message ||
            'অনলাইন ফর্ম সাবমিট করতে সমস্যা হয়েছে। নিচের বাটন দিয়ে সরাসরি ইমেইলে পাঠান। / Online submission failed. Please send directly via email below.'
        );
      }
    } catch {
      setFallbackSummary(summary);
      setError(
        'নেটওয়ার্ক সমস্যা হয়েছে। নিচের বাটন দিয়ে সরাসরি ইমেইলে আবেদনটি পাঠান। / Network error. Please send your request directly via email below.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleReset = () => {
    setSubmitted(null);
    setFallbackSummary(null);
    setError('');
    setPatientName('');
    setPatientProblem('');
    setBloodDate('');
    setBloodTime('');
    setBloodPlace('');
    setHospitalName('');
    setLocation('');
    setGuardianMobile('');
  };

  const inputCls =
    'w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#059669] focus:ring-2 focus:ring-emerald-100';

  return (
    <div className="max-w-xl mx-auto px-3 pt-3.5 pb-8 space-y-4 lang-bn">
      {/* Back button */}
      <button
        type="button"
        onClick={() => setPage('home')}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#064e3b] hover:text-[#059669] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>হোমে ফিরে যান / Back to Home</span>
      </button>

      {/* ==================== 1. FIND BLOOD DONOR SEARCH SYSTEM (Below Search Box) ==================== */}
      <section className="bg-white rounded-2xl border border-emerald-200 border-t-4 border-t-[#064e3b] shadow-sm p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#064e3b] flex items-center justify-center shrink-0">
            <Search className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#064e3b] leading-tight">
              রক্তদাতা খুঁজুন
            </h2>
            <p className="text-[11px] font-semibold text-slate-500">Find Blood Donor</p>
          </div>
        </div>

        <form onSubmit={handleFindDonors} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <BilingualLabel
                htmlFor="find-bg"
                bn="রক্তের গ্রুপ"
                en="Blood Group"
              />
              <select
                id="find-bg"
                value={searchGroup}
                onChange={(e) => setSearchGroup(e.target.value)}
                className={`${inputCls} font-bold text-[#D32F2F] tabular-nums`}
              >
                <option value="">সব গ্রুপ / All Groups</option>
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <BilingualLabel
                htmlFor="find-district"
                bn="জেলা"
                en="District"
              />
              <input
                id="find-district"
                type="text"
                value={searchDistrict}
                onChange={(e) => setSearchDistrict(e.target.value)}
                placeholder="যেমন: নোয়াখালী / Noakhali"
                className={inputCls}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={searchBusy}
            className="w-full min-h-[46px] rounded-xl bg-[#064e3b] hover:bg-[#059669] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-65"
          >
            {searchBusy ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
            <span>খুঁজুন / Find</span>
          </button>
        </form>

        {searchError && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700 font-medium">
            {searchError}
          </div>
        )}

        {hasSearched && !searchBusy && !searchError && (
          <div className="pt-2 border-t border-slate-100 space-y-2.5">
            {searchResults.length === 0 ? (
              <p className="text-center text-xs text-slate-600 py-3 leading-relaxed">
                এই গ্রুপ ও জেলায় কোনো রক্তদাতা পাওয়া যায়নি। নিচের ফর্মে আবেদন করুন।
                <br />
                <span className="text-[11px] text-slate-400">
                  No matching donors found. Please submit the blood request form below.
                </span>
              </p>
            ) : (
              searchResults.map((d) => (
                <article
                  key={d.id}
                  className="rounded-xl border border-slate-200 p-3 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-red-50 text-[#D32F2F] font-extrabold text-xs flex items-center justify-center shrink-0 tabular-nums">
                      {d.bloodGroup}
                    </div>
                    <div className="min-w-0">
                      <b className="block text-sm font-bold text-slate-900 truncate">{d.name}</b>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {[d.district, d.upazila].filter(Boolean).join(', ') || d.currentAddress}
                      </p>
                      <span
                        className={`inline-block text-[11px] font-bold mt-0.5 ${
                          d.availability === 'Available' ? 'text-[#059669]' : 'text-[#D32F2F]'
                        }`}
                      >
                        {d.availability === 'Available'
                          ? 'উপলব্ধ / Available'
                          : 'অনুপলব্ধ / Not Available'}
                      </span>
                    </div>
                  </div>
                  {d.consent && d.phone && (
                    <a
                      href={`tel:${sanitizeDialPhone(d.phone)}`}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#064e3b] hover:bg-[#059669] text-white text-xs font-bold shrink-0"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>কল / Call</span>
                    </a>
                  )}
                </article>
              ))
            )}
          </div>
        )}
      </section>

      {/* ==================== 2. BILINGUAL BLOOD REQUEST FORM ==================== */}
      {submitted ? (
        <div className="rounded-2xl bg-[#E8F5E9] border border-emerald-300 p-6 sm:p-7 text-center shadow-sm space-y-4">
          <div className="w-14 h-14 mx-auto rounded-full bg-white text-[#0B6E4F] flex items-center justify-center shadow-sm">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-[#0B6E4F]">
              আবেদন করার জন্য আপনাকে অসংখ্য ধন্যবাদ!
            </h2>
            <p className="text-sm font-bold text-[#1A56DB]">Thank you for applying!</p>
            <p className="text-sm text-slate-800 leading-relaxed max-w-md mx-auto">
              আমরা অতি দ্রুত চেষ্টা করবো আপনার রক্তটি ম্যানেজ করার জন্য। যদি রক্তটি ম্যানেজ হয়,
              আমরা আপনার সাথে যোগাযোগ করবো। ধন্যবাদ!
            </p>
            <p className="text-xs text-slate-600 leading-relaxed max-w-md mx-auto">
              We will try our best to arrange the required blood as quickly as possible and
              contact you once a donor is available.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => void handleCopy(submitted.plainText)}
              className="min-h-[44px] px-4 rounded-xl bg-white border border-emerald-300 text-[#064e3b] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              <span>{copied ? 'কপি হয়েছে / Copied' : 'কপি করুন / Copy'}</span>
            </button>
            <a
              href={submitted.mailtoUrl}
              className="min-h-[44px] px-4 rounded-xl bg-white border border-slate-300 text-slate-800 font-bold text-sm inline-flex items-center justify-center gap-2"
            >
              <Mail className="w-4 h-4" />
              <span>ইমেইল / Send Email</span>
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] px-4 rounded-xl bg-[#059669] hover:bg-[#064e3b] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>নতুন আবেদন / Submit Another</span>
            </button>
            <button
              type="button"
              onClick={() => setPage('home')}
              className="min-h-[44px] px-4 rounded-xl bg-[#064e3b] hover:bg-[#059669] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>হোম / Home</span>
            </button>
          </div>
        </div>
      ) : (
        <section className="bg-white rounded-2xl border border-slate-200 border-t-4 border-t-[#D32F2F] shadow-sm p-4 sm:p-6">
          <div className="text-center pb-4 mb-4 border-b border-slate-100">
            <p className="text-lg sm:text-xl font-extrabold text-[#0B6E4F] leading-tight">
              মানবতার নীড় ফাউন্ডেশন
            </p>
            <p className="text-xs font-bold text-[#1A56DB] mt-0.5">
              Manobotar Need Foundation
            </p>
            <div className="mt-2.5 inline-flex flex-col items-center text-[#D32F2F]">
              <div className="inline-flex items-center gap-1.5">
                <Droplet className="w-5 h-5 fill-[#D32F2F]" />
                <h1 className="text-lg font-extrabold leading-tight">রক্তের জন্য আবেদন</h1>
              </div>
              <span className="text-xs font-semibold text-slate-500">Blood Request Form</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 space-y-2.5">
                <div className="flex items-start gap-2 text-xs sm:text-sm text-[#B91C1C] font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
                {fallbackSummary && (
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={fallbackSummary.mailtoUrl}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#D32F2F] text-white text-xs font-bold"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>ইমেইলে পাঠান / Send Email</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleCopy(fallbackSummary.plainText)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-red-200 text-slate-800 text-xs font-bold cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copied ? 'কপি হয়েছে / Copied' : 'কপি / Copy'}</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Applicant Type */}
            <div>
              <BilingualLabel
                htmlFor="req-applicant-type"
                bn="কে আবেদন করছেন?"
                en="Who is applying?"
                required
              />
              <select
                id="req-applicant-type"
                value={applicantType}
                onChange={(e) => handleApplicantTypeChange(e.target.value as ApplicantType)}
                className={inputCls}
              >
                <option value="I Am Patient">আমি নিজেই রোগী / I Am Patient</option>
                <option value="Other Person">অন্য কেউ আবেদন করছেন / Other Person</option>
              </select>
            </div>

            {applicantType === 'I Am Patient' ? (
              <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 space-y-1.5">
                <BilingualLabel
                  htmlFor="req-guardian-mobile"
                  bn="পিতা / মাতার মোবাইল"
                  en="Father / Mother Mobile"
                  required
                />
                <input
                  id="req-guardian-mobile"
                  type="tel"
                  required
                  maxLength={LIMITS.phoneMax}
                  value={guardianMobile}
                  onChange={(e) => setGuardianMobile(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className={`${inputCls} border-amber-300 tabular-nums`}
                />
                <p className="text-[11px] text-amber-900">
                  রোগী নিজে আবেদন করলে অভিভাবকের নম্বর আবশ্যক। / Guardian mobile is required when the patient applies.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-slate-50 border border-slate-200 p-3">
                <div>
                  <BilingualLabel
                    htmlFor="req-applicant-name"
                    bn="আবেদনকারীর নাম"
                    en="Applicant Name"
                    required
                  />
                  <input
                    id="req-applicant-name"
                    type="text"
                    required
                    maxLength={LIMITS.nameMax}
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="আপনার নাম / Your name"
                    className={inputCls}
                  />
                </div>
                <div>
                  <BilingualLabel
                    htmlFor="req-applicant-mobile"
                    bn="আবেদনকারীর মোবাইল"
                    en="Applicant Mobile"
                    required
                  />
                  <input
                    id="req-applicant-mobile"
                    type="tel"
                    required
                    maxLength={LIMITS.phoneMax}
                    value={applicantMobile}
                    onChange={(e) => setApplicantMobile(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className={`${inputCls} tabular-nums`}
                  />
                </div>
              </div>
            )}

            {/* Patient Name & Mobile */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <BilingualLabel
                  htmlFor="req-patient-name"
                  bn="রোগীর নাম"
                  en="Patient Name"
                  required
                />
                <input
                  id="req-patient-name"
                  type="text"
                  required
                  maxLength={LIMITS.nameMax}
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="রোগীর নাম / Patient name"
                  className={inputCls}
                />
              </div>

              <div>
                <BilingualLabel
                  htmlFor="req-patient-mobile"
                  bn="রোগীর মোবাইল"
                  en="Patient Mobile"
                  required
                />
                <input
                  id="req-patient-mobile"
                  type="tel"
                  required
                  maxLength={LIMITS.phoneMax}
                  value={patientMobile}
                  onChange={(e) => setPatientMobile(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className={`${inputCls} tabular-nums`}
                />
              </div>
            </div>

            {/* Email & Relation */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <BilingualLabel
                  htmlFor="req-email"
                  bn="ইমেইল (ঐচ্ছিক)"
                  en="Email (Optional)"
                />
                <input
                  id="req-email"
                  type="email"
                  maxLength={LIMITS.emailMax}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@email.com"
                  className={inputCls}
                />
              </div>

              <div>
                <BilingualLabel
                  htmlFor="req-relation"
                  bn="রোগীর সাথে সম্পর্ক"
                  en="Relation to Patient"
                  required
                />
                <select
                  id="req-relation"
                  value={relation}
                  onChange={(e) => setRelation(e.target.value)}
                  className={inputCls}
                >
                  {RELATION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Patient Problem */}
            <div>
              <BilingualLabel
                htmlFor="req-problem"
                bn="কিসের জন্য রক্ত লাগবে?"
                en="Patient Problem / Reason"
                required
              />
              <textarea
                id="req-problem"
                required
                rows={3}
                maxLength={LIMITS.messageMax}
                value={patientProblem}
                onChange={(e) => setPatientProblem(e.target.value)}
                placeholder="যেমন: অপারেশন, ডেঙ্গু, ডেলিভারি / e.g. Surgery, dengue, delivery"
                className={`${inputCls} resize-y`}
              />
            </div>

            {/* Blood Group, Bags, Hemoglobin */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <BilingualLabel
                  htmlFor="req-blood-group"
                  bn="রক্তের গ্রুপ"
                  en="Blood Group"
                  required
                />
                <select
                  id="req-blood-group"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className={`${inputCls} font-bold text-[#D32F2F] tabular-nums`}
                >
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <BilingualLabel
                  htmlFor="req-bags"
                  bn="কত ব্যাগ রক্ত?"
                  en="How Many Bags?"
                  required
                />
                <select
                  id="req-bags"
                  value={kotoBag}
                  onChange={(e) => setKotoBag(e.target.value)}
                  className={inputCls}
                >
                  {BAG_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <BilingualLabel
                  htmlFor="req-hb"
                  bn="হিমোগ্লোবিন"
                  en="Hemoglobin"
                  required
                />
                <select
                  id="req-hb"
                  value={hemoglobin}
                  onChange={(e) => setHemoglobin(e.target.value)}
                  className={inputCls}
                >
                  {HEMOGLOBIN_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <BilingualLabel
                  htmlFor="req-date"
                  bn="রক্ত লাগার তারিখ"
                  en="Required Date"
                  required
                />
                <input
                  id="req-date"
                  type="date"
                  required
                  value={bloodDate}
                  onChange={(e) => setBloodDate(e.target.value)}
                  className={`${inputCls} tabular-nums`}
                />
              </div>

              <div>
                <BilingualLabel
                  htmlFor="req-time"
                  bn="সময়"
                  en="Required Time"
                  required
                />
                <input
                  id="req-time"
                  type="time"
                  required
                  value={bloodTime}
                  onChange={(e) => setBloodTime(e.target.value)}
                  className={`${inputCls} tabular-nums`}
                />
              </div>
            </div>

            {/* District / Place & Hospital */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <BilingualLabel
                  htmlFor="req-place"
                  bn="জেলা / স্থান"
                  en="District / Place"
                  required
                />
                <input
                  id="req-place"
                  type="text"
                  required
                  maxLength={120}
                  value={bloodPlace}
                  onChange={(e) => setBloodPlace(e.target.value)}
                  placeholder="যেমন: নোয়াখালী / Noakhali"
                  className={inputCls}
                />
              </div>

              <div>
                <BilingualLabel
                  htmlFor="req-hospital"
                  bn="হাসপাতালের নাম"
                  en="Hospital Name"
                  required
                />
                <input
                  id="req-hospital"
                  type="text"
                  required
                  maxLength={LIMITS.hospitalMax}
                  value={hospitalName}
                  onChange={(e) => setHospitalName(e.target.value)}
                  placeholder="হাসপাতাল / Hospital name"
                  className={inputCls}
                />
              </div>
            </div>

            {/* Hospital Address */}
            <div>
              <BilingualLabel
                htmlFor="req-location"
                bn="হাসপাতালের ঠিকানা"
                en="Hospital Address"
                required
              />
              <input
                id="req-location"
                type="text"
                required
                maxLength={LIMITS.addressMax}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="ওয়ার্ড / রোড / এলাকা / Ward, road, area"
                className={inputCls}
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[52px] rounded-xl bg-[#D32F2F] hover:bg-[#B71C1C] active:scale-[0.99] text-white font-extrabold text-sm sm:text-base inline-flex flex-col items-center justify-center leading-tight py-2 shadow-sm transition-all disabled:opacity-65 cursor-pointer"
            >
              {busy ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>জমা হচ্ছে... / Submitting...</span>
                </span>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1.5">
                    <Send className="w-4 h-4" />
                    <span>আবেদন করুন</span>
                  </span>
                  <span className="text-[11px] font-semibold text-red-100">Apply / Submit</span>
                </>
              )}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
