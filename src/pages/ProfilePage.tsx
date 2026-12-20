import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { sendEmailVerification, signOut } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Camera,
  CheckCircle2,
  LogIn,
  LogOut,
  MailCheck,
  PhoneCall,
  Save,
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
  isQuotaError,
  isValidBloodGroup,
  LIMITS,
  normalizePhoneKey,
  OPTIONAL_PHONE_PATTERN,
  sanitizeDialPhone,
} from '../lib/validation';

interface BloodRequestRow {
  id: string;
  patientName: string;
  bloodGroup: string;
  bagsNeeded: number;
  hospitalName: string;
  phone: string;
  isEmergency: boolean;
  status: string;
}

interface ContactMessageRow {
  id: string;
  name: string;
  contact: string;
  subject: string;
  message: string;
}

export function ProfilePage() {
  const {
    t,
    lang,
    user,
    authReady,
    isAdmin,
    profile,
    refreshProfile,
    refreshAuthUser,
    openAuthModal,
    localAvatar,
    setLocalAvatar,
    setPage,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [age, setAge] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [lastDonationDate, setLastDonationDate] = useState('');
  const [currentAddress, setCurrentAddress] = useState('');
  const [permanentAddress, setPermanentAddress] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [listedAsDonor, setListedAsDonor] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [verifySent, setVerifySent] = useState(false);

  const [myRequests, setMyRequests] = useState<BloodRequestRow[]>([]);
  const adminInboxRef = useRef<HTMLElement>(null);
  const [adminTab, setAdminTab] = useState<'requests' | 'messages'>('requests');
  const [adminRequests, setAdminRequests] = useState<BloodRequestRow[]>([]);
  const [adminMessages, setAdminMessages] = useState<ContactMessageRow[]>([]);

  useEffect(() => {
    if (!isAdmin) return;
    try {
      const targetTab = window.sessionStorage.getItem('mnfbd_admin_tab');
      if (targetTab === 'requests' || targetTab === 'messages') {
        setAdminTab(targetTab);
        window.sessionStorage.removeItem('mnfbd_admin_tab');
        window.setTimeout(() => {
          adminInboxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!profile) return;
    setFirstName(profile.firstName);
    setLastName(profile.lastName);
    setAge(profile.age > 0 ? String(profile.age) : '');
    setBloodGroup(profile.bloodGroup);
    setLastDonationDate(profile.lastDonationDate);
    setCurrentAddress(profile.currentAddress);
    setPermanentAddress(profile.permanentAddress);
    setEmail(profile.email || user?.email || '');
    setPhone(profile.phone);
    setListedAsDonor(profile.listedAsDonor);
  }, [profile, user]);

  const loadRequestsAndInbox = useCallback(async () => {
    if (!user) {
      setMyRequests([]);
      setAdminRequests([]);
      setAdminMessages([]);
      return;
    }
    try {
      const ownQ = query(
        collection(db, 'bloodRequests'),
        where('ownerId', '==', user.uid),
        limit(20)
      );
      const ownSnap = await getDocs(ownQ);
      setMyRequests(
        ownSnap.docs.map((d) => {
          const r = d.data();
          return {
            id: d.id,
            patientName: String(r.patientName || ''),
            bloodGroup: String(r.bloodGroup || ''),
            bagsNeeded: Number(r.bagsNeeded || 1),
            hospitalName: String(r.hospitalName || ''),
            phone: String(r.phone || ''),
            isEmergency: Boolean(r.isEmergency),
            status: String(r.status || 'open'),
          };
        })
      );
    } catch (err) {
      if (!isPermissionError(err)) {
        console.error('Failed loading user requests:', err);
      }
    }

    if (isAdmin) {
      try {
        const reqSnap = await getDocs(query(collection(db, 'bloodRequests'), limit(50)));
        setAdminRequests(
          reqSnap.docs.map((d) => {
            const r = d.data();
            return {
              id: d.id,
              patientName: String(r.patientName || ''),
              bloodGroup: String(r.bloodGroup || ''),
              bagsNeeded: Number(r.bagsNeeded || 1),
              hospitalName: String(r.hospitalName || ''),
              phone: String(r.phone || ''),
              isEmergency: Boolean(r.isEmergency),
              status: String(r.status || 'open'),
            };
          })
        );
        const msgSnap = await getDocs(query(collection(db, 'contactMessages'), limit(50)));
        setAdminMessages(
          msgSnap.docs.map((d) => {
            const m = d.data();
            return {
              id: d.id,
              name: String(m.name || ''),
              contact: String(m.contact || ''),
              subject: String(m.subject || ''),
              message: String(m.message || ''),
            };
          })
        );
      } catch (err) {
        if (!isPermissionError(err)) {
          console.error('Failed loading admin inbox:', err);
        }
      }
    }
  }, [user, isAdmin]);

  useEffect(() => {
    if (authReady && user) {
      void loadRequestsAndInbox();
    }
  }, [authReady, user, loadRequestsAndInbox]);

  const handlePhotoSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const dataUrl = await compressAvatarToDataUrl(file);
      setLocalAvatar(dataUrl);
    } catch {
      setError(t.errGeneric);
    }
    e.target.value = '';
  };

  const handleResendVerification = async () => {
    if (!user) return;
    setError('');
    try {
      await sendEmailVerification(user);
      setVerifySent(true);
    } catch {
      setError(t.errGeneric);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError('');
    setNotice('');

    const fName = firstName.trim().slice(0, LIMITS.firstName);
    const lName = lastName.trim().slice(0, LIMITS.lastName);
    const numericAge = age.trim() === '' ? 0 : Math.round(Number(age));
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim().slice(0, LIMITS.emailMax);
    const trimmedCurAddr = currentAddress.trim().slice(0, LIMITS.addressMax);
    const trimmedPermAddr = permanentAddress.trim().slice(0, LIMITS.addressMax);
    const trimmedLastDate = lastDonationDate.trim();

    if (numericAge !== 0 && (!Number.isFinite(numericAge) || numericAge < LIMITS.ageMin || numericAge > LIMITS.profileAgeMax)) {
      setError(t.errAgeRange);
      return;
    }
    if (bloodGroup !== '' && !isValidBloodGroup(bloodGroup)) {
      setError(t.errBloodGroup);
      return;
    }
    if (!OPTIONAL_PHONE_PATTERN.test(trimmedPhone)) {
      setError(t.errPhone);
      return;
    }
    if (!DATE_PATTERN.test(trimmedLastDate)) {
      setError(t.errGeneric);
      return;
    }

    setBusy(true);
    const userPath = `users/${user.uid}`;
    try {
      const userRef = doc(db, 'users', user.uid);
      const exists = profile?.hasExistingDoc;
      if (exists) {
        await updateDoc(userRef, {
          firstName: fName,
          lastName: lName,
          age: numericAge,
          bloodGroup,
          lastDonationDate: trimmedLastDate,
          currentAddress: trimmedCurAddr,
          permanentAddress: trimmedPermAddr,
          email: trimmedEmail,
          phone: trimmedPhone,
          photoUrl: profile?.photoUrl || '',
          listedAsDonor,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(userRef, {
          uid: user.uid,
          firstName: fName,
          lastName: lName,
          age: numericAge,
          bloodGroup,
          lastDonationDate: trimmedLastDate,
          currentAddress: trimmedCurAddr,
          permanentAddress: trimmedPermAddr,
          email: trimmedEmail,
          phone: trimmedPhone,
          photoUrl: user.photoURL && user.photoURL.startsWith('https://') ? user.photoURL : '',
          listedAsDonor,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      // Keep phoneLookup synced so Phone Number + Password login always uses latest email/phone
      const phoneKey = normalizePhoneKey(trimmedPhone);
      if (phoneKey && phoneKey.length >= 8 && trimmedEmail.includes('@')) {
        try {
          await setDoc(doc(db, 'phoneLookup', phoneKey), {
            ownerId: user.uid,
            email: trimmedEmail,
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Non-blocking if phone key is already claimed by another user
        }
      }

      // Note: Direct /donors publishing is restricted to Admin Only.
      await refreshProfile();
      setNotice(t.profileSavedSuccess);
    } catch (err) {
      if (isQuotaError(err)) {
        setError(t.errQuota);
      } else {
        try {
          handleFirestoreError(err, OperationType.WRITE, userPath);
        } catch {
          setError(t.errGeneric);
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const handleMarkFulfilled = async (requestId: string) => {
    try {
      await updateDoc(doc(db, 'bloodRequests', requestId), {
        status: 'fulfilled',
        updatedAt: serverTimestamp(),
      });
      await loadRequestsAndInbox();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `bloodRequests/${requestId}`);
      } catch {
        setError(t.errGeneric);
      }
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  if (!authReady) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center text-slate-500 text-sm">
        Loading account...
      </div>
    );
  }

  if (!user) {
    return (
      <div className={`max-w-lg mx-auto px-4 pt-8 pb-12 animate-fade-up ${lang === 'bn' ? 'lang-bn' : ''}`}>
        <div className="rounded-3xl bg-white border border-slate-200 p-7 text-center shadow-sm space-y-5">
          <div className="w-16 h-16 mx-auto rounded-full bg-blue-50 text-[#0D47A1] flex items-center justify-center">
            <UserIcon className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">{t.authSignInPromptCardTitle}</h1>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              {t.authSignInPromptCardBody}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="min-h-[48px] px-4 rounded-xl bg-[#0D47A1] hover:bg-[#08306B] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>{t.authLoginBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('signup')}
              className="min-h-[48px] px-4 rounded-xl bg-[#C8102E] hover:bg-[#9B0A22] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{t.authTitleSignup}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const avatarSrc = localAvatar || profile?.photoUrl || user.photoURL || '';
  const statusLabel = (s: string) =>
    s === 'fulfilled' ? t.profileStatusFulfilled : s === 'closed' ? t.profileStatusClosed : t.profileStatusOpen;

  return (
    <div className={`max-w-3xl mx-auto px-4 pt-6 pb-12 space-y-6 animate-fade-up ${lang === 'bn' ? 'lang-bn' : ''}`}>
      {/* Header row with Sign Out */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t.profileTitle}</h1>
          <p className="text-sm text-slate-600">{t.profileSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="min-h-[44px] px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>{t.profileSignOutBtn}</span>
        </button>
      </div>

      {/* Email verification prompt */}
      {!user.emailVerified && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-3">
          <div className="flex items-start gap-2.5">
            <MailCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-amber-950">{t.profileVerifyBannerTitle}</h2>
              <p className="text-xs text-amber-900 mt-0.5">{t.profileVerifyBannerBody}</p>
            </div>
          </div>
          {verifySent && <p className="text-xs font-semibold text-emerald-800">{t.profileVerifySent}</p>}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleResendVerification}
              className="min-h-[42px] px-4 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs cursor-pointer"
            >
              {t.profileResendVerifyBtn}
            </button>
            <button
              type="button"
              onClick={() => void refreshAuthUser()}
              className="min-h-[42px] px-4 rounded-xl bg-white border border-amber-300 text-amber-950 font-bold text-xs cursor-pointer"
            >
              {t.profileRefreshVerifyBtn}
            </button>
          </div>
        </div>
      )}

      {/* Profile Form */}
      <form
        onSubmit={handleSave}
        className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-7 shadow-sm space-y-5"
      >
        {/* Avatar Upload */}
        <div className="flex flex-col sm:flex-row items-center gap-4 pb-5 border-b border-slate-100">
          <div className="w-24 h-24 rounded-full bg-slate-100 border-2 border-[#0D47A1]/20 overflow-hidden flex items-center justify-center shrink-0">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt="Profile avatar"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <UserIcon className="w-10 h-10 text-slate-400" />
            )}
          </div>
          <div className="text-center sm:text-left space-y-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoSelect}
              className="hidden"
            />
            <div className="flex flex-wrap justify-center sm:justify-start gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[42px] px-4 rounded-xl bg-[#0D47A1] hover:bg-[#08306B] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>{t.profileUploadPhoto}</span>
              </button>
              {localAvatar && (
                <button
                  type="button"
                  onClick={() => setLocalAvatar(null)}
                  className="min-h-[42px] px-3 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.profileRemovePhoto}</span>
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500">{t.profilePhotoHint}</p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 text-red-800 px-4 py-3 text-sm font-medium">
            {error}
          </div>
        )}
        {notice && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 text-sm font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-first" className="block text-sm font-semibold text-slate-700 mb-1">
              {t.profileFirstName}
            </label>
            <input
              id="prof-first"
              type="text"
              maxLength={LIMITS.firstName}
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#0D47A1] focus:outline-none text-sm"
            />
          </div>
          <div>
            <label htmlFor="prof-last" className="block text-sm font-semibold text-slate-700 mb-1">
              {t.profileLastName}
            </label>
            <input
              id="prof-last"
              type="text"
              maxLength={LIMITS.lastName}
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#0D47A1] focus:outline-none text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="prof-age" className="block text-sm font-semibold text-slate-700 mb-1">
              {t.profileAge}
            </label>
            <input
              id="prof-age"
              type="number"
              min={LIMITS.ageMin}
              max={LIMITS.profileAgeMax}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#0D47A1] focus:outline-none text-sm tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="prof-blood" className="block text-sm font-semibold text-slate-700 mb-1">
              {t.profileBloodGroup}
            </label>
            <select
              id="prof-blood"
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#0D47A1] focus:outline-none text-sm"
            >
              <option value="">{t.profileSelectBloodGroup}</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prof-last-date" className="block text-sm font-semibold text-slate-700 mb-1">
              {t.profileLastDonation}
            </label>
            <input
              id="prof-last-date"
              type="date"
              value={lastDonationDate}
              onChange={(e) => setLastDonationDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#0D47A1] focus:outline-none text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-email" className="block text-sm font-semibold text-slate-700 mb-1">
              {t.profileEmail}
            </label>
            <input
              id="prof-email"
              type="email"
              maxLength={LIMITS.emailMax}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#0D47A1] focus:outline-none text-sm"
            />
          </div>

          <div>
            <label htmlFor="prof-phone" className="block text-sm font-semibold text-slate-700 mb-1">
              {t.profilePhone}
            </label>
            <input
              id="prof-phone"
              type="tel"
              maxLength={LIMITS.phoneMax}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="017XXXXXXXX"
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#0D47A1] focus:outline-none text-sm tabular-nums"
            />
          </div>
        </div>

        <div>
          <label htmlFor="prof-cur-addr" className="block text-sm font-semibold text-slate-700 mb-1">
            {t.profileCurrentAddress}
          </label>
          <input
            id="prof-cur-addr"
            type="text"
            maxLength={LIMITS.addressMax}
            value={currentAddress}
            onChange={(e) => setCurrentAddress(e.target.value)}
            className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#0D47A1] focus:outline-none text-sm"
          />
        </div>

        <div>
          <label htmlFor="prof-perm-addr" className="block text-sm font-semibold text-slate-700 mb-1">
            {t.profilePermanentAddress}
          </label>
          <input
            id="prof-perm-addr"
            type="text"
            maxLength={LIMITS.addressMax}
            value={permanentAddress}
            onChange={(e) => setPermanentAddress(e.target.value)}
            className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#0D47A1] focus:outline-none text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => setPage('request-donor')}
            className="min-h-[42px] px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 font-bold text-xs cursor-pointer"
          >
            {t.navRequestDonor}
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setPage('admin-add-donor')}
              className="min-h-[42px] px-4 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-[#C8102E] font-bold text-xs cursor-pointer"
            >
              {t.navAdminAddDonor}
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={busy}
          className="w-full min-h-[52px] rounded-2xl bg-[#0D47A1] hover:bg-[#08306B] active:scale-[0.99] text-white font-extrabold text-base inline-flex items-center justify-center gap-2 transition-all disabled:opacity-70 cursor-pointer shadow-md"
        >
          <Save className="w-5 h-5" />
          <span>{busy ? t.profileSavingBtn : t.profileSaveBtn}</span>
        </button>
      </form>

      {/* My Blood Requests */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-3">
        <h2 className="text-lg font-extrabold text-slate-900">{t.profileMyRequestsTitle}</h2>
        {myRequests.length === 0 ? (
          <p className="text-sm text-slate-500">{t.profileNoRequests}</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {myRequests.map((req) => (
              <div key={req.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {req.patientName} · <span className="text-[#C8102E]">{req.bloodGroup}</span> ·{' '}
                    <span className="tabular-nums">{req.bagsNeeded}</span>
                  </p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {req.hospitalName} · {statusLabel(req.status)}
                  </p>
                </div>
                <a
                  href={`tel:${sanitizeDialPhone(req.phone)}`}
                  className="min-h-[40px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 tabular-nums"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>{req.phone}</span>
                </a>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Admin Inbox (verified admin only) */}
      {isAdmin && (
        <section
          ref={adminInboxRef}
          id="admin-inbox"
          className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-slate-900">{t.profileAdminInboxTitle}</h2>
            <div className="inline-flex rounded-lg bg-slate-100 p-1 gap-1">
              <button
                type="button"
                onClick={() => setAdminTab('requests')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                  adminTab === 'requests' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                {t.profileAdminTabRequests} ({adminRequests.length})
              </button>
              <button
                type="button"
                onClick={() => setAdminTab('messages')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                  adminTab === 'messages' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                {t.profileAdminTabMessages} ({adminMessages.length})
              </button>
            </div>
          </div>

          {adminTab === 'requests' ? (
            <div className="divide-y divide-slate-100">
              {adminRequests.map((req) => (
                <div key={req.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {req.patientName} · <span className="text-[#C8102E]">{req.bloodGroup}</span> ·{' '}
                      <span className="tabular-nums">{req.bagsNeeded}</span>
                      {req.isEmergency ? ' · Emergency' : ''}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {req.hospitalName} · {statusLabel(req.status)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${sanitizeDialPhone(req.phone)}`}
                      className="min-h-[38px] px-3 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-bold inline-flex items-center gap-1.5 tabular-nums"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      {req.phone}
                    </a>
                    {req.status === 'open' && (
                      <button
                        type="button"
                        onClick={() => void handleMarkFulfilled(req.id)}
                        className="min-h-[38px] px-3 rounded-lg bg-[#0D47A1] text-white text-xs font-bold cursor-pointer"
                      >
                        {t.profileMarkFulfilled}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {adminMessages.map((msg) => (
                <div key={msg.id} className="py-3 space-y-1">
                  <p className="text-sm font-bold text-slate-900">
                    {msg.subject} <span className="font-normal text-slate-500">· {msg.name}</span>
                  </p>
                  <p className="text-xs text-[#0D47A1]">{msg.contact}</p>
                  <p className="text-sm text-slate-700 leading-relaxed">{msg.message}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
