import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Droplet,
  ExternalLink,
  HandHeart,
  Heart,
  Loader2,
  Mail,
  MessageCircle,
  Search,
  Siren,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { ADMIN_EMAIL, SITE_URLS, WHATSAPP_SHARE_URL } from '../lib/constants';

const MEMBER_WEB3FORMS_KEY = 'dfcc0fa8-9c2f-4769-8565-9eb9efe25eac';
const MEMBER_WEB3FORMS_URL = 'https://api.web3forms.com/submit';
const MONTHLY_AMOUNTS = ['৫০ টাকা', '১০০ টাকা', '২০০ টাকা', '৫০০ টাকা', '১০০০ টাকা'] as const;

function BackHomeBar() {
  const { lang, setPage } = useApp();
  return (
    <button
      type="button"
      onClick={() => setPage('home')}
      className="mb-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#064e3b] hover:text-[#059669] cursor-pointer"
    >
      <ArrowLeft className="w-4 h-4" />
      <span>{lang === 'bn' ? 'হোমে ফিরে যান' : 'Back to Home'}</span>
    </button>
  );
}

export function DonateNowPage() {
  const { lang, setPage } = useApp();
  const bn = lang === 'bn';

  return (
    <div className="max-w-xl mx-auto px-3 pt-3.5 pb-8">
      <BackHomeBar />
      <div className="bg-white rounded-2xl border border-slate-200 border-t-4 border-t-[#059669] shadow-sm p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#059669] flex items-center justify-center shrink-0">
            <Heart className="w-6 h-6 fill-[#059669]/20" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#064e3b]">
              {bn ? 'দান করুন' : 'Donate Now'}
            </h1>
            <p className="text-xs text-slate-600">
              {bn ? 'মানবতার নীড় ফাউন্ডেশন' : 'Manobota Need Foundation'}
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">
          {bn
            ? 'আপনার ক্ষুদ্র অনুদান অসহায় মানুষের চিকিৎসা, খাদ্য সহায়তা এবং রক্তদান কার্যক্রম চালিয়ে যেতে গুরুত্বপূর্ণ ভূমিকা রাখে। অনুদান সংক্রান্ত সর্বশেষ ও যাচাইকৃত মাধ্যম জানতে আমাদের অফিশিয়াল ওয়েবসাইট দেখুন বা ইমেইলে যোগাযোগ করুন।'
            : 'Your support helps Manobota Need Foundation continue emergency blood coordination, medical assistance, and community welfare. Visit our official website or email us for verified donation instructions.'}
        </p>

        <div className="space-y-2.5">
          <a
            href={SITE_URLS.home}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[48px] px-4 rounded-xl bg-[#059669] hover:bg-[#064e3b] text-white font-bold text-sm inline-flex items-center justify-center gap-2"
          >
            <ExternalLink className="w-4 h-4" />
            <span>{bn ? 'অফিশিয়াল ওয়েবসাইটে অনুদান তথ্য' : 'Donation Info on Official Website'}</span>
          </a>

          <a
            href={`mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent('Donation Inquiry - Manobota Need Foundation')}`}
            className="w-full min-h-[46px] px-4 rounded-xl bg-white border border-[#064e3b] text-[#064e3b] hover:bg-emerald-50 font-bold text-sm inline-flex items-center justify-center gap-2"
          >
            <Mail className="w-4 h-4" />
            <span>{bn ? 'অ্যাডমিনকে ইমেইল করুন' : 'Email Admin for Details'}</span>
          </a>

          <button
            type="button"
            onClick={() => setPage('donate')}
            className="w-full min-h-[46px] px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Droplet className="w-4 h-4" />
            <span>{bn ? 'রক্তদান ফর্ম পূরণ করুন' : 'Open Donate Blood Form'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function MemberPage() {
  const { setPage } = useApp();

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [comment, setComment] = useState('');
  const [policyAgreed, setPolicyAgreed] = useState(false);
  const [monthlyAmount, setMonthlyAmount] = useState('');
  const [paymentInfo, setPaymentInfo] = useState('');

  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      const formData = new FormData();
      formData.append('access_key', MEMBER_WEB3FORMS_KEY);
      formData.append('subject', 'নতুন সদস্য আবেদন - মানবতা নীড ফাউন্ডেশন');
      formData.append('from_name', 'Manobota Need Foundation');
      formData.append('নাম', name.trim());
      formData.append('মোবাইল নম্বর', mobile.trim());
      formData.append('ঠিকানা', address.trim());
      if (email.trim()) formData.append('ইমেইল', email.trim());
      if (comment.trim()) formData.append('মন্তব্য', comment.trim());
      if (policyAgreed) formData.append('পলিসি সহমত', 'হ্যাঁ');
      if (monthlyAmount) formData.append('মাসিক টাকা', monthlyAmount);
      if (paymentInfo.trim()) formData.append('পেমেন্ট নম্বর', paymentInfo.trim());

      const res = await fetch(MEMBER_WEB3FORMS_URL, {
        method: 'POST',
        body: formData,
      });

      const data = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (res.ok && data?.success) {
        setSubmitted(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setError(
          data?.message ||
            'ফর্মটি জমা করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
        );
      }
    } catch {
      setError('নেটওয়ার্ক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div id="page-member" className="px-3 pt-3.5 pb-8">
      <div className="max-w-[360px] mx-auto bg-white p-3.5 rounded-[10px] text-center border-t-4 border-t-[#0B6E4F] shadow-sm">
        <h2 className="text-[#0B6E4F] m-0 text-[19px] font-extrabold leading-tight">
          সদস্য ফর্ম
        </h2>
        <h3 className="text-[#0B6E4F] my-0.5 text-[14px] font-bold">
          Member Form
        </h3>
        <h3 className="my-[3px] text-[16px] font-bold text-slate-900">
          মানবতার নীড় ফাউন্ডেশন
        </h3>
        <p className="text-[#0B6E4F] font-bold my-0.5 text-[13px]">
          Manobota Need Foundation
        </p>
        <hr className="my-2 border-slate-200" />
        <p className="text-[13px] text-slate-800 leading-snug">
          মানবতার সেবা করতে চাইলে
          <br />
          <b>আমাদের ফর্মটি পূরণ করুন</b>
        </p>

        {submitted ? (
          <div
            id="thankYou"
            className="bg-[#E8F5E9] p-[18px] rounded-lg mt-2.5 space-y-2"
          >
            <div className="text-[35px] leading-none">🙏</div>
            <h3 className="text-[#0B6E4F] text-[16px] font-extrabold leading-snug">
              আমাদের সাথে জয়েন হওয়ার জন্য
              <br />
              আপনাকে অসংখ্য ধন্যবাদ!
            </h3>
            <p className="text-[14px] text-slate-800 leading-relaxed">
              আশা করবো আপনার সর্বোচ্চটা দিয়ে
              <br />
              আমাদের ফাউন্ডেশনের সাথে থাকবেন।
            </p>
            <p className="text-[13px] text-[#555] leading-relaxed">
              আমরা খুব শীঘ্রই আপনার সাথে যোগাযোগ করবো।
              <br />
              Thank you for joining with us!
            </p>
          </div>
        ) : (
          <form
            id="memberForm"
            onSubmit={handleSubmit}
            className="text-left mt-3 text-[13px] space-y-2"
          >
            {error && (
              <div className="rounded-md bg-red-50 border border-red-200 p-2.5 flex items-start gap-2 text-xs text-red-700 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block font-medium text-slate-800">নাম / Name *</label>
              <input
                type="text"
                name="নাম"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter Your Name"
                className="w-full p-[9px] mt-1 border border-[#ccc] rounded-[6px] text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B6E4F]"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-800">মোবাইল নম্বর *</label>
              <input
                type="tel"
                name="মোবাইল নম্বর"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full p-[9px] mt-1 border border-[#ccc] rounded-[6px] text-[13px] text-slate-900 placeholder:text-slate-400 tabular-nums focus:outline-none focus:border-[#0B6E4F]"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-800">ঠিকানা / Address *</label>
              <input
                type="text"
                name="ঠিকানা"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter Your Address"
                className="w-full p-[9px] mt-1 border border-[#ccc] rounded-[6px] text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B6E4F]"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-800">
                ইমেইল / Email (যদি থাকে)
              </label>
              <input
                type="email"
                name="ইমেইল"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter Your Email"
                className="w-full p-[9px] mt-1 border border-[#ccc] rounded-[6px] text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B6E4F]"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-800">মন্তব্য / Comment</label>
              <textarea
                name="মন্তব্য"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="আপনার মন্তব্য লিখুন"
                className="w-full p-[9px] mt-1 border border-[#ccc] rounded-[6px] text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B6E4F]"
              />
            </div>

            <div className="bg-[#FFF3CD] p-3 rounded-[7px] mt-2.5 text-center space-y-2">
              <div>
                <p className="text-[18px] font-bold text-[#0B6E4F] m-0">
                  আমাদের পলিসিটা পড়ুন
                </p>
                <p className="text-[11px] text-[#555]">Please Read Our Policy</p>
                <p className="text-[12px] mt-1">
                  <a
                    href={SITE_URLS.policy}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0B6E4F] font-bold underline"
                  >
                    Policy Page - Click Here
                  </a>
                </p>
              </div>

              <div className="bg-white border-[1.5px] border-[#0B6E4F] rounded-2xl py-[7px] px-2.5 text-left text-[12px]">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="পলিসি সহমত"
                    value="হ্যাঁ"
                    checked={policyAgreed}
                    onChange={(e) => setPolicyAgreed(e.target.checked)}
                    className="mt-0.5 accent-[#0B6E4F]"
                  />
                  <span>
                    <b>পলিসি পড়েছি আমি সহমত, এখানে টিক দিন</b>
                    <br />
                    <span className="text-[11px] text-[#555]">
                      I have read the policy, I agree
                    </span>
                  </span>
                </label>
              </div>

              <div className="text-left">
                <label className="block font-bold text-[13px] text-slate-900">
                  মাসে কত টাকা দিবেন?
                </label>
                <div className="flex flex-wrap gap-[5px] my-1.5">
                  {MONTHLY_AMOUNTS.map((amount) => (
                    <label
                      key={amount}
                      className={`border px-[9px] py-[6px] rounded-[6px] text-[12px] inline-flex items-center gap-1 cursor-pointer ${
                        monthlyAmount === amount
                          ? 'bg-emerald-50 border-[#0B6E4F] font-bold text-[#0B6E4F]'
                          : 'bg-white border-[#ccc] text-slate-800'
                      }`}
                    >
                      <input
                        type="radio"
                        name="মাসিক টাকা"
                        value={amount}
                        checked={monthlyAmount === amount}
                        onChange={() => setMonthlyAmount(amount)}
                        className="accent-[#0B6E4F]"
                      />
                      <span>{amount}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 text-left">
                <div className="bg-white p-2 rounded-lg border border-[#eee] text-[12px]">
                  <b>বিকাশ:</b>{' '}
                  <b className="text-[15px] text-[#E2136E] tabular-nums">01688918855</b>
                  <br />
                  <span>ইমরান হোসেন খান</span>
                </div>
                <div className="bg-white p-2 rounded-lg border border-[#eee] text-[12px]">
                  <b>নগদ:</b>{' '}
                  <b className="text-[15px] text-[#F6921E] tabular-nums">01688918855</b>
                  <br />
                  <span>ইমরান হোসেন খান</span>
                </div>
                <div className="bg-white p-2 rounded-lg border border-[#eee] text-[12px]">
                  <b>IFIC ব্যাংক:</b>{' '}
                  <b className="text-[15px] text-[#0B6E4F] tabular-nums">0220358102811</b>
                  <br />
                  <span>মোহাম্মদ রাসেল</span>
                </div>
              </div>

              <div className="text-left">
                <label className="block text-[12px] font-medium text-slate-800">
                  যে নম্বর থেকে পাঠিয়েছেন / TrxID
                </label>
                <input
                  type="text"
                  name="পেমেন্ট নম্বর"
                  value={paymentInfo}
                  onChange={(e) => setPaymentInfo(e.target.value)}
                  placeholder="বিকাশ/নগদ নম্বর / TrxID"
                  className="w-full p-[9px] mt-1 mb-1 bg-white border border-[#ccc] rounded-[6px] text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0B6E4F]"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full bg-[#0B6E4F] hover:bg-[#064e3b] text-white p-[11px] border-0 rounded-[6px] text-[14px] font-bold inline-flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
              >
                {busy ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>জমা হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>SUBMIT - সমিতিতে জয়েন করুন</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        <button
          type="button"
          onClick={() => setPage('home')}
          className="w-full mt-2.5 p-2.5 rounded-[6px] border border-slate-300 bg-slate-50 hover:bg-slate-100 text-sm font-bold text-slate-800 cursor-pointer"
        >
          ← Back
        </button>
      </div>
    </div>
  );
}

export function FinancialHelpPage() {
  const { lang } = useApp();
  const bn = lang === 'bn';

  return (
    <div className="max-w-xl mx-auto px-3 pt-3.5 pb-8">
      <BackHomeBar />
      <div className="bg-white rounded-2xl border border-slate-200 border-t-4 border-t-[#059669] shadow-sm p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#059669] flex items-center justify-center shrink-0">
            <HandHeart className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#064e3b]">
              {bn ? 'আর্থিক সহায়তা' : 'Financial Assistance'}
            </h1>
            <p className="text-xs text-slate-600">
              {bn ? 'চিকিৎসা ও জরুরি মানবিক আবেদন' : 'Medical & humanitarian support'}
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">
          {bn
            ? 'দরিদ্র ও অসহায় রোগীদের চিকিৎসা বা জরুরি প্রয়োজনে আর্থিক সহায়তার জন্য আপনার নাম, ঠিকানা, সমস্যার বিবরণ এবং যোগাযোগের নম্বরসহ আমাদের ইমেইলে আবেদন করুন।'
            : 'For medical or urgent financial assistance requests, please email us with the patient name, address, brief description of the situation, and a contact phone number.'}
        </p>

        <div className="space-y-2.5">
          <a
            href={`mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent('Financial Help Request - Manobota Need Foundation')}&body=${encodeURIComponent('Applicant Name:\nPhone Number:\nAddress:\nReason / Need Details:\n')}`}
            className="w-full min-h-[48px] px-4 rounded-xl bg-[#059669] hover:bg-[#064e3b] text-white font-bold text-sm inline-flex items-center justify-center gap-2"
          >
            <Mail className="w-4 h-4" />
            <span>{bn ? 'ইমেইলে আবেদন পাঠান' : 'Apply via Email'}</span>
          </a>

          <a
            href={SITE_URLS.contact}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[46px] px-4 rounded-xl bg-white border border-[#064e3b] text-[#064e3b] hover:bg-emerald-50 font-bold text-sm inline-flex items-center justify-center gap-2"
          >
            <ExternalLink className="w-4 h-4" />
            <span>{bn ? 'যোগাযোগ পাতা (ওয়েবসাইট)' : 'Contact Page (Website)'}</span>
          </a>
        </div>
      </div>
    </div>
  );
}

export function EmergencyHelpPage() {
  const { lang, setPage } = useApp();
  const bn = lang === 'bn';

  return (
    <div className="max-w-xl mx-auto px-3 pt-3.5 pb-8">
      <BackHomeBar />
      <div className="bg-white rounded-2xl border border-slate-200 border-t-4 border-t-[#D32F2F] shadow-sm p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-[#D32F2F] flex items-center justify-center shrink-0">
            <Siren className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#D32F2F]">
              {bn ? 'জরুরি সহায়তা' : 'Emergency Help'}
            </h1>
            <p className="text-xs text-slate-600">
              {bn ? 'দ্রুত রক্তের আবেদন ও যোগাযোগ' : 'Urgent blood request & contact'}
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">
          {bn
            ? 'জরুরি রক্তের প্রয়োজনে সাথে সাথে অ্যাপের "রক্তের জন্য আবেদন" ফর্মটি পূরণ করুন অথবা নিবন্ধিত রক্তদাতা ডিরেক্টরি থেকে সরাসরি কল করুন। অ্যাডমিনের সাথে যোগাযোগ করতে নিচের ইমেইল বা WhatsApp ব্যবহার করুন।'
            : 'For urgent blood needs, submit the in-app Blood Request form right away or call an available donor from the directory. You can also reach the foundation admin via email or WhatsApp below.'}
        </p>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => setPage('need')}
            className="w-full min-h-[48px] px-4 rounded-xl bg-[#D32F2F] hover:bg-[#B71C1C] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Droplet className="w-4 h-4 fill-white/90" />
            <span>{bn ? 'রক্তের জন্য আবেদন ফর্ম' : 'Open Blood Request Form'}</span>
          </button>

          <button
            type="button"
            onClick={() => setPage('find')}
            className="w-full min-h-[46px] px-4 rounded-xl bg-[#064e3b] hover:bg-[#059669] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>{bn ? 'রক্তদাতা খুঁজুন' : 'Find Available Donors'}</span>
          </button>

          <a
            href={`mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent('URGENT Help Request - Manobota Need Foundation')}`}
            className="w-full min-h-[46px] px-4 rounded-xl bg-white border border-slate-300 text-slate-900 hover:bg-slate-50 font-bold text-sm inline-flex items-center justify-center gap-2"
          >
            <Mail className="w-4 h-4 text-[#D32F2F]" />
            <span className="truncate">{ADMIN_EMAIL}</span>
          </a>

          <a
            href={WHATSAPP_SHARE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[46px] px-4 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white font-bold text-sm inline-flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{bn ? 'WhatsApp এ শেয়ার করুন' : 'Share on WhatsApp'}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
