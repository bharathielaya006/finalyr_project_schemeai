import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { Lang, translations, stateTranslations } from '@/data/i18n';
import { Scheme, UserProfile } from '@/data/schemes';
import { getLocalizedScheme, SchemeTranslation } from '@/data/schemeTranslations';

interface LocaleBundle {
  ui: Record<string, string>;
  states: Record<string, string>;
  schemes: Record<string, SchemeTranslation>;
}

const localeGlob = import.meta.glob<{ default: LocaleBundle }>('../data/locales/*.json');

const localeLoaders: Partial<Record<Lang, () => Promise<{ default: LocaleBundle }>>> = {
  as: localeGlob['../data/locales/as.json'],
  bn: localeGlob['../data/locales/bn.json'],
  brx: localeGlob['../data/locales/brx.json'],
  doi: localeGlob['../data/locales/doi.json'],
  gu: localeGlob['../data/locales/gu.json'],
  kn: localeGlob['../data/locales/kn.json'],
  ks: localeGlob['../data/locales/ks.json'],
  kok: localeGlob['../data/locales/kok.json'],
  mai: localeGlob['../data/locales/mai.json'],
  ml: localeGlob['../data/locales/ml.json'],
  mni: localeGlob['../data/locales/mni.json'],
  mr: localeGlob['../data/locales/mr.json'],
  ne: localeGlob['../data/locales/ne.json'],
  or: localeGlob['../data/locales/or.json'],
  pa: localeGlob['../data/locales/pa.json'],
  sa: localeGlob['../data/locales/sa.json'],
  sat: localeGlob['../data/locales/sat.json'],
  sd: localeGlob['../data/locales/sd.json'],
  te: localeGlob['../data/locales/te.json'],
  ur: localeGlob['../data/locales/ur.json'],
};

const RTL_LANGS: Lang[] = ['ks', 'sd', 'ur'];

type Theme = 'light' | 'dark';

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
}

export interface MongoUser {
  id: string;
  email: string;
  name: string;
  profile?: UserProfile;
  bookmarks?: string[];
  applied?: string[];
}

export interface MongoStatus {
  connected: boolean;
  uri: string;
  database: string;
  totalUsers: number;
}

