import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  MessageSquare,
  Brain,
  LayoutDashboard,
  Search,
  ArrowRight,
  GraduationCap,
  Wheat,
  HeartPulse,
  Landmark,
  PiggyBank,
  Users,
  Mic,
  MicOff,
  FileText,
  Languages,
  ScanLine,
  Bell,
  CalendarClock,
  GitCompare,
  Volume2,
  FileText as FileIcon,
  Lightbulb,
  Star,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { searchSchemes, schemes, daysUntil } from '@/data/schemes';
import { useSpeechToText } from '@/hooks/useSpeechToText';

const floatingIcons = [
  { Icon: GraduationCap, x: '8%', y: '18%', delay: 0 },
  { Icon: Wheat, x: '82%', y: '12%', delay: 0.4 },
  { Icon: HeartPulse, x: '15%', y: '72%', delay: 0.8 },
  { Icon: PiggyBank, x: '88%', y: '68%', delay: 1.2 },
  { Icon: Users, x: '50%', y: '8%', delay: 0.6 },
  { Icon: Landmark, x: '92%', y: '40%', delay: 1.6 },
];

export default function HomePage() {
  const { t, tCategory, localizeScheme, lang, dynamicSchemes, dynamicUi } = useApp();
  const [query, setQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const {
    listening: voiceListening,
    processing: voiceProcessing,
    error: voiceError,
    clearError: clearVoiceError,
    toggle: toggleVoice,
  } = useSpeechToText({
    lang,
    t,
    currentText: query,
    onTextChange: (val) => {
      setQuery(val);
      setShowResults(true);
    },
  });

  const results = query.trim() ? searchSchemes(query, lang, dynamicSchemes, dynamicUi).slice(0, 5) : [];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const trendingSchemes = [...schemes]
    .sort((a, b) => daysUntil(a.deadlineISO) - daysUntil(b.deadlineISO))
    .slice(0, 3);

  const popularTags = [
    t('popTag1'),
    t('popTag2'),
    t('popTag3'),
    t('popTag4'),
    t('popTag5'),
    t('popTag6'),
  ];

  const features = [
    {
      icon: MessageSquare,
      title: t('fChatTitle'),
      color: 'from-royal-500 to-royal-600',
      points: [t('fChatP1'), t('fChatP2'), t('fChatP3'), t('fChatP4')],
    },
    {
      icon: Brain,
      title: t('fRecTitle'),
      color: 'from-emerald2-500 to-emerald2-600',
      points: [t('fRecP1'), t('fRecP2'), t('fRecP3'), t('fRecP4')],
    },
    {
      icon: LayoutDashboard,
      title: t('fDashTitle'),
      color: 'from-amber-500 to-orange-500',
      points: [t('fDashP1'), t('fDashP2'), t('fDashP3'), t('fDashP4')],
    },
  ];

  const uniqueFeatures = [
    { icon: Brain, label: t('ufEligibilityScore') },
    { icon: FileText, label: t('ufDocChecklist') },
    { icon: CalendarClock, label: t('ufDeadlineCountdown') },
    { icon: GitCompare, label: t('ufAiCompare') },
    { icon: Volume2, label: t('ufVoiceAssistant') },
    { icon: Lightbulb, label: t('ufAiSummarizer') },
    { icon: Languages, label: t('ufRegionalLanguages') },
    { icon: ScanLine, label: t('ufDocScanner') },
    { icon: Bell, label: t('ufSmartNotifications') },
    { icon: Star, label: t('ufBookmark') },
    { icon: TrendingUp, label: t('ufRecentActivity') },
    { icon: Mic, label: t('ufVoiceInput') },
  ];

  const orbitingUsers = [
    { Icon: GraduationCap, angle: 0, label: t('orbitStudents'), color: 'bg-royal-500' },
    { Icon: Wheat, angle: 72, label: t('orbitFarmers'), color: 'bg-emerald2-500' },
    { Icon: Users, angle: 144, label: t('orbitWomen'), color: 'bg-pink-500' },
    { Icon: Landmark, angle: 216, label: t('orbitSeniors'), color: 'bg-teal-500' },
    { Icon: TrendingUp, angle: 288, label: t('orbitProfessionals'), color: 'bg-amber-500' },
  ];

  return (
    <div className="overflow-x-hidden">
      {/* Hero */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 pb-16">
        {/* Floating background icons */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden>
          {floatingIcons.map(({ Icon, x, y, delay }, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 0.14, scale: 1 }}
              transition={{ delay, duration: 0.8 }}
              className="absolute"
              style={{ left: x, top: y }}
            >
              <motion.div
                animate={{ y: [0, -14, 0], rotate: [0, 5, 0] }}
                transition={{ duration: 5 + i, repeat: Infinity, ease: 'easeInOut' }}
                className="text-royal-600 dark:text-royal-400"
              >
                <Icon className="w-10 h-10 sm:w-14 sm:h-14" strokeWidth={1.5} />
              </motion.div>
            </motion.div>
          ))}
        </div>

        {/* Gradient orbs */}
        <div className="absolute top-10 -left-20 w-72 h-72 bg-royal-400/20 dark:bg-royal-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-40 right-0 w-80 h-80 bg-emerald2-400/20 dark:bg-emerald2-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="grid lg:grid-cols-2 gap-12 items-center relative">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 glass px-3.5 py-1.5 rounded-full text-xs font-medium text-royal-700 dark:text-royal-300 mb-6"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {t('heroBadge')}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.15] tracking-tight mb-5"
            >
              {t('findHeading1')}{' '}
              <span className="gradient-text">{t('findHeadingHighlight')}</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="text-lg text-slate-600 dark:text-slate-400 mb-8 max-w-xl leading-relaxed"
            >
              {t('findSub')}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="flex flex-wrap gap-3"
            >
              <Link to="/recommend" className="btn-primary gradient-btn text-base">
                <Sparkles className="w-5 h-5" />
                {t('getStarted')}
              </Link>
              <Link to="/chat" className="btn-secondary text-base">
                <MessageSquare className="w-5 h-5" />
                {t('tryAIChat')}
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-8 flex items-center gap-6 text-sm text-slate-500"
            >
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {['🎓', '🌾', '👩', '🧓'].map((e, i) => (
                    <div
                      key={i}
                      className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border-2 border-white dark:border-slate-900 flex items-center justify-center text-sm shadow-soft"
                    >
                      {e}
                    </div>
                  ))}
                </div>
                <span>{t('usersCount')}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span>{t('ratingCount')}</span>
              </div>
            </motion.div>
          </div>

          {/* Right side illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            <div className="relative aspect-square max-w-md mx-auto">
              {/* Central AI orb */}
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="relative w-44 h-44 rounded-full gradient-btn flex items-center justify-center shadow-glow"
                >
                  <Brain className="w-20 h-20 text-white" strokeWidth={1.5} />
                  <span className="absolute inset-0 rounded-full border-2 border-white/30 animate-pulse-ring" />
                  <span
                    className="absolute -inset-3 rounded-full border border-royal-300/40 animate-pulse-ring"
                    style={{ animationDelay: '0.8s' }}
                  />
                </motion.div>
              </div>

              {/* Orbiting user cards */}
              {orbitingUsers.map(({ Icon, angle, label, color }, i) => {
                const rad = (angle * Math.PI) / 180;
                const r = 180;
                const x = Math.cos(rad) * r;
                const y = Math.sin(rad) * r;
                return (
                  <motion.div
                    key={i}
                    className="absolute top-1/2 left-1/2"
                    style={{ x, y }}
                    animate={{ y: [y, y - 8, y] }}
                    transition={{ duration: 4, repeat: Infinity, delay: i * 0.3 }}
                  >
                    <div className="-translate-x-1/2 -translate-y-1/2 glass-strong p-3 rounded-2xl shadow-soft flex flex-col items-center gap-1.5 w-28 text-center">
                      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 truncate w-full">
                        {label}
                      </span>
                    </div>
                  </motion.div>
                );
              })}

              {/* Dashed orbit ring */}
              <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 400 400">
                <circle
                  cx="200"
                  cy="200"
                  r="180"
                  fill="none"
                  stroke="rgba(37,99,235,0.2)"
                  strokeWidth="1.5"
                  strokeDasharray="6 8"
                />
              </svg>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Live Search */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 -mt-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          ref={searchRef}
          className="card p-2 shadow-soft-lg"
        >
          <div className="flex items-center gap-2 px-3">
            <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowResults(true);
              }}
              onFocus={() => setShowResults(true)}
              placeholder={t('searchPlaceholder')}
              className="flex-1 bg-transparent outline-none py-3 text-base placeholder:text-slate-400"
            />
            <button
              type="button"
              onClick={toggleVoice}
              disabled={voiceProcessing}
              className={`p-2.5 rounded-xl transition-colors ${
                voiceListening
                  ? 'text-rose-500 bg-rose-50 dark:bg-rose-900/30 animate-pulse'
                  : 'text-slate-400 hover:text-royal-600 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              title={voiceListening ? t('voiceStop') : t('ufVoiceInput')}
              aria-label={voiceListening ? t('voiceStop') : t('ufVoiceInput')}
            >
              {voiceListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
            <button className="btn-primary !p-3" aria-label={t('search')}>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
          {(voiceListening || voiceProcessing || voiceError) && (
            <div className="px-3 pb-2 text-xs">
              {voiceListening && (
                <span className="text-rose-500 font-medium flex items-center gap-1.5 animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  {t('listening')}
                </span>
              )}
              {voiceProcessing && (
                <span className="text-royal-600 dark:text-royal-400 font-medium">{t('voiceProcessing')}</span>
              )}
              {voiceError && (
                <div className="text-rose-600 dark:text-rose-400 flex items-center justify-between gap-2">
                  <span>{voiceError}</span>
                  <button type="button" onClick={clearVoiceError} className="font-bold">×</button>
                </div>
              )}
            </div>
          )}

          <AnimatePresence>
            {showResults && results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="p-2 pt-0 space-y-1">
                  {results.map((s) => {
                    const loc = localizeScheme(s);
                    return (
                      <Link
                        key={s.id}
                        to={`/scheme/${s.id}`}
                        className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-royal-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        <div className="w-9 h-9 rounded-xl bg-royal-50 dark:bg-royal-900/40 flex items-center justify-center flex-shrink-0">
                          <FileIcon className="w-4 h-4 text-royal-600 dark:text-royal-400" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{loc.name}</p>
                          <p className="text-xs text-slate-500 truncate">{tCategory(s.category)}</p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="text-sm text-slate-500 mr-1">{t('popularSearches')}:</span>
          {popularTags.map((tag) => (
            <button
              key={tag}
              onClick={() => {
                setQuery(tag);
                setShowResults(true);
              }}
              className="chip hover:bg-royal-50 dark:hover:bg-royal-900/40 transition-colors"
            >
              {tag}
            </button>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-24">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-4xl font-bold mb-3"
          >
            {t('features')}
          </motion.h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            {t('featuresSub')}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -6 }}
              className="card p-6 hover:shadow-soft-lg relative overflow-hidden group"
            >
              <div
                className={`absolute -right-8 -top-8 w-32 h-32 rounded-full bg-gradient-to-br ${f.color} opacity-10 group-hover:opacity-20 transition-opacity`}
              />
              <div
                className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 shadow-soft-lg`}
              >
                <f.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold mb-3">{f.title}</h3>
              <ul className="space-y-2">
                {f.points.map((p) => (
                  <li key={p} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <div className="w-1.5 h-1.5 rounded-full bg-royal-500 flex-shrink-0" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Unique feature grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-20">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold mb-2">{t('uniqueFeaturesHeading')}</h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm">{t('uniqueFeaturesSub')}</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {uniqueFeatures.map((f, i) => (
            <motion.div
              key={f.label}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: i * 0.04 }}
              whileHover={{ scale: 1.05 }}
              className="card p-4 flex flex-col items-center gap-2 text-center hover:border-royal-300 dark:hover:border-royal-700"
            >
              <div className="w-10 h-10 rounded-xl bg-royal-50 dark:bg-royal-900/40 flex items-center justify-center">
                <f.icon className="w-5 h-5 text-royal-600 dark:text-royal-400" />
              </div>
              <span className="text-xs font-medium leading-tight">{f.label}</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Trending / closing CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-20">
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 card p-8 relative overflow-hidden">
            <div className="absolute right-0 top-0 w-64 h-64 bg-emerald2-400/10 rounded-full blur-3xl" />
            <h2 className="text-2xl font-bold mb-2">{t('ctaHeading')}</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-5 max-w-md leading-relaxed">
              {t('ctaSub')}
            </p>
            <Link to="/recommend" className="btn-primary gradient-btn">
              <Sparkles className="w-5 h-5" />
              {t('getStarted')}
            </Link>
          </div>
          <div className="card p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <CalendarClock className="w-5 h-5 text-royal-600" />
              {t('closingSoon')}
            </h3>
            <div className="space-y-3">
              {trendingSchemes.map((s) => {
                const loc = localizeScheme(s);
                const days = daysUntil(s.deadlineISO);
                return (
                  <Link
                    key={s.id}
                    to={`/scheme/${s.id}`}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <span className="text-sm font-medium truncate">{loc.name}</span>
                    <span
                      className={`text-xs font-bold flex-shrink-0 ${
                        days < 30 ? 'text-rose-500' : 'text-amber-500'
                      }`}
                    >
                      {days > 0 ? `${days}${t('daysShort')}` : t('closed')}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
