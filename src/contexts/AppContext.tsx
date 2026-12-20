import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { ADMIN_EMAIL, type Language, type PageId } from '../lib/constants';
import { TRANSLATIONS, type Translations } from '../lib/i18n';
import { isPermissionError } from '../lib/validation';

export interface UserProfileData {
  uid: string;
  firstName: string;
  lastName: string;
  age: number;
  bloodGroup: string;
  lastDonationDate: string;
  currentAddress: string;
  permanentAddress: string;
  email: string;
  phone: string;
  photoUrl: string;
  listedAsDonor: boolean;
  hasExistingDoc: boolean;
}

export type AuthModalMode = 'login' | 'signup' | 'forgot';

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: Translations;
  page: PageId;
  setPage: (page: PageId) => void;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  profile: UserProfileData | null;
  refreshProfile: () => Promise<void>;
  refreshAuthUser: () => Promise<void>;
  authModalOpen: boolean;
  authModalMode: AuthModalMode;
  openAuthModal: (mode?: AuthModalMode) => void;
  closeAuthModal: () => void;
  localAvatar: string | null;
  setLocalAvatar: (dataUrl: string | null) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
}

const LANG_STORAGE_KEY = 'mnf_language';

const AppContext = createContext<AppContextValue | null>(null);

function emptyProfile(u: User): UserProfileData {
  const parts = (u.displayName || '').trim().split(/\s+/);
  return {
    uid: u.uid,
    firstName: parts[0] || '',
    lastName: parts.slice(1).join(' '),
    age: 0,
    bloodGroup: '',
    lastDonationDate: '',
    currentAddress: '',
    permanentAddress: '',
    email: u.email || '',
    phone: u.phoneNumber || '',
    photoUrl: u.photoURL && u.photoURL.startsWith('https://') ? u.photoURL : '',
    listedAsDonor: false,
    hasExistingDoc: false,
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'en' ? 'en' : 'bn';
    } catch {
      return 'bn';
    }
  });
  const [page, setPageState] = useState<PageId>('home');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('login');
  const [localAvatar, setLocalAvatarState] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState('');

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const setPage = useCallback((next: PageId) => {
    setPageState(next);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        try {
          const cachedAvatar = window.localStorage.getItem(`mnf_avatar_${currentUser.uid}`);
          setLocalAvatarState(cachedAvatar);
        } catch {
          setLocalAvatarState(null);
        }
      } else {
        setProfile(null);
        setLocalAvatarState(null);
      }
    });
    return unsubscribe;
  }, []);

  const refreshProfile = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      setProfile(null);
      return;
    }
    const docPath = `users/${currentUser.uid}`;
    try {
      const snap = await getDoc(doc(db, 'users', currentUser.uid));
      if (snap.exists()) {
        const d = snap.data();
        setProfile({
          uid: currentUser.uid,
          firstName: typeof d.firstName === 'string' ? d.firstName : '',
          lastName: typeof d.lastName === 'string' ? d.lastName : '',
          age: typeof d.age === 'number' ? d.age : 0,
          bloodGroup: typeof d.bloodGroup === 'string' ? d.bloodGroup : '',
          lastDonationDate: typeof d.lastDonationDate === 'string' ? d.lastDonationDate : '',
          currentAddress: typeof d.currentAddress === 'string' ? d.currentAddress : '',
          permanentAddress: typeof d.permanentAddress === 'string' ? d.permanentAddress : '',
          email: typeof d.email === 'string' && d.email ? d.email : currentUser.email || '',
          phone: typeof d.phone === 'string' && d.phone ? d.phone : currentUser.phoneNumber || '',
          photoUrl: typeof d.photoUrl === 'string' ? d.photoUrl : '',
          listedAsDonor: Boolean(d.listedAsDonor),
          hasExistingDoc: true,
        });
      } else {
        setProfile(emptyProfile(currentUser));
      }
    } catch (error) {
      if (!isPermissionError(error)) {
        try {
          handleFirestoreError(error, OperationType.GET, docPath);
        } catch {
          // fallback below
        }
      }
      setProfile(emptyProfile(currentUser));
    }
  }, []);

  useEffect(() => {
    if (authReady && user) {
      void refreshProfile();
    }
  }, [authReady, user, refreshProfile]);

  const refreshAuthUser = useCallback(async () => {
    if (!auth.currentUser) return;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    setUser(auth.currentUser);
  }, []);

  const setLocalAvatar = useCallback(
    (dataUrl: string | null) => {
      setLocalAvatarState(dataUrl);
      if (!user) return;
      try {
        if (dataUrl) {
          window.localStorage.setItem(`mnf_avatar_${user.uid}`, dataUrl);
        } else {
          window.localStorage.removeItem(`mnf_avatar_${user.uid}`);
        }
      } catch {
        // ignore quota errors
      }
    },
    [user]
  );

  const openAuthModal = useCallback((mode: AuthModalMode = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const isAdmin = Boolean(
    user && user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  const value = useMemo<AppContextValue>(
    () => ({
      lang,
      setLang,
      t: TRANSLATIONS[lang],
      page,
      setPage,
      user,
      authReady,
      isAdmin,
      profile,
      refreshProfile,
      refreshAuthUser,
      authModalOpen,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      localAvatar,
      setLocalAvatar,
      globalSearch,
      setGlobalSearch,
    }),
    [
      lang,
      setLang,
      page,
      setPage,
      user,
      authReady,
      isAdmin,
      profile,
      refreshProfile,
      refreshAuthUser,
      authModalOpen,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      localAvatar,
      setLocalAvatar,
      globalSearch,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
