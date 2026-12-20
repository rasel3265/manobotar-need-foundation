import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { signOut } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  Camera,
  CheckCircle2,
  LogIn,
  PhoneCall,
  Save,
  ShieldCheck,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { BLOOD_GROUPS } from '../lib/constants';
import {
  compressAvatarToDataUrl,
  DATE_PATTERN,
  isPermissionError,
  isValidBloodGroup,
  LIMITS,
  PHONE_PATTERN,
  sanitizeDialPhone,
} from '../lib/validation';

interface PendingRequestItem {
  id: string;
  name: string;
  phone: string;
  bloodGroup: string;
  address: string;
  lastDonationDate: string;
  photoData: string;
  status: string;
}

interface PublishedDonorItem {
  id: string;
  name: string;
  bloodGroup: string;
  phone: string;
  currentAddress: string;
  photoData: string;
}

export function AdminAddDonorPage() {
  const { t, lang, user, authReady, isAdmin, openAuthModal, setPage } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [bloodGroup, setBloodGroup] = useState<string>('O+');
  const [address, setAddress] = useState('');
  const [district, setDistrict] = useState('');
  const [upazila, setUpazila] = useState('');
  const [availability, setAvailability] = useState<'Available' | 'Not Available'>('Available');
  const [consent, setConsent] = useState(true);
  const [lastDonationDate, setLastDonationDate] = useState('');
  const [photoData, setPhotoData] = useState('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [pendingRequests, setPendingRequests] = useState<PendingRequestItem[]>([]);
  const [publishedDonors, setPublishedDonors] = useState<PublishedDonorItem[]>([]);

  const loadAdminLists = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const reqSnap = await getDocs(query(collection(db, 'donorRequests'), limit(50)));
      setPendingRequests(
        reqSnap.docs
          .map((d) => {
            const r = d.data();
            return {
              id: d.id,
              name: String(r.name || ''),
              phone: String(r.phone || ''),
              bloodGroup: String(r.bloodGroup || 'O+'),
              address: String(r.address || ''),
              lastDonationDate: String(r.lastDonationDate || ''),
              photoData: String(r.photoData || ''),
              status: String(r.status || 'pending'),
            };
          })
          .filter((item) => item.status === 'pending')
      );
    } catch (err) {
      if (!isPermissionError(err)) console.error(err);
    }

    try {
      const donorSnap = await getDocs(query(collection(db, 'donors'), limit(50)));
      setPublishedDonors(
        donorSnap.docs.map((d) => {
          const r = d.data();
          return {
            id: d.id,
            name: String(r.name || ''),
            bloodGroup: String(r.bloodGroup || ''),
            phone: String(r.phone || ''),
            currentAddress: String(r.currentAddress || ''),
            photoData: String(r.photoData || ''),
          };
        })
      );
    } catch (err) {
      if (!isPermissionError(err)) console.error(err);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminLists();
    }
  }, [authReady, isAdmin, loadAdminLists]);

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const compressed = await compressAvatarToDataUrl(file);
      if (compressed.length > 58000) {
        setError(t.errGeneric);
        return;
      }
      setPhotoData(compressed);
    } catch {
      setError(t.errGeneric);
    }
    e.target.value = '';
  };

  const handleSaveDonor = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setError('');
    setSuccess('');

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedAddress = address.trim();
    const trimmedDate = lastDonationDate.trim();

    if (trimmedName.length < LIMITS.nameMin || trimmedName.length > LIMITS.nameMax) {
      setError(t.errNameLength);
      return;
    }
    if (!PHONE_PATTERN.test(trimmedPhone)) {
      setError(t.errPhone);
      return;
    }
    if (!isValidBloodGroup(bloodGroup)) {
      setError(t.errBloodGroup);
      return;
    }
    if (trimmedAddress.length < LIMITS.addressMin || trimmedAddress.length > LIMITS.addressMax) {
      setError(t.errAddress);
      return;
    }
    if (!DATE_PATTERN.test(trimmedDate)) {
      setError(t.errGeneric);
      return;
    }

    setBusy(true);
    try {
      await addDoc(collection(db, 'donors'), {
        ownerId: user.uid,
        name: trimmedName,
        phone: trimmedPhone,
        bloodGroup,
        currentAddress: trimmedAddress || [upazila.trim(), district.trim()].filter(Boolean).join(', '),
        district: district.trim(),
        upazila: upazila.trim(),
        availability,
        consent,
        lastDonationDate: trimmedDate,
        photoData: photoData || '',
        listed: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setName('');
      setPhone('');
      setAddress('');
      setDistrict('');
      setUpazila('');
      setAvailability('Available');
      setConsent(true);
      setLastDonationDate('');
      setPhotoData('');
      setSuccess(t.adminDonorSavedMsg);
      await loadAdminLists();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'donors');
      } catch {
        setError(t.errGeneric);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleFillFromRequest = (req: PendingRequestItem) => {
    setName(req.name);
    setPhone(req.phone);
    setBloodGroup(isValidBloodGroup(req.bloodGroup) ? req.bloodGroup : 'O+');
    setAddress(req.address);
    setLastDonationDate(req.lastDonationDate);
    setPhotoData(req.photoData);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkRequestAdded = async (requestId: string) => {
    try {
      await updateDoc(doc(db, 'donorRequests', requestId), { status: 'added' });
      await loadAdminLists();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `donorRequests/${requestId}`);
      } catch {
        setError(t.errGeneric);
      }
    }
  };

  const handleDeleteDonor = async (donorId: string) => {
    try {
      await deleteDoc(doc(db, 'donors', donorId));
      await loadAdminLists();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `donors/${donorId}`);
      } catch {
        setError(t.errGeneric);
      }
    }
  };

  if (!authReady) {
    return <div className="p-10 text-center text-sm text-slate-500">Loading...</div>;
  }

  if (!user || !isAdmin) {
    return (
      <div className={`max-w-lg mx-auto px-4 pt-8 pb-12 ${lang === 'bn' ? 'lang-bn' : ''}`}>
        <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center shadow-sm space-y-4">
          <div className="w-14 h-14 mx-auto rounded-full bg-red-50 text-[#C8102E] flex items-center justify-center">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">{t.adminDonorOnlyTitle}</h1>
          <p className="text-sm text-slate-600 leading-relaxed">{t.adminDonorOnlyBody}</p>
          <div className="flex flex-col gap-2.5 pt-1">
            {!user ? (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="w-full min-h-[46px] rounded-xl bg-[#0D47A1] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{t.adminDonorSignInBtn}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signOut(auth)}
                className="w-full min-h-[46px] rounded-xl bg-slate-800 text-white font-bold text-sm cursor-pointer"
              >
                {t.adminDonorSwitchBtn}
              </button>
            )}
            <button
              type="button"
              onClick={() => setPage('request-donor')}
              className="w-full min-h-[46px] rounded-xl bg-[#0A6C43] text-white font-bold text-sm cursor-pointer"
            >
              {t.navRequestDonor}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`max-w-3xl mx-auto px-4 pt-5 pb-12 space-y-6 ${lang === 'bn' ? 'lang-bn' : ''}`}>
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-[#C8102E] text-white flex items-center justify-center shrink-0">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">{t.adminDonorTitle}</h1>
          <p className="text-xs sm:text-sm text-slate-600">{t.adminDonorSubtitle}</p>
        </div>
      </div>

      {/* Add Donor Form */}
      <form
        onSubmit={handleSaveDonor}
        className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4"
      >
        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 text-red-800 px-3.5 py-2.5 text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 px-3.5 py-2.5 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Photo Upload */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
            {photoData ? (
              <img src={photoData} alt="Donor preview" className="w-full h-full object-cover" />
            ) : (
              <UserIcon className="w-7 h-7 text-slate-400" />
            )}
          </div>
          <div className="space-y-1">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="min-h-[38px] px-3.5 rounded-lg bg-[#0D47A1] text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{t.adminDonorPhotoLabel}</span>
              </button>
              {photoData && (
                <button
                  type="button"
                  onClick={() => setPhotoData('')}
                  className="min-h-[38px] px-2.5 rounded-lg border border-slate-300 text-slate-700 text-xs cursor-pointer"
                >
                  {t.profileRemovePhoto}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="adm-name" className="block text-sm font-semibold text-slate-700 mb-1">
              {t.donateNameLabel} *
            </label>
            <input
              id="adm-name"
              type="text"
              required
              minLength={LIMITS.nameMin}
              maxLength={LIMITS.nameMax}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#0D47A1] focus:outline-none text-sm"
            />
          </div>
          <div>
            <label htmlFor="adm-phone" className="block text-sm font-semibold text-slate-700 mb-1">
              {t.donatePhoneLabel} *
            </label>
            <input
              id="adm-phone"
              type="tel"
              required
              maxLength={LIMITS.phoneMax}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="017XXXXXXXX"
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#0D47A1] focus:outline-none text-sm tabular-nums"
            />
          </div>
        </div>

        <div>
          <span className="block text-sm font-semibold text-slate-700 mb-1.5">
            {t.donateBloodGroupLabel} *
          </span>
          <div className="grid grid-cols-4 gap-2">
            {BLOOD_GROUPS.map((bg) => (
              <button
                key={bg}
                type="button"
                onClick={() => setBloodGroup(bg)}
                className={`min-h-[42px] rounded-xl font-extrabold text-sm tabular-nums cursor-pointer ${
                  bloodGroup === bg
                    ? 'bg-[#C8102E] text-white'
                    : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                }`}
              >
                {bg}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="adm-district" className="block text-sm font-semibold text-slate-700 mb-1">
              {lang === 'bn' ? 'জেলা / District' : 'District / জেলা'}
            </label>
            <input
              id="adm-district"
              type="text"
              maxLength={80}
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder={lang === 'bn' ? 'যেমন: নোয়াখালী' : 'e.g. Noakhali'}
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#059669] focus:outline-none text-sm"
            />
          </div>
          <div>
            <label htmlFor="adm-upazila" className="block text-sm font-semibold text-slate-700 mb-1">
              {lang === 'bn' ? 'উপজেলা / Upazila' : 'Upazila / উপজেলা'}
            </label>
            <input
              id="adm-upazila"
              type="text"
              maxLength={80}
              value={upazila}
              onChange={(e) => setUpazila(e.target.value)}
              placeholder={lang === 'bn' ? 'যেমন: বেগমগঞ্জ' : 'e.g. Begumganj'}
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#059669] focus:outline-none text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="adm-address" className="block text-sm font-semibold text-slate-700 mb-1">
              {t.donateAddressLabel} *
            </label>
            <input
              id="adm-address"
              type="text"
              required
              minLength={LIMITS.addressMin}
              maxLength={LIMITS.addressMax}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#059669] focus:outline-none text-sm"
            />
          </div>
          <div>
            <label htmlFor="adm-avail" className="block text-sm font-semibold text-slate-700 mb-1">
              {lang === 'bn' ? 'অবস্থা / Availability' : 'Availability'}
            </label>
            <select
              id="adm-avail"
              value={availability}
              onChange={(e) => setAvailability(e.target.value === 'Not Available' ? 'Not Available' : 'Available')}
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#059669] focus:outline-none text-sm"
            >
              <option value="Available">{lang === 'bn' ? 'উপলব্ধ / Available' : 'Available / উপলব্ধ'}</option>
              <option value="Not Available">{lang === 'bn' ? 'অনুপলব্ধ / Not Available' : 'Not Available'}</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="adm-last-date" className="block text-sm font-semibold text-slate-700 mb-1">
            {t.adminDonorLastDateLabel}
          </label>
          <input
            id="adm-last-date"
            type="date"
            value={lastDonationDate}
            onChange={(e) => setLastDonationDate(e.target.value)}
            max={new Date().toISOString().split('T')[0]}
            className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#059669] focus:outline-none text-sm tabular-nums"
          />
        </div>

        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="w-4 h-4 accent-[#059669]"
          />
          <span>
            {lang === 'bn'
              ? 'রক্তদাতা যোগাযোগ নম্বর দেখানোর অনুমতি দিয়েছেন'
              : 'Donor gave consent to show contact'}
          </span>
        </label>

        <button
          type="submit"
          disabled={busy}
          className="w-full min-h-[50px] rounded-xl bg-gradient-to-r from-[#06326D] to-[#0A6C43] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
        >
          <Save className="w-4 h-4" />
          <span>{t.adminDonorSaveBtn}</span>
        </button>
      </form>

      {/* Pending Donor Join Requests */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
        <h2 className="text-base font-extrabold text-slate-900">
          {t.adminDonorPendingTitle} ({pendingRequests.length})
        </h2>
        {pendingRequests.length === 0 ? (
          <p className="text-sm text-slate-500">{t.adminDonorNoPending}</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingRequests.map((req) => (
              <div key={req.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {req.photoData ? (
                    <img src={req.photoData} alt={req.name} className="w-11 h-11 rounded-full object-cover shrink-0" />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-red-50 text-[#C8102E] font-extrabold text-xs flex items-center justify-center shrink-0 tabular-nums">
                      {req.bloodGroup}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {req.name} · <span className="text-[#C8102E]">{req.bloodGroup}</span>
                    </p>
                    <p className="text-xs text-slate-500 truncate">{req.phone} · {req.address}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleFillFromRequest(req)}
                    className="min-h-[36px] px-3 rounded-lg bg-[#0D47A1] text-white text-xs font-bold cursor-pointer"
                  >
                    {t.adminDonorFillBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleMarkRequestAdded(req.id)}
                    className="min-h-[36px] px-3 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold cursor-pointer"
                  >
                    {t.adminDonorMarkAddedBtn}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Published Donors list with quick remove */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
        <h2 className="text-base font-extrabold text-slate-900">
          {t.adminDonorPublishedTitle} ({publishedDonors.length})
        </h2>
        <div className="divide-y divide-slate-100">
          {publishedDonors.map((d) => (
            <div key={d.id} className="py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#C8102E] text-white text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                  {d.bloodGroup}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{d.name}</p>
                  <p className="text-xs text-slate-500 truncate">{d.currentAddress}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={`tel:${sanitizeDialPhone(d.phone)}`}
                  className="min-h-[36px] px-2.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-bold inline-flex items-center gap-1 tabular-nums"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => void handleDeleteDonor(d.id)}
                  className="min-h-[36px] px-2.5 rounded-lg bg-red-50 text-[#C8102E] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.adminDonorDeleteBtn}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
