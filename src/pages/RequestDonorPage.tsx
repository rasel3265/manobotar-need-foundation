import { useState, type FormEvent } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { AlertCircle, ArrowLeft, Home, Loader2, RotateCcw } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { BLOOD_GROUPS } from '../lib/constants';
import { donorFormDb } from '../lib/donorFirebase';
import { LIMITS } from '../lib/validation';

const DONOR_WEB3FORMS_URL = 'https://api.web3forms.com/submit';
const DONOR_WEB3FORMS_KEY = 'dfcc0fa8-9c2f-4769-8565-9eb9efe25eac';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'] as const;

function toBanglaDigits(num: number): string {
  return String(num)
    .split('')
    .map((ch) => BN_DIGITS[Number(ch)] ?? ch)
    .join('');
}

const HOW_MANY_OPTIONS: string[] = [
  ...Array.from({ length: 25 }, (_, i) => {
    const n = i + 1;
    return `${toBanglaDigits(n)} বার / ${n} ${n === 1 ? 'Time' : 'Times'}`;
  }),
  '২৫ বারের বেশি / More Than 25',
];

export function RequestDonorPage() {
  const { lang, user, profile, setPage } = useApp();

  const [donorName, setDonorName] = useState(
    profile ? `${profile.firstName} ${profile.lastName}`.trim() : user?.displayName || ''
  );
  const [donorMobile, setDonorMobile] = useState(profile?.phone || '');
  const [donorMobile2, setDonorMobile2] = useState('');
  const [email, setEmail] = useState(profile?.email || '');
  const [bloodGroup, setBloodGroup] = useState(profile?.bloodGroup || '');
  const [age, setAge] = useState(profile && profile.age >= 18 ? String(profile.age) : '');
  const [donatedBefore, setDonatedBefore] = useState('');
  const [howMany, setHowMany] = useState('');
  const [lastDate, setLastDate] = useState('');
  const [permanentAddress, setPermanentAddress] = useState('');
  const [currentAddress, setCurrentAddress] = useState(profile?.currentAddress || '');
  const [consent, setConsent] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleDonatedBeforeChange = (val: string) => {
    setDonatedBefore(val);
    if (val !== 'Donated Before') {
      setHowMany('');
      setLastDate('');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedName = donorName.trim();
    const trimmedMobile = donorMobile.trim();
    const trimmedMobile2 = donorMobile2.trim();
    const trimmedEmail = email.trim();
    const numericAge = Number(age);
    const trimmedPerm = permanentAddress.trim();
    const trimmedCurr = currentAddress.trim();

    if (!/^01[0-9]{9}$/.test(trimmedMobile)) {
      setError(
        lang === 'bn'
          ? 'সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (যেমন: 01XXXXXXXXX)।'
          : 'Please enter a valid 11-digit BD mobile number (e.g. 01XXXXXXXXX).'
      );
      return;
    }

    if (!Number.isFinite(numericAge) || numericAge < 18 || numericAge > 65) {
      setError(
        lang === 'bn'
          ? 'রক্তদানের জন্য বয়স ১৮ থেকে ৬৫ বছরের মধ্যে হতে হবে।'
          : 'Age must be between 18 and 65.'
      );
      return;
    }

    if (donatedBefore === 'Donated Before' && (!howMany || !lastDate)) {
      setError(
        lang === 'bn'
          ? 'আগে কতবার এবং সর্বশেষ কবে রক্ত দিয়েছেন তা উল্লেখ করুন।'
          : 'Please select how many times and the date of your last donation.'
      );
      return;
    }

    if (!consent) {
      setError(
        lang === 'bn'
          ? 'অনুগ্রহ করে সম্মতি বক্সে টিক দিন।'
          : 'Please check the consent box to proceed.'
      );
      return;
    }

    setBusy(true);
    try {
      // Save all form data to user's manobotar-need-foundation Firestore "donors" collection
      const firestorePromise = addDoc(collection(donorFormDb, 'donors'), {
        Donor_Name: trimmedName,
        Donor_Mobile: trimmedMobile,
        Donor_Mobile2: trimmedMobile2,
        Email: trimmedEmail,
        Blood_Group: bloodGroup,
        Age: Math.round(numericAge),
        Donated_Before: donatedBefore,
        How_Many_Times: donatedBefore === 'Donated Before' ? howMany : '',
        Last_Donation_Date: donatedBefore === 'Donated Before' ? lastDate : '',
        Permanent_Address: trimmedPerm,
        Current_Address: trimmedCurr,
        Consent: 'Yes - Agree To Publish',
        createdAt: serverTimestamp(),
      });

      // Keep a compact copy in the app's internal donorRequests collection for signed-in users
      if (user) {
        void addDoc(collection(db, 'donorRequests'), {
          ownerId: user.uid,
          name: trimmedName.slice(0, LIMITS.nameMax),
          age: Math.round(numericAge),
          phone: trimmedMobile.slice(0, LIMITS.phoneMax),
          bloodGroup,
          address: trimmedCurr.slice(0, LIMITS.addressMax),
          lastDonationDate: donatedBefore === 'Donated Before' ? lastDate : '',
          photoData: '',
          status: 'pending',
          createdAt: serverTimestamp(),
        }).catch((err) => {
          try {
            handleFirestoreError(err, OperationType.CREATE, 'donorRequests');
          } catch {
            // Non-blocking internal log
          }
        });
      }

      const formData = new FormData();
      formData.append('access_key', DONOR_WEB3FORMS_KEY);
      formData.append('subject', 'New Donor Registration - Manobota Need Foundation');
      formData.append('from_name', 'Manobota Need Foundation - New Donor');
      formData.append('Donor_Name', trimmedName);
      formData.append('Donor_Mobile', trimmedMobile);
      if (trimmedMobile2) formData.append('Donor_Mobile2', trimmedMobile2);
      if (trimmedEmail) formData.append('Email', trimmedEmail);
      formData.append('Blood_Group', bloodGroup);
      formData.append('Age', String(Math.round(numericAge)));
      formData.append('Donated_Before', donatedBefore);
      if (donatedBefore === 'Donated Before') {
        formData.append('How_Many_Times', howMany);
        formData.append('Last_Donation_Date', lastDate);
      }
      formData.append('Permanent_Address', trimmedPerm);
      formData.append('Current_Address', trimmedCurr);
      formData.append('Consent', 'Yes - Agree To Publish');

      const emailPromise = fetch(DONOR_WEB3FORMS_URL, {
        method: 'POST',
        body: formData,
      });

      const [fsResult, emailResult] = await Promise.allSettled([
        firestorePromise,
        emailPromise,
      ]);

      const firestoreOk = fsResult.status === 'fulfilled';
      if (!firestoreOk) {
        console.error('Firestore donors save failed:', fsResult.reason);
      }

      const emailOk =
        emailResult.status === 'fulfilled' && emailResult.value.ok;
      if (!emailOk) {
        console.error(
          'Web3Forms donor email failed:',
          emailResult.status === 'rejected'
            ? emailResult.reason
            : emailResult.value.status
        );
      }

      if (firestoreOk || emailOk) {
        setSubmitted(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setError('দুঃখিত, আবার চেষ্টা করুন');
      }
    } catch {
      setError('ইন্টারনেট সমস্যা, আবার চেষ্টা করুন');
    } finally {
      setBusy(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setError('');
    setDonorName('');
    setDonorMobile('');
    setDonorMobile2('');
    setEmail('');
    setBloodGroup('');
    setAge('');
    setDonatedBefore('');
    setHowMany('');
    setLastDate('');
    setPermanentAddress('');
    setCurrentAddress('');
    setConsent(false);
  };

  const fieldCls =
    'w-full p-[11px] mt-[5px] border border-[#ddd] rounded-[8px] text-[13.5px] text-slate-900 placeholder:text-slate-400 bg-white box-border focus:outline-none focus:border-[#0B6E4F] focus:ring-2 focus:ring-emerald-100';

  return (
    <div className="px-3 pt-3.5 pb-8 lang-bn">
      <div className="max-w-[420px] mx-auto mb-2.5">
        <button
          type="button"
          onClick={() => setPage('home')}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#064e3b] hover:text-[#059669] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{lang === 'bn' ? 'হোমে ফিরে যান' : 'Back to Home'}</span>
        </button>
      </div>

      <div className="max-w-[420px] mx-auto bg-white p-[18px] rounded-[16px] shadow-[0_8px_30px_rgba(0,0,0,0.08)] border-t-[5px] border-t-[#0B6E4F] text-center">
        {/* Header */}
        <div className="border-2 border-[#0B6E4F] rounded-[12px] p-2.5 mb-3.5">
          <h3 className="m-0 text-[#0B6E4F] text-[19px] font-extrabold leading-tight">
            মানবতার নীড় ফাউন্ডেশন
          </h3>
          <p className="mt-[3px] mb-0 text-[#1A56DB] text-[12px] font-bold tracking-[0.5px]">
            Manobota Need Foundation
          </p>
        </div>

        <h2 className="text-[#D32F2F] m-0 text-[22px] font-extrabold">
          🩸 রক্তদাতা হতে চাই
        </h2>
        <p className="text-[13px] text-[#777] my-1">Become A Blood Donor</p>

        {/* Quote */}
        <div className="bg-[#FFF5F5] border border-dashed border-[#FFCDD2] rounded-[10px] p-3 my-3.5">
          <p className="m-0 text-[13.5px] text-[#333] leading-[1.7]">
            &ldquo;যে ব্যক্তি একজন মানুষের জীবন বাঁচালো,
            <br />
            সে যেন সমগ্র মানবজাতির জীবন বাঁচালো।&rdquo;
            <br />
            <span className="text-[11px] text-[#888]">
              - আল-কুরআন, সূরা মায়েদাহ: ৩২
            </span>
          </p>
          <p className="mt-2 mb-0 text-[12px] text-[#0B6E4F] font-bold">
            ❤️ Your one bag blood can save a life.
          </p>
        </div>

        {/* Thank You */}
        {submitted ? (
          <div
            id="donorThankYou"
            className="bg-[#E8F5E9] p-6 rounded-[12px] mt-3 space-y-2"
          >
            <div className="text-[40px] leading-none">❤️</div>
            <h3 className="text-[#0B6E4F] text-[18px] font-extrabold leading-[1.4]">
              আবেদন করার জন্য
              <br />
              আপনাকে অসংখ্য ধন্যবাদ!
            </h3>
            <p className="text-[13px] text-[#555]">Thank you for applying!</p>
            <p className="text-[14px] text-slate-800 leading-[1.6]">
              আপনার ডিটেইলসটি আমরা অতি দ্রুত
              <br />
              আমাদের ওয়েবসাইটে আপডেট করে দিবো।
              <br />
              ধন্যবাদ!
            </p>
            <div className="grid grid-cols-2 gap-2 pt-3">
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[42px] px-3 rounded-lg bg-white border border-emerald-300 text-[#0B6E4F] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>নতুন আবেদন</span>
              </button>
              <button
                type="button"
                onClick={() => setPage('home')}
                className="min-h-[42px] px-3 rounded-lg bg-[#0B6E4F] text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>হোম পেজ</span>
              </button>
            </div>
          </div>
        ) : (
          <form
            id="donorForm"
            onSubmit={handleSubmit}
            className="text-left mt-3 text-[13.5px] space-y-2.5"
          >
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-2.5 flex items-start gap-2 text-xs text-red-700 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="donor-name" className="block font-bold text-slate-900">
                আপনার নাম / Your Name *
              </label>
              <input
                id="donor-name"
                type="text"
                name="Donor_Name"
                required
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="আপনার পুরো নাম"
                className={fieldCls}
              />
            </div>

            <div>
              <label htmlFor="donor-mobile" className="block font-bold text-slate-900">
                মোবাইল নম্বর / Mobile Number *
              </label>
              <input
                id="donor-mobile"
                type="tel"
                name="Donor_Mobile"
                required
                pattern="01[0-9]{9}"
                value={donorMobile}
                onChange={(e) => setDonorMobile(e.target.value)}
                placeholder="01XXXXXXXXX"
                className={`${fieldCls} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="donor-mobile2" className="block font-bold text-slate-900">
                ২য় মোবাইল নম্বর / 2nd Mobile (যদি থাকে)
              </label>
              <input
                id="donor-mobile2"
                type="tel"
                name="Donor_Mobile2"
                value={donorMobile2}
                onChange={(e) => setDonorMobile2(e.target.value)}
                placeholder="01XXXXXXXXX"
                className={`${fieldCls} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="donor-email" className="block font-bold text-slate-900">
                ইমেইল / Email (যদি থাকে)
              </label>
              <input
                id="donor-email"
                type="email"
                name="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className={fieldCls}
              />
            </div>

            <div>
              <label htmlFor="donor-bg" className="block font-bold text-slate-900">
                রক্তের গ্রুপ / Blood Group *
              </label>
              <select
                id="donor-bg"
                name="Blood_Group"
                required
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className={fieldCls}
              >
                <option value="">-- গ্রুপ বাছুন / Select Group --</option>
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="donor-age" className="block font-bold text-slate-900">
                আপনার বয়স / Your Age *
              </label>
              <input
                id="donor-age"
                type="number"
                name="Age"
                required
                min={18}
                max={65}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="যেমন: 25"
                className={`${fieldCls} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="donatedBefore" className="block font-bold text-slate-900">
                আপনি কি আগে রক্ত দিয়েছেন? *
              </label>
              <select
                id="donatedBefore"
                name="Donated_Before"
                required
                value={donatedBefore}
                onChange={(e) => handleDonatedBeforeChange(e.target.value)}
                className={fieldCls}
              >
                <option value="">-- বাছুন / Select --</option>
                <option value="First Time">প্রথমবার দিবো / First Time</option>
                <option value="Donated Before">আগেও দিয়েছি / Donated Before</option>
              </select>
            </div>

            {donatedBefore === 'Donated Before' && (
              <div
                id="beforeBox"
                className="bg-[#FFF8E1] p-3 rounded-[8px] space-y-2.5"
              >
                <div>
                  <label htmlFor="howMany" className="block font-bold text-slate-900">
                    আগে কতবার দিয়েছেন? *
                  </label>
                  <select
                    id="howMany"
                    name="How_Many_Times"
                    required
                    value={howMany}
                    onChange={(e) => setHowMany(e.target.value)}
                    className={fieldCls}
                  >
                    <option value="">-- বাছুন / Select --</option>
                    {HOW_MANY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="lastDate" className="block font-bold text-slate-900">
                    সর্বশেষ কবে রক্ত দিয়েছেন? *
                  </label>
                  <input
                    id="lastDate"
                    type="date"
                    name="Last_Donation_Date"
                    required
                    value={lastDate}
                    onChange={(e) => setLastDate(e.target.value)}
                    className={`${fieldCls} tabular-nums`}
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="donor-perm" className="block font-bold text-slate-900">
                স্থায়ী ঠিকানা / Permanent Address *
              </label>
              <textarea
                id="donor-perm"
                name="Permanent_Address"
                required
                rows={2}
                value={permanentAddress}
                onChange={(e) => setPermanentAddress(e.target.value)}
                placeholder="গ্রাম, থানা, জেলা লিখুন"
                className={fieldCls}
              />
            </div>

            <div>
              <label htmlFor="donor-curr" className="block font-bold text-slate-900">
                বর্তমান ঠিকানা / Current Address *
              </label>
              <textarea
                id="donor-curr"
                name="Current_Address"
                required
                rows={2}
                value={currentAddress}
                onChange={(e) => setCurrentAddress(e.target.value)}
                placeholder="বর্তমানে কোথায় আছেন লিখুন"
                className={fieldCls}
              />
            </div>

            <div className="bg-[#F0F7F0] p-3 rounded-[8px] mt-1.5 mb-3.5 text-[12.5px] leading-[1.6]">
              <label className="flex gap-2 items-start cursor-pointer">
                <input
                  type="checkbox"
                  name="Consent"
                  value="Yes - Agree To Publish"
                  required
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-[3px] w-[18px] h-[18px] shrink-0 accent-[#0B6E4F]"
                />
                <span>
                  <b>আমি সম্মত আছি / I Agree *</b>
                  <br />
                  আমার নাম, রক্তের গ্রুপ, মোবাইল নম্বর ও ঠিকানা আপনাদের ওয়েবসাইটে পাবলিশ
                  করতে আমি একমত পোষণ করছি, যাতে রক্ত প্রয়োজন হলে মানুষ আমার সাথে যোগাযোগ
                  করতে পারে।
                </span>
              </label>
            </div>

            <button
              id="submitBtn"
              type="submit"
              disabled={busy}
              className="w-full bg-[#0B6E4F] hover:bg-[#064e3b] text-white p-[14px] border-0 rounded-[8px] text-[15px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
            >
              {busy ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>⏳ পাঠানো হচ্ছে...</span>
                </>
              ) : (
                <span>✅ আবেদন জমা দিন - Submit Application</span>
              )}
            </button>

            <p className="text-center text-[11px] text-[#888] mt-2.5">
              মানবতার নীড় ফাউন্ডেশন | Manobota Need Foundation
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
