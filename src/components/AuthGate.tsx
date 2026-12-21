import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Brain,
  FileCheck2,
  Globe2,
  Globe,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { Lang, langNames, langEnglishNames } from '@/data/i18n';

export default function AuthGate() {
  const { t, lang, setLang, login, register, mongoStatus } = useApp();
  const [langOpen, setLangOpen] = useState(false);
  const langListRef = useRef<HTMLDivElement>(null);

  const scrollLangList = (dir: 'up' | 'down') => {
    langListRef.current?.scrollBy({
      top: dir === 'up' ? -140 : 140,
      behavior: 'smooth',
    });
  };

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email || !password) {
      setErrorMsg(t('errEmailPasswordRequired'));
      return;
    }

    if (password.length < 6) {
      setErrorMsg(t('errPasswordMin6'));
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        const res = await register(email, password, name);
        if (res.success) {
          setSuccessMsg(res.message);
        } else {
          setErrorMsg(res.message);
        }
      } else {
        const res = await login(email, password);
        if (res.success) {
          setSuccessMsg(res.message);
        } else {
          setErrorMsg(res.message);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || t('errAuthFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = () => {
    setEmail('testcitizen@example.com');
    setPassword('password123');
    setMode('login');
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 text-white flex flex-col justify-between relative overflow-x-hidden select-none">
      {/* Background Decorative Gradients & Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-royal-600/20 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-600/20 blur-[130px] pointer-events-none" />
      <div className="absolute top-[40%] right-[25%] w-[350px] h-[350px] rounded-full bg-purple-600/15 blur-[120px] pointer-events-none" />

      {/* Top Bar */}
      <header className="relative z-10 max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-2xl gradient-btn flex items-center justify-center shadow-soft-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="absolute -inset-1 rounded-2xl bg-royal-500/30 blur-md -z-10 animate-pulse-ring" />
          </div>
          <div>
            <div className="font-bold text-xl tracking-tight text-white flex items-center gap-1.5">
              <span>{t('brandPart1')}</span>
              <span className="gradient-text">{t('brandPart2')}</span>
            </div>
            <p className="text-[11px] text-slate-400">{t('portalSubtitle')}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Language Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangOpen((p) => !p)}
              className="px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 transition-colors"
              aria-label={t('languageSelector')}
            >
              <Globe className="w-3.5 h-3.5 text-royal-400" />
              <span>{langNames[lang]}</span>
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
                    className="absolute right-0 mt-2 w-56 bg-slate-900 border border-white/10 rounded-2xl p-1.5 z-50 shadow-2xl flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => scrollLangList('up')}
                      className="w-full py-1 flex items-center justify-center text-slate-400 hover:text-royal-300 border-b border-white/10"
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
                          type="button"
                          onClick={() => {
                            setLang(l);
                            setLangOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center justify-between gap-2 transition-colors ${
                            lang === l
                              ? 'bg-royal-600/30 text-royal-300 font-semibold'
                              : 'hover:bg-white/5 text-slate-300'
                          }`}
                        >
                          <span className="truncate">{langNames[l]}</span>
                          <span className="flex items-center gap-1.5 flex-shrink-0">
                            <span className="text-[10px] text-slate-400">{langEnglishNames[l]}</span>
                            {lang === l && <span className="w-2 h-2 rounded-full bg-royal-400" />}
                          </span>
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => scrollLangList('down')}
                      className="w-full py-1 flex items-center justify-center text-slate-400 hover:text-royal-300 border-t border-white/10"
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

          {/* System Status Pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-950/60 text-emerald-300 border border-emerald-800/60 shadow-soft">
            <span className="flex items-center gap-1.5 text-[11px]">
              <span
                className={`w-2 h-2 rounded-full ${
                  mongoStatus.connected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              {mongoStatus.connected
                ? t('systemLiveSecure')
                : t('connecting')}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area: Split Grid */}
      <main className="relative z-10 max-w-6xl mx-auto w-full px-6 py-10 my-auto grid lg:grid-cols-12 gap-10 items-center">
        {/* Left Column: Portal Overview & Highlights */}
        <div className="lg:col-span-7 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-royal-500/10 border border-royal-500/30 text-royal-300 mb-4">
              <ShieldCheck className="w-4 h-4 text-royal-400" />
              <span>{t('mandatoryCitizenLogin')}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              {t('authHeroTitle1')} <br />
              <span className="gradient-text">{t('authHeroTitleHighlight')}</span>
            </h1>

            <p className="mt-4 text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
              {t('authHeroSub')}
            </p>
          </motion.div>

          {/* Feature Bullets */}
          <div className="grid sm:grid-cols-2 gap-4 pt-2">
            <motion.div
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-sm"
            >
              <div className="w-8 h-8 rounded-xl bg-royal-500/20 text-royal-400 flex items-center justify-center mb-2.5">
                <Brain className="w-4 h-4" />
              </div>
              <h3 className="font-semibold text-sm text-white">{t('authFeat1Title')}</h3>
              <p className="text-xs text-slate-400 mt-1">
                {t('authFeat1Desc')}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-sm"
            >
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-2.5">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h3 className="font-semibold text-sm text-white">{t('authFeat2Title')}</h3>
              <p className="text-xs text-slate-400 mt-1">
                {t('authFeat2Desc')}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-sm"
            >
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mb-2.5">
                <Globe2 className="w-4 h-4" />
              </div>
              <h3 className="font-semibold text-sm text-white">{t('authFeat3Title')}</h3>
              <p className="text-xs text-slate-400 mt-1">
                {t('authFeat3Desc')}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-sm"
            >
              <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center mb-2.5">
                <FileCheck2 className="w-4 h-4" />
              </div>
              <h3 className="font-semibold text-sm text-white">{t('authFeat4Title')}</h3>
              <p className="text-xs text-slate-400 mt-1">
                {t('authFeat4Desc')}
              </p>
            </motion.div>
          </div>
        </div>

        {/* Right Column: Authentication Card */}
        <div className="lg:col-span-5">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="w-full bg-slate-900/90 rounded-3xl p-7 border border-white/10 shadow-2xl backdrop-blur-md relative"
          >
            {/* Mode Switch Tabs */}
            <div className="flex border-b border-white/10 pb-3 mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`pb-2 text-sm font-semibold transition-colors relative flex-1 text-center ${
                  mode === 'login' ? 'text-royal-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t('signIn')}
                {mode === 'login' && (
                  <motion.div
                    layoutId="authGateTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-royal-500 rounded-full"
                  />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`pb-2 text-sm font-semibold transition-colors relative flex-1 text-center ${
                  mode === 'register' ? 'text-royal-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t('createAccount')}
                {mode === 'register' && (
                  <motion.div
                    layoutId="authGateTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-royal-500 rounded-full"
                  />
                )}
              </button>
            </div>

            <div className="mb-5">
              <h2 className="text-xl font-bold text-white">
                {mode === 'login' ? t('citizenSignIn') : t('createNewCitizenAccount')}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {mode === 'login'
                  ? t('signInSub')
                  : t('createAccountSub')}
              </p>
            </div>

            {/* Error Message */}
            <AnimatePresence>
              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-rose-400" />
                  <span>{errorMsg}</span>
                </motion.div>
              )}

              {successMsg && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="mb-4 p-3 rounded-xl bg-emerald-950/60 border border-emerald-800/80 text-emerald-300 text-xs flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0 text-emerald-400" />
                  <span>{successMsg}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {t('fullNameOptional')}
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t('namePlaceholder')}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/10 bg-white/5 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-royal-500/40 focus:border-royal-500 transition-all"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {t('emailAddress')} <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('emailPlaceholder')}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/10 bg-white/5 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-royal-500/40 focus:border-royal-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {t('passwordLabel')} <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('min6Chars')}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-white/10 bg-white/5 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-royal-500/40 focus:border-royal-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3 text-slate-500 hover:text-slate-300"
                    aria-label={t('togglePasswordVisibility')}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl gradient-btn text-white font-semibold text-sm shadow-soft hover:opacity-95 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>
                      {mode === 'login' ? t('signInAndEnter') : t('createAccountAndEnter')}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Helper */}
            <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
              <span>{t('needTestCreds')}</span>
              <button
                type="button"
                onClick={handleQuickDemo}
                className="text-royal-400 hover:text-royal-300 font-semibold underline underline-offset-2"
              >
                {t('useDemoLogin')}
              </button>
            </div>

            {/* Security note */}
            <div className="mt-3 p-2.5 rounded-xl bg-white/[0.02] border border-white/5 text-[11px] text-slate-400 text-center leading-relaxed">
              {t('securityNoteAuth')}
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 max-w-7xl mx-auto w-full px-6 py-4 text-center text-xs text-slate-500 border-t border-white/5">
        {t('authFooter')}
      </footer>
    </div>
  );
}
