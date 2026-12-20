import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import {
  Droplet,
  HandHeart,
  Inbox,
  MessageSquare,
  PhoneCall,
  RefreshCw,
  ShieldCheck,
  Siren,
  UserCog,
  Users,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { BLOOD_GROUPS } from '../lib/constants';
import { isPermissionError, sanitizeDialPhone } from '../lib/validation';

interface DonorItem {
  id: string;
  name: string;
  bloodGroup: string;
  phone: string;
  currentAddress: string;
  district: string;
  upazila: string;
  availability: 'Available' | 'Not Available';
  consent: boolean;
  photoData: string;
}

export function HomePage() {
  const { lang, setPage, globalSearch, isAdmin } = useApp();
  const donorsSectionRef = useRef<HTMLDivElement>(null);

  const [fGroup, setFGroup] = useState('');
  const [fDist, setFDist] = useState('');
  const [fUpazila, setFUpazila] = useState('');
  const [donors, setDonors] = useState<DonorItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDonors = useCallback(async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'donors'), where('listed', '==', true), limit(50));
      const snap = await getDocs(q);
      setDonors(
        snap.docs.map((docSnap) => {
          const d = docSnap.data();
          const availability = d.availability === 'Not Available' ? 'Not Available' : 'Available';
          const consent = typeof d.consent === 'boolean' ? d.consent : true;
          return {
            id: docSnap.id,
            name: String(d.name || ''),
            bloodGroup: String(d.bloodGroup || ''),
            phone: String(d.phone || ''),
            currentAddress: String(d.currentAddress || ''),
            district: String(d.district || ''),
            upazila: String(d.upazila || ''),
            availability,
            consent,
            photoData: String(d.photoData || ''),
          };
        })
      );
    } catch (err) {
      setDonors([]);
      if (!isPermissionError(err)) {
        try {
          handleFirestoreError(err, OperationType.LIST, 'donors');
        } catch {
          // Keep empty list gracefully
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDonors();
  }, [loadDonors]);

  const filteredDonors = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    const dist = fDist.trim().toLowerCase();
    const up = fUpazila.trim().toLowerCase();
    return donors.filter((d) => {
      const locationText = `${d.district} ${d.upazila} ${d.currentAddress}`.toLowerCase();
      if (fGroup && d.bloodGroup !== fGroup) return false;
      if (dist && !locationText.includes(dist)) return false;
      if (up && !locationText.includes(up)) return false;
      if (q && !d.name.toLowerCase().includes(q) && !d.bloodGroup.toLowerCase().includes(q) && !locationText.includes(q)) {
        return false;
      }
      return true;
    });
  }, [donors, fGroup, fDist, fUpazila, globalSearch]);

  const scrollToDonors = () => {
    donorsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openAdminProfileTab = (tab: 'requests' | 'messages') => {
    try {
      window.sessionStorage.setItem('mnfbd_admin_tab', tab);
    } catch {
      // Ignore storage errors in restricted environments
    }
    setPage('profile');
  };

  return (
    <div className="max-w-3xl mx-auto px-3 pt-3.5 pb-6 space-y-3.5">
      {/* Small Compact Centered Blue Donate Now Button */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => setPage('donate-money')}
          className="px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] active:scale-[0.98] transition-all text-white font-bold text-sm shadow-sm inline-flex items-center justify-center cursor-pointer"
        >
          <span>🤲 Donate Now / 🤲 দান করুন</span>
        </button>
      </div>

      {/* Welcome Banner */}
      <section className="rounded-[18px] bg-gradient-to-br from-[#064e3b] to-[#059669] text-white px-5 py-4 sm:py-5 text-center shadow-sm">
        <h2 className="text-xl font-extrabold mb-1.5">
          {lang === 'bn' ? 'স্বাগতম' : 'Welcome'}
        </h2>
        <p className="text-sm leading-relaxed text-white/95 max-w-xl mx-auto">
          {lang === 'bn'
            ? 'মানবতার নীড় ফাউন্ডেশনের পক্ষ থেকে সবাইকে আন্তরিক শুভেচ্ছা ও অভিনন্দন। আসসালামু আলাইকুম।'
            : 'Warm greetings from Manobotar Need Foundation. Assalamu Alaikum.'}
        </p>
      </section>

      {/* Clean Service Grid (Emergency Help moved to Menu, Find Blood Donor moved below) */}
      <section className="grid grid-cols-2 gap-3" aria-label="Services">
        <button
          type="button"
          onClick={() => setPage('need')}
          className="bg-white rounded-2xl p-4 text-center border border-red-200 shadow-[0_2px_10px_rgba(211,47,47,0.08)] hover:border-[#D32F2F] active:scale-[0.98] transition-all cursor-pointer flex flex-col items-center justify-center min-h-[104px]"
        >
          <Siren className="w-8 h-8 text-[#D32F2F]" />
          <b className="block mt-2.5 text-sm sm:text-[15px] font-extrabold text-[#B91C1C] leading-snug">
            {lang === 'bn' ? 'রক্তের আবেদন' : 'Blood Request'}
          </b>
        </button>

        <button
          type="button"
          onClick={() => setPage('request-donor')}
          className="bg-gradient-to-br from-red-50/75 via-white to-emerald-50/85 rounded-2xl p-4 text-center border border-emerald-200/90 border-t-[3px] border-t-[#D32F2F] shadow-[0_2px_10px_rgba(11,110,79,0.08)] hover:border-[#0B6E4F] active:scale-[0.98] transition-all cursor-pointer flex flex-col items-center justify-center min-h-[104px]"
        >
          <Droplet className="w-8 h-8 text-[#D32F2F] fill-[#D32F2F]" />
          <b className="block mt-2.5 text-sm sm:text-[15px] font-extrabold text-[#0B6E4F] leading-snug">
            {lang === 'bn' ? 'রক্তদাতা হতে চাই' : 'Become A Blood Donor'}
          </b>
        </button>

        <button
          type="button"
          onClick={() => setPage('member')}
          className="bg-white rounded-2xl p-4 text-center border border-slate-200/90 shadow-[0_2px_10px_rgba(0,0,0,0.05)] hover:border-emerald-300 active:scale-[0.98] transition-all cursor-pointer flex flex-col items-center justify-center min-h-[104px]"
        >
          <Users className="w-8 h-8 text-[#064e3b]" />
          <b className="block mt-2.5 text-sm sm:text-[15px] font-extrabold text-slate-900 leading-snug">
            {lang === 'bn' ? 'সদস্য হোন' : 'Become a Member'}
          </b>
        </button>

        <button
          type="button"
          onClick={() => setPage('help')}
          className="bg-white rounded-2xl p-4 text-center border border-slate-200/90 shadow-[0_2px_10px_rgba(0,0,0,0.05)] hover:border-emerald-300 active:scale-[0.98] transition-all cursor-pointer flex flex-col items-center justify-center min-h-[104px]"
        >
          <HandHeart className="w-8 h-8 text-[#059669]" />
          <b className="block mt-2.5 text-sm sm:text-[15px] font-extrabold text-slate-900 leading-snug">
            {lang === 'bn' ? 'আর্থিক সহায়তা' : 'Financial Help'}
          </b>
        </button>
      </section>

      {/* Find Blood Donor moved below service cards */}
      <button
        type="button"
        onClick={scrollToDonors}
        className="w-full bg-white rounded-2xl p-4 border border-emerald-200 shadow-[0_2px_10px_rgba(0,0,0,0.05)] hover:border-[#059669] active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-2.5"
      >
        <Droplet className="w-6 h-6 text-[#dc2626] fill-[#dc2626]" />
        <b className="text-base font-extrabold text-[#064e3b]">
          {lang === 'bn' ? 'রক্তদাতা খুঁজুন' : 'Find Blood Donor'}
        </b>
      </button>

      {/* Integrated Blood Donor Directory */}
      <section
        ref={donorsSectionRef}
        id="donors"
        className="bg-white rounded-[18px] p-4 border border-slate-200/90 shadow-[0_2px_10px_rgba(0,0,0,0.04)] space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-[#064e3b] inline-flex items-center gap-1.5">
            <Droplet className="w-4 h-4 text-[#dc2626] fill-[#dc2626]" />
            <span>{lang === 'bn' ? 'রক্তদাতা ডিরেক্টরি' : 'Blood Donor Directory'}</span>
          </h3>
          <button
            type="button"
            onClick={() => void loadDonors()}
            className="text-xs font-bold text-[#059669] hover:text-[#064e3b] inline-flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{lang === 'bn' ? 'রিফ্রেশ' : 'Refresh'}</span>
          </button>
        </div>

        {/* Filters: Blood Group, District, Upazila */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <select
            value={fGroup}
            onChange={(e) => setFGroup(e.target.value)}
            aria-label="Filter by blood group"
            className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:border-[#059669]"
          >
            <option value="">{lang === 'bn' ? 'সব ব্লাড গ্রুপ' : 'All Blood Groups'}</option>
            {BLOOD_GROUPS.map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={fDist}
            onChange={(e) => setFDist(e.target.value)}
            placeholder={lang === 'bn' ? 'জেলা / District' : 'District / জেলা'}
            className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#059669]"
          />

          <input
            type="text"
            value={fUpazila}
            onChange={(e) => setFUpazila(e.target.value)}
            placeholder={lang === 'bn' ? 'উপজেলা / Upazila' : 'Upazila / উপজেলা'}
            className="w-full h-10 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#059669]"
          />
        </div>

        {/* Donor List */}
        {loading ? (
          <p className="text-center text-sm text-slate-500 py-5">
            {lang === 'bn' ? 'লোড হচ্ছে...' : 'Loading donors...'}
          </p>
        ) : filteredDonors.length === 0 ? (
          <p className="text-center text-xs sm:text-sm text-slate-500 py-5 leading-relaxed">
            {lang === 'bn'
              ? 'কোনো রক্তদাতা পাওয়া যায়নি।'
              : 'No donors found yet.'}
          </p>
        ) : (
          <div className="space-y-2.5">
            {filteredDonors.map((d) => (
              <article
                key={d.id}
                className="border border-slate-200 rounded-xl p-3 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  {d.photoData ? (
                    <img
                      src={d.photoData}
                      alt={d.name}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover shrink-0 border border-slate-200"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-red-50 text-[#dc2626] font-extrabold text-xs flex items-center justify-center shrink-0 tabular-nums">
                      {d.bloodGroup}
                    </div>
                  )}
                  <div className="min-w-0">
                    <b className="block text-sm font-bold text-slate-900 truncate">{d.name}</b>
                    <div className="text-xs text-slate-700 mt-0.5 tabular-nums">
                      {d.bloodGroup} • {[d.district, d.upazila].filter(Boolean).join(', ') || d.currentAddress}
                    </div>
                    <small className="block text-[11px] text-slate-500 mt-0.5">
                      {d.consent
                        ? lang === 'bn'
                          ? 'যোগাযোগের অনুমতি আছে'
                          : 'Consent: Yes - Contact Allowed'
                        : lang === 'bn'
                          ? 'যোগাযোগ গোপন রাখা হয়েছে'
                          : 'Consent: No - Contact Hidden'}
                    </small>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <span
                    className={`text-[11px] font-bold ${
                      d.availability === 'Available' ? 'text-[#059669]' : 'text-[#dc2626]'
                    }`}
                  >
                    {d.availability === 'Available'
                      ? lang === 'bn'
                        ? 'উপলব্ধ'
                        : 'Available'
                      : lang === 'bn'
                        ? 'অনুপলব্ধ'
                        : 'Not Available'}
                  </span>
                  {d.consent && d.phone && (
                    <a
                      href={`tel:${sanitizeDialPhone(d.phone)}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#064e3b] hover:bg-[#059669] text-white text-xs font-bold tabular-nums"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>{lang === 'bn' ? 'কল করুন' : 'Call'}</span>
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

      </section>

      {/* Admin Dashboard — visible ONLY after verified Admin login */}
      {isAdmin && (
        <section
          aria-label="Admin Dashboard"
          className="bg-white rounded-[18px] p-4 border-2 border-[#064e3b]/25 shadow-[0_2px_12px_rgba(6,78,59,0.08)] space-y-3"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#064e3b]" />
            <h3 className="text-base font-extrabold text-[#064e3b]">
              {lang === 'bn' ? 'অ্যাডমিন ড্যাশবোর্ড' : 'Admin Dashboard'}
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => openAdminProfileTab('requests')}
              className="min-h-[48px] px-3 py-2.5 rounded-xl bg-[#064e3b] hover:bg-[#059669] text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{lang === 'bn' ? 'অ্যাডমিন ড্যাশবোর্ড' : 'Admin Dashboard'}</span>
            </button>

            <button
              type="button"
              onClick={scrollToDonors}
              className="min-h-[48px] px-3 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#064e3b] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>{lang === 'bn' ? 'রক্তদাতা তালিকা' : 'Donor List'}</span>
            </button>

            <button
              type="button"
              onClick={() => openAdminProfileTab('requests')}
              className="min-h-[48px] px-3 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-[#B91C1C] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Inbox className="w-4 h-4 shrink-0" />
              <span>{lang === 'bn' ? 'সব অনুরোধ' : 'All Requests'}</span>
            </button>

            <button
              type="button"
              onClick={() => openAdminProfileTab('messages')}
              className="min-h-[48px] px-3 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#1D4ED8] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span>{lang === 'bn' ? 'সব বার্তা' : 'All Messages'}</span>
            </button>

            <button
              type="button"
              onClick={() => setPage('admin-add-donor')}
              className="col-span-2 sm:col-span-2 min-h-[48px] px-3 py-2.5 rounded-xl bg-white hover:bg-emerald-50 border border-[#064e3b] text-[#064e3b] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <UserCog className="w-4 h-4 shrink-0" />
              <span>{lang === 'bn' ? 'ডোনার ম্যানেজ করুন' : 'Manage Donors'}</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
