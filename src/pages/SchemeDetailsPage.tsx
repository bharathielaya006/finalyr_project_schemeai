import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Share2,
  Download,
  FileText,
  CheckCircle2,
  Calendar,
  ExternalLink,
  ChevronDown,
  Sparkles,
  Clock,
  Building2,
  GitCompare,
} from 'lucide-react';
import { getSchemeById, daysUntil, schemes } from '@/data/schemes';
import { useApp } from '@/store/AppContext';

export default function SchemeDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const rawScheme = id ? getSchemeById(id) : undefined;
  const {
    t,
    tCategory,
    localizeScheme,
    isBookmarked,
    toggleBookmark,
    isApplied,
    toggleApplied,
    pushRecent,
    compareIds,
    setCompareIds,
    lang,
  } = useApp();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  if (!rawScheme) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <h1 className="text-2xl font-bold mb-3">{t('schemeNotFound')}</h1>
        <Link to="/" className="btn-primary inline-flex">
          {t('backToHome')}
        </Link>
      </div>
    );
  }

  const scheme = localizeScheme(rawScheme);
  pushRecent(rawScheme.id);

  const bookmarked = isBookmarked(rawScheme.id);
  const applied = isApplied(rawScheme.id);
  const days = daysUntil(rawScheme.deadlineISO);

  const handleDownload = () => {
    const content = `${scheme.name}\n${'='.repeat(scheme.name.length)}\n\n${t('overview')}:\n${scheme.overview}\n\n${t('benefits')}:\n${scheme.benefits.map((b) => '- ' + b).join('\n')}\n\n${t('eligibility')}:\n${scheme.eligibility.map((e) => '- ' + e).join('\n')}\n\n${t('documentsRequired')}:\n${scheme.documents.map((d) => '- ' + d).join('\n')}\n\n${t('applicationSteps')}:\n${scheme.applicationSteps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\n${t('officialWebsite')}: ${scheme.website}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${rawScheme.id}-details-${lang}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: scheme.name,
        text: scheme.shortDescription,
        url: window.location.href,
      });
    }
  };

  const inCompare = compareIds.includes(rawScheme.id);
  const toggleCompare = () => {
    if (inCompare) setCompareIds(compareIds.filter((c) => c !== rawScheme.id));
    else if (compareIds.length < 2) setCompareIds([...compareIds, rawScheme.id]);
  };

  const sections = [
    {
      key: 'overview',
      icon: FileText,
      title: t('overview'),
      content: (
        <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-base">
          {scheme.overview}
        </p>
      ),
    },
    {
      key: 'eligibility',
      icon: CheckCircle2,
      title: t('eligibility'),
      content: (
        <ul className="space-y-2.5">
          {scheme.eligibility.map((e, i) => (
            <li key={i} className="flex items-start gap-2.5 text-slate-700 dark:text-slate-300 text-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald2-500 flex-shrink-0 mt-0.5" />
              <span>{e}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      key: 'benefits',
      icon: Sparkles,
      title: t('benefits'),
      content: (
        <ul className="grid sm:grid-cols-2 gap-2.5">
          {scheme.benefits.map((b, i) => (
            <li
              key={i}
              className="flex items-start gap-2.5 p-3 rounded-xl bg-royal-50/60 dark:bg-royal-900/20 text-slate-700 dark:text-slate-300 text-sm leading-snug"
            >
              <Sparkles className="w-4 h-4 text-royal-500 flex-shrink-0 mt-0.5" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      key: 'documents',
      icon: FileText,
      title: t('documentsRequired'),
      content: (
        <div className="grid sm:grid-cols-2 gap-2.5">
          {scheme.documents.map((d, i) => (
            <div
              key={i}
              className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-300"
            >
              <FileText className="w-4 h-4 text-royal-500 flex-shrink-0" />
              <span>{d}</span>
            </div>
          ))}
        </div>
      ),
    },
    {
      key: 'steps',
      icon: CheckCircle2,
      title: t('applicationSteps'),
      content: (
        <ol className="relative border-l-2 border-royal-200 dark:border-royal-800 ml-2 space-y-5">
          {scheme.applicationSteps.map((s, i) => (
            <li key={i} className="ml-5 relative">
              <span className="absolute -left-[27px] w-5 h-5 rounded-full bg-royal-600 text-white text-xs flex items-center justify-center font-semibold">
                {i + 1}
              </span>
              <p className="text-slate-700 dark:text-slate-300 text-sm pt-0.5">{s}</p>
            </li>
          ))}
        </ol>
      ),
    },
    {
      key: 'dates',
      icon: Calendar,
      title: t('importantDates'),
      content: (
        <div className="grid sm:grid-cols-2 gap-3">
          {scheme.importantDates.map((d, i) => (
            <div key={i} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <p className="text-sm text-slate-600 dark:text-slate-400">{d.label}</p>
              <p className="font-semibold mt-1">
                {new Date(d.date).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </div>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
      <button onClick={() => navigate(-1)} className="btn-ghost mb-4 -ml-2">
        <ArrowLeft className="w-4 h-4" />
        {t('back')}
      </button>

      {/* Header card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6 sm:p-8 mb-6 relative overflow-hidden"
      >
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-royal-400/10 rounded-full blur-3xl" />
        <div className="relative">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
            <div>
              <span className="inline-block text-xs font-medium px-3 py-1 rounded-full bg-royal-50 text-royal-700 dark:bg-royal-900/40 dark:text-royal-300 mb-3">
                {tCategory(rawScheme.category)}
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold mb-2">{scheme.name}</h1>
              <p className="text-slate-600 dark:text-slate-400 flex items-center gap-1.5 text-sm">
                <Building2 className="w-4 h-4" />
                {scheme.ministry}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div
                className={`px-4 py-2 rounded-2xl text-center ${
                  days > 0 ? 'bg-amber-50 dark:bg-amber-900/30' : 'bg-rose-50 dark:bg-rose-900/30'
                }`}
              >
                <p className="text-xs text-slate-500">{t('deadline')}</p>
                <p
                  className={`font-bold text-lg ${
                    days > 0
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {days > 0 ? `${days} ${t('daysLeft')}` : t('closed')}
                </p>
              </div>
            </div>
          </div>

          <p className="text-slate-700 dark:text-slate-300 mb-5 text-base leading-relaxed">
            {scheme.shortDescription}
          </p>

          <div className="flex flex-wrap gap-2.5">
            <a
              href={rawScheme.applyUrl || scheme.website}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary gradient-btn text-sm flex items-center gap-2 shadow-soft hover:opacity-95"
            >
              <span>
                {lang === 'ta'
                  ? 'அரசு தளத்தில் விண்ணப்பிக்கவும்'
                  : lang === 'hi'
                  ? 'सरकारी पोर्टल पर आवेदन करें'
                  : 'Apply on Official Portal'}
              </span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <button
              onClick={() => toggleApplied(rawScheme.id)}
              className={`btn-secondary text-sm ${applied ? '!text-emerald2-700 !border-emerald2-400 dark:!text-emerald2-300' : ''}`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {applied
                ? t('applied')
                : lang === 'ta'
                ? 'விண்ணப்பித்ததாக குறிக்கவும்'
                : lang === 'hi'
                ? 'आवेदन के रूप में चिह्नित करें'
                : 'Mark as Applied'}
            </button>
            <button onClick={() => toggleBookmark(rawScheme.id)} className="btn-secondary text-sm">
              {bookmarked ? (
                <BookmarkCheck className="w-4 h-4 text-royal-600" />
              ) : (
                <Bookmark className="w-4 h-4" />
              )}
              {bookmarked
                ? lang === 'ta'
                  ? 'சேமிக்கப்பட்டது'
                  : lang === 'hi'
                  ? 'सहेजा गया'
                  : 'Saved'
                : t('bookmark')}
            </button>
            <button onClick={handleShare} className="btn-secondary text-sm">
              <Share2 className="w-4 h-4" />
              {t('share')}
            </button>
            <button onClick={handleDownload} className="btn-secondary text-sm">
              <Download className="w-4 h-4" />
              {t('downloadPdf')}
            </button>
            <button
              onClick={toggleCompare}
              className={`btn-secondary text-sm ${
                inCompare ? '!border-royal-500 !text-royal-600 font-semibold' : ''
              }`}
            >
              <GitCompare className="w-4 h-4" />
              {inCompare ? t('alreadyInCompare') : t('compare')}
            </button>
          </div>

          {compareIds.length === 2 && (
            <Link
              to="/compare"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-royal-600 dark:text-royal-400 hover:underline"
            >
              <GitCompare className="w-4 h-4" />
              {lang === 'ta'
                ? 'ஒப்பீட்டைப் பார் →'
                : lang === 'hi'
                ? 'तुलना देखें →'
                : 'View comparison →'}
            </Link>
          )}
        </div>
      </motion.div>

      {/* AI Explanation banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card p-5 mb-6 border-royal-200/60 dark:border-royal-800/60 bg-gradient-to-br from-royal-50/50 to-emerald2-50/40 dark:from-royal-900/20 dark:to-emerald2-900/10"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl gradient-btn flex items-center justify-center flex-shrink-0 shadow-soft">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold mb-1 flex items-center gap-2">{t('aiExplanation')}</h3>
            <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
              {scheme.aiExplanation}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Sections grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {sections.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              className={`card p-6 ${s.key === 'overview' ? 'md:col-span-2' : ''}`}
            >
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 rounded-xl bg-royal-50 dark:bg-royal-900/40 flex items-center justify-center">
                  <Icon className="w-4.5 h-4.5 text-royal-600 dark:text-royal-400" />
                </div>
                <h2 className="font-semibold text-lg">{s.title}</h2>
              </div>
              {s.content}
            </motion.div>
          );
        })}

        {/* Official website & Application */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between gap-2.5 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald2-50 dark:bg-emerald2-900/40 flex items-center justify-center">
                <ExternalLink className="w-4.5 h-4.5 text-emerald2-600 dark:text-emerald2-400" />
              </div>
              <h2 className="font-semibold text-lg">{t('officialWebsite')}</h2>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              Gov Verified
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1.5 font-medium">
                {lang === 'ta'
                  ? 'திட்டத்தின் அதிகாரப்பூர்வ இணையதளம்:'
                  : lang === 'hi'
                  ? 'योजना की आधिकारिक वेबसाइट:'
                  : 'Official Portal Website:'}
              </p>
              <a
                href={scheme.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-royal-600 dark:text-royal-400 font-semibold hover:underline break-all text-sm"
              >
                <span>{scheme.website}</span>
                <ExternalLink className="w-4 h-4 flex-shrink-0" />
              </a>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-2.5">
                {lang === 'ta'
                  ? 'அங்கீகரிக்கப்பட்ட அரசு போர்ட்டல் மூலம் ஆன்லைனில் நேரடியாக விண்ணப்பிக்கவும்:'
                  : lang === 'hi'
                  ? 'अधिकृत सरकारी पोर्टल के माध्यम से सीधे ऑनलाइन आवेदन करें:'
                  : 'Apply directly through the authorized government portal:'}
              </p>
              <a
                href={rawScheme.applyUrl || scheme.website}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-xl gradient-btn text-white font-semibold text-sm shadow-soft hover:opacity-95 transition-all flex items-center justify-center gap-2 text-center"
              >
                <span>
                  {lang === 'ta'
                    ? 'அரசு தளத்தில் விண்ணப்பிக்கவும்'
                    : lang === 'hi'
                    ? 'सरकारी पोर्टल पर ऑनलाइन आवेदन करें'
                    : 'Apply on Official Government Portal'}
                </span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </motion.div>

        {/* FAQs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="card p-6 md:col-span-2"
        >
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-900/40 flex items-center justify-center">
              <span className="font-bold text-amber-600 dark:text-amber-400 text-sm">FAQ</span>
            </div>
            <h2 className="font-semibold text-lg">{t('faqs')}</h2>
          </div>
          <div className="space-y-2">
            {scheme.faqs.map((f, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                >
                  <span className="font-medium text-sm">{f.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      openFaq === i ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <motion.div
                  initial={false}
                  animate={{
                    height: openFaq === i ? 'auto' : 0,
                    opacity: openFaq === i ? 1 : 0,
                  }}
                  className="overflow-hidden"
                >
                  <p className="p-4 pt-0 text-sm text-slate-600 dark:text-slate-400">{f.a}</p>
                </motion.div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Deadline countdown banner */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-6 card p-5 flex items-center gap-4 bg-gradient-to-r from-amber-50 to-rose-50 dark:from-amber-900/20 dark:to-rose-900/20 border-amber-200/60 dark:border-amber-800/40"
      >
        <Clock className="w-8 h-8 text-amber-500 flex-shrink-0" />
        <div className="flex-1">
          <p className="font-semibold text-sm">{t('ufDeadlineCountdown')}</p>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {days > 0
              ? `${days} ${t('daysLeft')} - ${scheme.name}`
              : t('closed')}
          </p>
        </div>
        {days > 0 && (
          <a
            href={scheme.website}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary text-sm !py-2"
          >
            {t('apply')}
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </motion.div>

      {/* Related schemes */}
      <div className="mt-10">
        <h2 className="font-semibold text-xl mb-4">
          {lang === 'ta'
            ? 'தொடர்புடைய பிற திட்டங்கள்'
            : lang === 'hi'
            ? 'संबंधित अन्य योजनाएं'
            : 'Related Schemes'}
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {schemes
            .filter((s) => s.category === rawScheme.category && s.id !== rawScheme.id)
            .slice(0, 2)
            .map((s) => {
              const relLoc = localizeScheme(s);
              return (
                <Link
                  key={s.id}
                  to={`/scheme/${s.id}`}
                  className="card p-4 hover:shadow-soft-lg transition-all group"
                >
                  <p className="font-medium text-sm group-hover:text-royal-600 dark:group-hover:text-royal-300 transition-colors">
                    {relLoc.name}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {relLoc.shortDescription}
                  </p>
                </Link>
              );
            })}
        </div>
      </div>
    </div>
  );
}
