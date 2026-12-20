import { useCallback, useEffect, useMemo, useState } from 'react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import {
  HeartHandshake,
  MapPin,
  MessageCircle,
  PhoneCall,
  RefreshCw,
  Search,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { BLOOD_GROUPS } from '../lib/constants';
import {
  formatReadableDate,
  getDonorEligibility,
  isPermissionError,
  sanitizeDialPhone,
  toWhatsAppNumber,
} from '../lib/validation';

interface DonorRecord {
  id: string;
  name: string;
  age: number;
  bloodGroup: string;
  phone: string;
  currentAddress: string;
  district: string;
  upazila: string;
  availability: 'Available' | 'Not Available';
  consent: boolean;
  lastDonationDate: string;
  photoData: string;
}

export function FindDonorPage() {
  const { t, lang, setPage } = useApp();

  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [searchText, setSearchText] = useState('');
  const [donors, setDonors] = useState<DonorRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDonors = useCallback(async (group: string) => {
    setLoading(true);
    setError('');
    try {
      const constraints =
        group === 'ALL'
          ? [where('listed', '==', true), limit(50)]
          : [where('listed', '==', true), where('bloodGroup', '==', group), limit(50)];
      const q = query(collection(db, 'donors'), ...constraints);
      const snapshot = await getDocs(q);
      const list: DonorRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          name: typeof d.name === 'string' ? d.name : '',
          age: typeof d.age === 'number' ? d.age : 0,
          bloodGroup: typeof d.bloodGroup === 'string' ? d.bloodGroup : '',
          phone: typeof d.phone === 'string' ? d.phone : '',
          currentAddress: typeof d.currentAddress === 'string' ? d.currentAddress : '',
          district: typeof d.district === 'string' ? d.district : '',
          upazila: typeof d.upazila === 'string' ? d.upazila : '',
          availability: d.availability === 'Not Available' ? 'Not Available' : 'Available',
          consent: typeof d.consent === 'boolean' ? d.consent : true,
          lastDonationDate: typeof d.lastDonationDate === 'string' ? d.lastDonationDate : '',
          photoData: typeof d.photoData === 'string' ? d.photoData : '',
        };
      });
      setDonors(list);
    } catch (err) {
      setDonors([]);
      if (!isPermissionError(err)) {
        try {
          handleFirestoreError(err, OperationType.LIST, 'donors');
        } catch {
          setError(t.findError);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [t.findError]);

  useEffect(() => {
    void loadDonors(selectedGroup);
  }, [selectedGroup, loadDonors]);

  const filteredDonors = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return donors;
    return donors.filter(
      (donor) =>
        donor.name.toLowerCase().includes(q) ||
        donor.currentAddress.toLowerCase().includes(q) ||
        donor.bloodGroup.toLowerCase().includes(q)
    );
  }, [donors, searchText]);

  return (
    <div
      className={`min-h-[calc(100vh-190px)] bg-gradient-to-b from-[#041A2B] via-[#06323B] to-[#052923] text-white pt-6 pb-12 px-4 ${lang === 'bn' ? 'lang-bn' : ''}`}
    >
      <div className="max-w-4xl mx-auto space-y-5 animate-fade-up">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-400/15 border border-emerald-300/25 flex items-center justify-center">
            <Search className="w-7 h-7 text-emerald-200" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white text-balance">
            {t.findTitle}
          </h1>
          <p className="text-sm sm:text-base text-emerald-50/85 max-w-xl mx-auto leading-relaxed">
            {t.findSubtitle}
          </p>
        </div>

        {/* Blood Group Filter + Search */}
        <div className="rounded-3xl bg-white/8 border border-emerald-200/20 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedGroup('ALL')}
              className={`min-h-[42px] px-4 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedGroup === 'ALL'
                  ? 'bg-emerald-400 text-[#041A2B] shadow-md'
                  : 'bg-white/10 text-white hover:bg-white/20 border border-white/15'
              }`}
              aria-pressed={selectedGroup === 'ALL'}
            >
              {t.findAllGroups}
            </button>
            {BLOOD_GROUPS.map((bg) => {
              const active = selectedGroup === bg;
              return (
                <button
                  key={bg}
                  type="button"
                  onClick={() => setSelectedGroup(bg)}
                  className={`min-h-[42px] px-3.5 rounded-xl text-sm font-extrabold tabular-nums transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-emerald-400 text-[#041A2B] shadow-md'
                      : 'bg-white/10 text-white hover:bg-white/20 border border-white/15'
                  }`}
                  aria-pressed={active}
                >
                  {bg}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-emerald-200/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder={t.findSearchPlaceholder}
                className="w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-[#031521]/80 border border-emerald-200/25 text-white placeholder:text-emerald-100/50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
            <button
              type="button"
              onClick={() => void loadDonors(selectedGroup)}
              className="min-h-[46px] px-4 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-300/30 text-emerald-100 font-bold text-sm inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>{t.findRefreshBtn}</span>
            </button>
          </div>
        </div>

        {/* Count line */}
        {!loading && !error && (
          <p className="text-sm text-emerald-100/85 px-1 tabular-nums">
            <strong className="text-white">{filteredDonors.length}</strong> {t.findCountLabel}
          </p>
        )}

        {/* Loading / Error / Empty / Donor Cards */}
        {loading ? (
          <div className="rounded-3xl bg-white/8 border border-white/15 p-10 text-center text-emerald-100">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-3 text-emerald-300" />
            <p className="text-sm font-medium">{t.findLoading}</p>
          </div>
        ) : error ? (
          <div className="rounded-3xl bg-red-900/50 border border-red-300/35 p-6 text-center text-white space-y-3">
            <p className="text-sm font-medium">{error}</p>
            <button
              type="button"
              onClick={() => void loadDonors(selectedGroup)}
              className="min-h-[44px] px-5 rounded-xl bg-white text-[#041A2B] font-bold text-sm cursor-pointer"
            >
              {t.findRefreshBtn}
            </button>
          </div>
        ) : filteredDonors.length === 0 ? (
          <div className="rounded-3xl bg-white/8 border border-emerald-200/20 p-8 sm:p-10 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-400/15 flex items-center justify-center">
              <HeartHandshake className="w-6 h-6 text-emerald-200" />
            </div>
            <h2 className="text-xl font-bold text-white">{t.findEmptyTitle}</h2>
            <p className="text-sm text-emerald-50/80 max-w-md mx-auto leading-relaxed">
              {t.findEmptyBody}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setPage('donate')}
                className="w-full sm:w-auto min-h-[48px] px-6 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#041A2B] font-extrabold text-sm cursor-pointer transition-colors"
              >
                {t.findRegisterCta}
              </button>
              <button
                type="button"
                onClick={() => setPage('need')}
                className="w-full sm:w-auto min-h-[48px] px-6 rounded-xl bg-[#C8102E] hover:bg-[#9B0A22] text-white font-bold text-sm cursor-pointer transition-colors"
              >
                {t.homeNeedBtn}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDonors.map((donor) => {
              const eligibility = getDonorEligibility(donor.lastDonationDate);
              const telHref = `tel:${sanitizeDialPhone(donor.phone)}`;
              const waHref = `https://wa.me/${toWhatsAppNumber(donor.phone)}`;

              return (
                <article
                  key={donor.id}
                  className="rounded-2xl bg-[#072633]/90 border border-emerald-200/20 p-5 flex flex-col justify-between gap-4 shadow-lg"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="relative shrink-0">
                      {donor.photoData ? (
                        <img
                          src={donor.photoData}
                          alt={donor.name}
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 rounded-2xl object-cover border border-emerald-200/30"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-2xl bg-[#C8102E] text-white flex items-center justify-center font-extrabold text-lg tabular-nums">
                          {donor.bloodGroup}
                        </div>
                      )}
                      {donor.photoData && (
                        <span className="absolute -bottom-1.5 -right-1.5 px-1.5 py-0.5 rounded-md bg-[#C8102E] text-white text-[10px] font-extrabold leading-none tabular-nums shadow">
                          {donor.bloodGroup}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-lg font-extrabold text-white leading-snug truncate">
                        {donor.name}
                      </h2>
                      <p className="text-xs text-emerald-100/80 mt-0.5 tabular-nums">
                        {eligibility.eligible
                          ? t.findEligible
                          : `${t.findWaitDays} ${eligibility.daysRemaining}d`}
                        {' · '}
                        {t.findLastDonation}: {formatReadableDate(donor.lastDonationDate, lang)}
                      </p>
                      <p className="text-sm text-emerald-50/90 mt-2 flex items-start gap-1.5 leading-snug">
                        <MapPin className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                        <span>{donor.currentAddress}</span>
                      </p>
                    </div>
                  </div>

                  {donor.consent ? (
                    <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/10">
                      <a
                        href={telHref}
                        className="min-h-[46px] px-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#041A2B] font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors tabular-nums"
                      >
                        <PhoneCall className="w-4 h-4 shrink-0" />
                        <span className="truncate">{t.findCallBtn}</span>
                      </a>
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[46px] px-3 rounded-xl bg-white/12 hover:bg-white/20 border border-emerald-200/25 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>{t.findWhatsAppBtn}</span>
                      </a>
                    </div>
                  ) : (
                    <p className="text-xs text-emerald-100/75 pt-2 border-t border-white/10">
                      {lang === 'bn' ? 'যোগাযোগ গোপন রাখা হয়েছে' : 'Consent: No - Contact Hidden'}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