interface AppContextValue {
  theme: Theme;
  toggleTheme: () => void;
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
  tCategory: (cat: string) => string;
  tState: (state: string) => string;
  localizeScheme: (scheme: Scheme) => Scheme;
  dynamicSchemes?: Record<string, SchemeTranslation>;
  dynamicUi?: Record<string, string>;
  bookmarks: string[];
  toggleBookmark: (id: string) => void;
  isBookmarked: (id: string) => boolean;
  applied: string[];
  toggleApplied: (id: string) => void;
  isApplied: (id: string) => boolean;
  recentlyViewed: string[];
  pushRecent: (id: string) => void;
  notifications: NotificationItem[];
  markAllRead: () => void;
  compareIds: string[];
  setCompareIds: (ids: string[]) => void;
  // Auth & MongoDB
  user: MongoUser | null;
  token: string | null;
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  mongoStatus: MongoStatus;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  register: (
    email: string,
    password: string,
    name?: string,
    profile?: UserProfile
  ) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  saveProfileToMongo: (
    profileData: UserProfile,
    credentials?: { email: string; password?: string; name?: string }
  ) => Promise<{ success: boolean; message: string }>;
  authModalOpen: boolean;
  authModalMode: 'login' | 'register';
  openAuthModal: (mode?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  checkMongoHealth: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem('schemeai_theme') as Theme) || 'light';
  });

  const [lang, setLangState] = useState<Lang>(() => {
    return (localStorage.getItem('schemeai_lang') as Lang) || 'en';
  });

  const [loadedLocales, setLoadedLocales] = useState<Partial<Record<Lang, LocaleBundle>>>({});

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('schemeai_token') || null;
  });

  const [user, setUser] = useState<MongoUser | null>(() => {
    try {
      const saved = localStorage.getItem('schemeai_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const savedUser = localStorage.getItem('schemeai_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        if (parsed?.profile && Object.keys(parsed.profile).length > 0) {
          return parsed.profile;
        }
      }
      const savedProf = localStorage.getItem('schemeai_profile');
      return savedProf ? JSON.parse(savedProf) : {};
    } catch {
      return {};
    }
  });

  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('schemeai_bookmarks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [applied, setApplied] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('schemeai_applied');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('schemeai_recent');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [readNotifIds, setReadNotifIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  // Auth modal state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');

  // MongoDB status
  const [mongoStatus, setMongoStatus] = useState<MongoStatus>({
    connected: false,
    uri: 'mongodb://localhost:27017/',
    database: 'schemeai',
    totalUsers: 0,
  });

  const checkMongoHealth = async () => {
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data = await res.json();
        setMongoStatus({
          connected: Boolean(data.mongoConnected),
          uri: data.mongoUri || 'mongodb://localhost:27017/',
          database: data.database || 'schemeai',
          totalUsers: data.totalUsers || 0,
        });
      } else {
        setMongoStatus((p) => ({ ...p, connected: false }));
      }
    } catch {
      setMongoStatus((p) => ({ ...p, connected: false }));
    }
  };

  useEffect(() => {
    checkMongoHealth();
    const interval = setInterval(checkMongoHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  // Fetch current user if token exists on boot
  useEffect(() => {
    if (!token) return;
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setUser(data.user);
          localStorage.setItem('schemeai_user', JSON.stringify(data.user));
          if (data.user.profile && Object.keys(data.user.profile).length > 0) {
            setUserProfile(data.user.profile);
            localStorage.setItem('schemeai_profile', JSON.stringify(data.user.profile));
          }
          if (data.user.bookmarks) setBookmarks(data.user.bookmarks);
          if (data.user.applied) setApplied(data.user.applied);
        }
      })
      .catch(() => {});
  }, [token]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('schemeai_theme', theme);
  }, [theme]);

  useEffect(() => {
    let active = true;
    const loader = localeLoaders[lang];
    if (loader && !loadedLocales[lang]) {
      loader()
        .then((mod) => {
          if (active && mod?.default) {
            setLoadedLocales((prev) => ({ ...prev, [lang]: mod.default }));
          }
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [lang, loadedLocales]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = RTL_LANGS.includes(lang) ? 'rtl' : 'ltr';
    const currentUi = loadedLocales[lang]?.ui ?? translations[lang];
    document.title = currentUi?.pageTitle ?? translations.en.pageTitle;
    localStorage.setItem('schemeai_lang', lang);
  }, [lang, loadedLocales]);

  useEffect(() => {
    localStorage.setItem('schemeai_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem('schemeai_applied', JSON.stringify(applied));
  }, [applied]);

  useEffect(() => {
    localStorage.setItem('schemeai_recent', JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  useEffect(() => {
    localStorage.setItem('schemeai_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  const setLang = (l: Lang) => {
    setLangState(l);
  };

  const dynamicBundle = loadedLocales[lang];

  const t = (key: string): string => {
    return translations[lang]?.[key] ?? dynamicBundle?.ui?.[key] ?? translations.en?.[key] ?? key;
  };

  const tCategory = (cat: string): string => {
    const key = `cat_${cat.replace(/\s+/g, '_')}`;
    return translations[lang]?.[key] ?? dynamicBundle?.ui?.[key] ?? translations.en?.[key] ?? cat;
  };

  const tState = (state: string): string => {
    return (
      stateTranslations[lang]?.[state] ??
      dynamicBundle?.states?.[state] ??
      stateTranslations.en?.[state] ??
      state
    );
  };

  const localizeScheme = (scheme: Scheme): Scheme => {
    return getLocalizedScheme(scheme, lang, dynamicBundle?.schemes);
  };

  const notifications = useMemo(() => {
    const list = [
      { id: 'n1', title: t('notif1Title'), body: t('notif1Body'), time: t('notif1Time'), read: false },
      { id: 'n2', title: t('notif2Title'), body: t('notif2Body'), time: t('notif2Time'), read: false },
      { id: 'n3', title: t('notif3Title'), body: t('notif3Body'), time: t('notif3Time'), read: true },
    ];
    return list.map((n) => ({
      ...n,
      read: n.read || readNotifIds.includes(n.id),
    }));
  }, [lang, loadedLocales, readNotifIds]);

  const markAllRead = () => {
    setReadNotifIds((p) => [...new Set([...p, 'n1', 'n2', 'n3'])]);
  };

  const openAuthModal = (mode: 'login' | 'register' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
  };

  // Register with Email & Password
  const register = async (
    email: string,
    password: string,
    name?: string,
    profileData?: UserProfile
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          name,
          profile: profileData || userProfile,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || t('regFailed') };
      }

      setToken(data.token);
      localStorage.setItem('schemeai_token', data.token);
      setUser(data.user);
      localStorage.setItem('schemeai_user', JSON.stringify(data.user));

      if (data.user.profile) {
        setUserProfile(data.user.profile);
        localStorage.setItem('schemeai_profile', JSON.stringify(data.user.profile));
      }

      checkMongoHealth();
      setAuthModalOpen(false);
      return { success: true, message: t('regSuccess') };
    } catch (err: any) {
      return { success: false, message: `${t('networkError')}: ${err.message}` };
    }
  };

  // Login with Email & Password
  const login = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.message || t('loginFailed') };
      }

      setToken(data.token);
      localStorage.setItem('schemeai_token', data.token);
      setUser(data.user);
      localStorage.setItem('schemeai_user', JSON.stringify(data.user));

      if (data.user.profile && Object.keys(data.user.profile).length > 0) {
        setUserProfile(data.user.profile);
        localStorage.setItem('schemeai_profile', JSON.stringify(data.user.profile));
      }

      if (data.user.bookmarks) setBookmarks(data.user.bookmarks);
      if (data.user.applied) setApplied(data.user.applied);

      checkMongoHealth();
      setAuthModalOpen(false);
      return { success: true, message: t('loginSuccess') };
    } catch (err: any) {
      return { success: false, message: `${t('networkError')}: ${err.message}` };
    }
  };

  // Logout
  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('schemeai_token');
    localStorage.removeItem('schemeai_user');
  };

  // Save profile to MongoDB
  const saveProfileToMongo = async (
    profileData: UserProfile,
    credentials?: { email: string; password?: string; name?: string }
  ): Promise<{ success: boolean; message: string }> => {
    try {
      setUserProfile(profileData);
      localStorage.setItem('schemeai_profile', JSON.stringify(profileData));

      const payload: any = {
        ...profileData,
        email: credentials?.email || user?.email,
        password: credentials?.password,
        name: credentials?.name || user?.name,
      };

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/profile', {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        return {
          success: false,
          message: data.message || t('profileSaveCouldNot'),
        };
      }

      if (data.user) {
        setUser((prev) => ({
          ...prev,
          ...data.user,
          profile: data.profile,
        }));
        localStorage.setItem(
          'schemeai_user',
          JSON.stringify({ ...user, ...data.user, profile: data.profile })
        );
      }

      checkMongoHealth();
      return {
        success: true,
        message: t('profileSavedGeneric'),
      };
    } catch (err: any) {
      return {
        success: false,
        message: `${t('serverReachError')}: ${err.message}`,
      };
    }
  };

  const value = useMemo<AppContextValue>(
    () => ({
      theme,
      toggleTheme: () => setTheme((p) => (p === 'light' ? 'dark' : 'light')),
      lang,
      setLang,
      t,
      tCategory,
      tState,
      localizeScheme,
      dynamicSchemes: dynamicBundle?.schemes,
      dynamicUi: dynamicBundle?.ui,
      bookmarks,
      toggleBookmark: (id) =>
        setBookmarks((p) => (p.includes(id) ? p.filter((b) => b !== id) : [id, ...p])),
      isBookmarked: (id) => bookmarks.includes(id),
      applied,
      toggleApplied: (id) =>
        setApplied((p) => (p.includes(id) ? p.filter((a) => a !== id) : [id, ...p])),
      isApplied: (id) => applied.includes(id),
      recentlyViewed,
      pushRecent: (id) =>
        setRecentlyViewed((p) => [id, ...p.filter((r) => r !== id)].slice(0, 8)),
      notifications,
      markAllRead,
      compareIds,
      setCompareIds,
      user,
      token,
      userProfile,
      setUserProfile,
      mongoStatus,
      login,
      register,
      logout,
      saveProfileToMongo,
      authModalOpen,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      checkMongoHealth,
    }),
    [
      theme,
      lang,
      loadedLocales,
      bookmarks,
      applied,
      recentlyViewed,
      notifications,
      compareIds,
      user,
      token,
      userProfile,
      mongoStatus,
      authModalOpen,
      authModalMode,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
