import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bookmark,
  BookmarkCheck,
  Share2,
  Clock,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { Scheme, daysUntil } from '@/data/schemes';
import { useApp } from '@/store/AppContext';

interface Props {
  scheme: Scheme;
  eligibilityScore?: number;
  index?: number;
}

const categoryColors: Record<string, string> = {
  Scholarship: 'bg-royal-50 text-royal-700 dark:bg-royal-900/40 dark:text-royal-300',
  Farmer: 'bg-emerald2-50 text-emerald2-700 dark:bg-emerald2-900/40 dark:text-emerald2-300',
  'Women Welfare': 'bg-pink-50 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300',
  Startup: 'bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  'Education Loan': 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300',
  'Senior Citizen': 'bg-teal-50 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300',
  Health: 'bg-rose-50 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
  Housing: 'bg-orange-50 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
};

export default function SchemeCard({ scheme, eligibilityScore, index = 0 }: Props) {
  const { t, tCategory, localizeScheme, isBookmarked, toggleBookmark, isApplied, toggleApplied, pushRecent } = useApp();
  const localized = localizeScheme(scheme);
  const days = daysUntil(scheme.deadlineISO);
  const bookmarked = isBookmarked(scheme.id);
  const applied = isApplied(scheme.id);

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (navigator.share) {
      navigator.share({ title: localized.name, text: localized.shortDescription, url: window.location.href });
    }
  };

  const scoreColor =
    eligibilityScore == null
      ? ''
      : eligibilityScore >= 75
      ? 'text-emerald2-600 dark:text-emerald2-400'
      : eligibilityScore >= 50
      ? 'text-royal-600 dark:text-royal-400'
      : 'text-amber-600 dark:text-amber-400';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.06, 0.4) }}
      whileHover={{ y: -4 }}
      className="card p-5 hover:shadow-soft-lg group"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${categoryColors[scheme.category] || 'bg-slate-100 text-slate-700'}`}>
          {tCategory(scheme.category)}
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => toggleBookmark(scheme.id)}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label={t('bookmark')}
            title={t('bookmark')}
          >
            {bookmarked ? (
              <BookmarkCheck className="w-4 h-4 text-royal-600" />
            ) : (
              <Bookmark className="w-4 h-4 text-slate-400" />
            )}
          </button>
          <button
            onClick={handleShare}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label={t('share')}
            title={t('share')}
          >
            <Share2 className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </div>

      <Link to={`/scheme/${scheme.id}`} onClick={() => pushRecent(scheme.id)} className="block">
        <h3 className="font-semibold text-base leading-snug mb-1.5 group-hover:text-royal-600 dark:group-hover:text-royal-300 transition-colors">
          {localized.name}
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mb-4">{localized.shortDescription}</p>
      </Link>

      {eligibilityScore != null && (
        <div className="mb-3">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-500">{t('eligibilityScore')}</span>
            <span className={`font-bold ${scoreColor}`}>{eligibilityScore}%</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: `${eligibilityScore}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className={`h-full rounded-full ${
                eligibilityScore >= 75 ? 'bg-emerald2-500' : eligibilityScore >= 50 ? 'bg-royal-500' : 'bg-amber-500'
              }`}
            />
          </div>
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <Clock className="w-3.5 h-3.5" />
          {days > 0 ? (
            <>
              {days} {t('daysLeft')}
            </>
          ) : (
            <span className="text-rose-500 font-medium">{t('closed')}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => toggleApplied(scheme.id)}
            className={`text-xs font-medium px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1 ${
              applied
                ? 'bg-emerald2-50 text-emerald2-700 dark:bg-emerald2-900/40 dark:text-emerald2-300'
                : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {applied ? t('applied') : t('apply')}
          </button>
          <Link
            to={`/scheme/${scheme.id}`}
            onClick={() => pushRecent(scheme.id)}
            className="text-xs font-medium px-2.5 py-1.5 rounded-lg bg-royal-50 text-royal-700 dark:bg-royal-900/40 dark:text-royal-300 hover:bg-royal-100 dark:hover:bg-royal-900/60 transition-all flex items-center gap-1"
          >
            {t('viewDetails')}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
