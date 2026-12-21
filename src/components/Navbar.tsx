import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useRef } from 'react';
import {
  Sparkles,
  Home,
  MessageSquare,
  LayoutGrid,
  ListFilter,
  LayoutDashboard,
  Moon,
  Sun,
  Menu,
  X,
  Globe,
  User,
  LogOut,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { Lang, langNames, langEnglishNames } from '@/data/i18n';

const navItems = [
  { to: '/', label: 'home', icon: Home },
  { to: '/chat', label: 'chat', icon: MessageSquare },
  { to: '/browse', label: 'browseAllSchemes', icon: LayoutGrid },
  { to: '/recommend', label: 'personalisedRecommendation', icon: ListFilter },
  { to: '/dashboard', label: 'dashboard', icon: LayoutDashboard },
];

export default function Navbar() {
  const { t, theme, toggleTheme, lang, setLang, user, logout, mongoStatus } = useApp();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langListRef = useRef<HTMLDivElement>(null);
  const profileActive = location.pathname === '/profile';

  const scrollLangList = (dir: 'up' | 'down') => {
    langListRef.current?.scrollBy({
      top: dir === 'up' ? -140 : 140,
      behavior: 'smooth',
    });
  };

  return (
    <header className="sticky top-0 z-50 glass border-b border-white/40 dark:border-white/5">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0" onClick={() => setMobileOpen(false)}>
          <div className="relative">
            <div className="w-9 h-9 rounded-2xl gradient-btn flex items-center justify-center shadow-soft-lg group-hover:scale-110 transition-transform">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="absolute -inset-1 rounded-2xl bg-royal-500/30 blur-md -z-10 animate-pulse-ring" />
          </div>
          <div className="leading-tight">
            <span className="font-semibold text-lg tracking-tight">
              {t('brandPart1')}<span className="gradient-text">{t('brandPart2')}</span>
            </span>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 -mt-0.5 hidden sm:block whitespace-nowrap">
              {t('logoSub')}
            </div>
          </div>
        </Link>

        <div className="hidden lg:flex items-center gap-0.5">
          {navItems.map((item) => {
            const active = location.pathname === item.to;
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative px-2.5 xl:px-3 py-2 rounded-xl text-xs xl:text-sm font-medium transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  active
                    ? 'text-royal-600 dark:text-royal-300'
                    : 'text-slate-600 dark:text-slate-300 hover:text-royal-600 dark:hover:text-royal-300 hover:bg-royal-50/60 dark:hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {t(item.label)}
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 -z-10 rounded-xl bg-royal-50 dark:bg-royal-900/30"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
              </Link>
            );
          })}
        </div>

        {/* Right Controls: Profile, Language Switcher, Theme Toggle, User Name */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {/* Profile Link */}
          <Link
            to="/profile"
            className={`hidden sm:flex relative px-2.5 xl:px-3 py-2 rounded-xl text-xs xl:text-sm font-medium transition-all items-center gap-1.5 whitespace-nowrap ${
              profileActive
                ? 'text-royal-600 dark:text-royal-300 bg-royal-50 dark:bg-royal-900/30'
                : 'text-slate-600 dark:text-slate-300 hover:text-royal-600 dark:hover:text-royal-300 hover:bg-royal-50/60 dark:hover:bg-slate-800/60'
            }`}
          >
            <User className="w-4 h-4 flex-shrink-0" />
            <span>{t('profile')}</span>
          </Link>

          {/* Language Switcher */}
          <div className="relative">
            <button
              onClick={() => setLangOpen((p) => !p)}
              className="btn-ghost !px-2.5 !py-2 text-xs xl:text-sm flex items-center gap-1.5 border border-slate-200/80 dark:border-slate-800 whitespace-nowrap"
              aria-label={t('languageSelector')}
            >
              <Globe className="w-4 h-4 text-royal-600 dark:text-royal-400 flex-shrink-0" />
              <span className="font-medium">{langNames[lang]}</span>
            </button>
            <AnimatePresence>
              {langOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setLangOpen(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-56 card p-1.5 z-50 shadow-soft-lg flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => scrollLangList('up')}
                      className="w-full py-1 flex items-center justify-center text-slate-400 hover:text-royal-600 dark:hover:text-royal-400 border-b border-slate-100 dark:border-slate-800"
                      aria-label={t('scrollUp')}
                      title={t('scrollUp')}
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <div
                      ref={langListRef}
                      className="max-h-72 overflow-y-auto scrollbar-visible pr-1 my-1 space-y-0.5"
                    >
                      {(Object.keys(langNames) as Lang[]).map((l) => (
                        <button
                          key={l}
                          onClick={() => {
                            setLang(l);
                            setLangOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center justify-between gap-2 transition-colors ${
                            lang === l
                              ? 'bg-royal-50 dark:bg-royal-900/40 text-royal-700 dark:text-royal-300 font-semibold'
                              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span className="truncate">{langNames[l]}</span>
                          <span className="flex items-center gap-1.5 flex-shrink-0">
                            <span className="text-[10px] text-slate-400">{langEnglishNames[l]}</span>
                            {lang === l && <span className="w-2 h-2 rounded-full bg-royal-600" />}
                          </span>
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => scrollLangList('down')}
                      className="w-full py-1 flex items-center justify-center text-slate-400 hover:text-royal-600 dark:hover:text-royal-400 border-t border-slate-100 dark:border-slate-800"
                      aria-label={t('scrollDown')}
                      title={t('scrollDown')}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* Theme Toggle */}
          <button onClick={toggleTheme} className="btn-ghost !p-2.5" aria-label={t('toggleTheme')}>
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          {/* User Name & Logout */}
          {user && (
            <div className="flex items-center gap-1">
              <Link
                to="/profile"
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-royal-300 dark:hover:border-royal-700 bg-white/50 dark:bg-slate-800/50 transition-all text-xs font-semibold"
                title={`${t('loggedInAs')} ${user.email}`}
              >
                <div className="relative">
                  <div className="w-6 h-6 rounded-full gradient-btn text-white flex items-center justify-center text-[11px] font-bold">
                    {(user.name || user.email || 'U')[0].toUpperCase()}
                  </div>
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-white dark:border-slate-900 ${
                      mongoStatus.connected ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                </div>
                <span className="hidden sm:inline max-w-[100px] truncate text-slate-700 dark:text-slate-300">
                  {user.name || user.email.split('@')[0]}
                </span>
              </Link>
              <button
                onClick={logout}
                className="btn-ghost !p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                title={t('signOut')}
                aria-label={t('signOut')}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}

          <button
            className="lg:hidden btn-ghost !p-2.5"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label={t('menuLabel')}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden border-t border-slate-200/60 dark:border-slate-800 glass-strong"
          >
            <div className="px-4 py-3 flex flex-col gap-1">
              {[...navItems, { to: '/profile', label: 'profile', icon: User }].map((item) => {
                const active = location.pathname === item.to;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 ${
                      active
                        ? 'bg-royal-50 dark:bg-royal-900/40 text-royal-700 dark:text-royal-300'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {t(item.label)}
                  </Link>
                );
              })}
              {user && (
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="mt-2 w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  {t('signOut')} ({user.email})
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
