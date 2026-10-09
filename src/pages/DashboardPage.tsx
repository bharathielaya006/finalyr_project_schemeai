import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bookmark,
  CheckCircle2,
  Clock,
  Bell,
  Eye,
  Sparkles,
  Calendar,
  Award,
  Check,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { getSchemeById, daysUntil, schemes, recommendSchemes, UserProfile } from '@/data/schemes';
import SchemeCard from '@/components/SchemeCard';

export default function DashboardPage() {
  const {
    t,
    tCategory,
    localizeScheme,
    bookmarks,
    applied,
    recentlyViewed,
    notifications,
    markAllRead,
    lang,
    user,
    userProfile,
  } = useApp();

  const savedList = bookmarks.map((id) => getSchemeById(id)).filter(Boolean);
  const appliedList = applied.map((id) => getSchemeById(id)).filter(Boolean);
  const recentList = recentlyViewed.map((id) => getSchemeById(id)).filter(Boolean);

  const upcoming = [...schemes]
    .filter((s) => daysUntil(s.deadlineISO) > 0)
    .sort((a, b) => daysUntil(a.deadlineISO) - daysUntil(b.deadlineISO))
    .slice(0, 4);

  const profileKeys = ['state', 'district', 'age', 'gender', 'annualIncomeLakh', 'category', 'occupation', 'education'] as const;
  const filledCount = profileKeys.filter(
    (k) => userProfile && userProfile[k] !== undefined && userProfile[k] !== '' && userProfile[k] !== null
  ).length;
  const profileCompletion = user
    ? Math.max(15, Math.round((filledCount / profileKeys.length) * 100))
    : 40;

  const activeProfile: UserProfile =
    userProfile && Object.keys(userProfile).length > 0
      ? userProfile
      : {
          age: 22,
          occupation: 'Student',
          education: 'Undergraduate',
          category: 'OBC',
          annualIncomeLakh: 2.5,
        };

  const recommended = recommendSchemes(activeProfile).slice(0, 3);

  const unread = notifications.filter((n) => !n.read).length;

  const checklist = [
    t('check1'),
    t('check2'),
    t('check3'),
    t('check4'),
    t('check5'),
  ];
  const completedChecks = 3;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold mb-1">{t('dashboardTitle')}</h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm">{t('dashboardSub')}</p>
      </motion.div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: t('savedSchemes'), value: savedList.length, icon: Bookmark, color: 'bg-royal-500' },
          { label: t('appliedSchemes'), value: appliedList.length, icon: CheckCircle2, color: 'bg-emerald2-500' },
          { label: t('upcomingDeadlines'), value: upcoming.length, icon: Clock, color: 'bg-amber-500' },
          { label: t('notifications'), value: unread, icon: Bell, color: 'bg-rose-500' },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="card p-5"
            >
              <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center mb-3 shadow-soft`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
            </motion.div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile completion */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold flex items-center gap-2">
                <Award className="w-5 h-5 text-royal-600" />
                {t('profileCompletion')}
              </h2>
              <Link
                to="/profile"
                className="text-xs text-royal-600 dark:text-royal-400 font-medium hover:underline"
              >
                {t('completeProfile')}
              </Link>
            </div>
            <div className="flex items-center gap-6">
              <div className="relative w-20 h-20 flex-shrink-0">
                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                  <circle
                    cx="40"
                    cy="40"
                    r="34"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    className="text-slate-200 dark:text-slate-800"
                  />
                  <motion.circle
                    cx="40"
                    cy="40"
                    r="34"
                    fill="none"
                    stroke="url(#grad)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 34}
                    initial={{ strokeDashoffset: 2 * Math.PI * 34 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 34 * (1 - profileCompletion / 100) }}
                    transition={{ duration: 1, delay: 0.3 }}
                  />
                  <defs>
                    <linearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#2563eb" />
                      <stop offset="100%" stopColor="#10b981" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-bold text-lg">{profileCompletion}%</span>
                </div>
              </div>
              <div className="flex-1">
                <div className="space-y-1.5">
                  {checklist.map((c, i) => (
                    <div key={c} className="flex items-center gap-2 text-sm">
                      {i < completedChecks ? (
                        <Check className="w-4 h-4 text-emerald2-500 flex-shrink-0" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border-2 border-slate-300 dark:border-slate-600 flex-shrink-0" />
                      )}
                      <span
                        className={
                          i < completedChecks
                            ? 'text-slate-500 line-through'
                            : 'text-slate-700 dark:text-slate-300'
                        }
                      >
                        {c}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Recommended for you */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-lg flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-royal-600" />
                {t('recommendedForYou')}
              </h2>
              <Link
                to="/recommend"
                className="text-xs text-royal-600 dark:text-royal-400 font-medium hover:underline"
              >
                {lang === 'ta' ? 'அனைத்தையும் பார் →' : lang === 'hi' ? 'सभी देखें →' : 'View all →'}
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommended.map((m, i) => (
                <SchemeCard
                  key={m.scheme.id}
                  scheme={m.scheme}
                  eligibilityScore={m.eligibilityScore}
                  index={i}
                />
              ))}
            </div>
          </div>

          {/* Saved schemes */}
          <div>
            <h2 className="font-semibold text-lg flex items-center gap-2 mb-4">
              <Bookmark className="w-5 h-5 text-royal-600" />
              {t('savedSchemes')}
            </h2>
            {savedList.length === 0 ? (
              <div className="card p-8 text-center">
                <Bookmark className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">{t('noSaved')}</p>
                <Link to="/" className="btn-secondary mt-4 text-sm inline-flex">
                  {t('browseSchemes')}
                </Link>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {savedList.slice(0, 4).map((s, i) => s && <SchemeCard key={s.id} scheme={s} index={i} />)}
              </div>
            )}
          </div>

          {/* Applied schemes */}
          <div>
            <h2 className="font-semibold text-lg flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-5 h-5 text-emerald2-600" />
              {t('appliedSchemes')}
            </h2>
            {appliedList.length === 0 ? (
              <div className="card p-8 text-center">
                <CheckCircle2 className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">{t('noApplied')}</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {appliedList.slice(0, 4).map((s, i) => s && <SchemeCard key={s.id} scheme={s} index={i} />)}
              </div>
            )}
          </div>

          {/* Recently viewed */}
          <div>
            <h2 className="font-semibold text-lg flex items-center gap-2 mb-4">
              <Eye className="w-5 h-5 text-royal-600" />
              {t('recentlyViewed')}
            </h2>
            {recentList.length === 0 ? (
              <div className="card p-6 text-center text-sm text-slate-500">{t('noRecent')}</div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {recentList.slice(0, 4).map((s) => {
                  if (!s) return null;
                  const loc = localizeScheme(s);
                  return (
                    <Link
                      key={s.id}
                      to={`/scheme/${s.id}`}
                      className="card p-3 hover:shadow-soft transition-all group"
                    >
                      <p className="text-sm font-medium line-clamp-2 group-hover:text-royal-600 transition-colors">
                        {loc.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">{tCategory(s.category)}</p>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Notifications */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold flex items-center gap-2">
                <Bell className="w-4.5 h-4.5 text-royal-600" />
                {t('notifications')}
              </h2>
              <button
                onClick={markAllRead}
                className="text-xs text-royal-600 dark:text-royal-400 font-medium hover:underline"
              >
                {t('markAllRead')}
              </button>
            </div>
            <div className="space-y-2.5">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-3 rounded-xl transition-colors ${
                    n.read
                      ? 'bg-slate-50 dark:bg-slate-800/40'
                      : 'bg-royal-50/70 dark:bg-royal-900/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="text-sm font-medium leading-snug">{n.title}</p>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-royal-500 flex-shrink-0 mt-1.5" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{n.body}</p>
                  <p className="text-[10px] text-slate-400 mt-1.5">{n.time}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Calendar / deadlines */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="card p-5"
          >
            <h2 className="font-semibold flex items-center gap-2 mb-4">
              <Calendar className="w-4.5 h-4.5 text-royal-600" />
              {t('upcomingDeadlines')}
            </h2>
            <div className="space-y-2">
              {upcoming.map((s) => {
                const loc = localizeScheme(s);
                const days = daysUntil(s.deadlineISO);
                return (
                  <Link
                    key={s.id}
                    to={`/scheme/${s.id}`}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{loc.name}</p>
                      <p className="text-xs text-slate-500 truncate">{tCategory(s.category)}</p>
                    </div>
                    <span
                      className={`text-xs font-bold flex-shrink-0 ${
                        days < 30 ? 'text-rose-500' : 'text-amber-500'
                      }`}
                    >
                      {days} {t('daysLeft')}
                    </span>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
