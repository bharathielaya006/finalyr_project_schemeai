import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GitCompare, ArrowLeft, Check, X, Sparkles } from 'lucide-react';
import { getSchemeById, daysUntil } from '@/data/schemes';
import { useApp } from '@/store/AppContext';

export default function ComparePage() {
  const { compareIds, setCompareIds, t, tCategory, localizeScheme, lang } = useApp();
  const rawSchemes = compareIds.map((id) => getSchemeById(id)).filter(Boolean);

  if (rawSchemes.length < 2) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <GitCompare className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
        <h1 className="text-2xl font-bold mb-2">{t('compareEmptyTitle')}</h1>
        <p className="text-slate-600 dark:text-slate-400 mb-6 max-w-md mx-auto leading-relaxed">
          {t('compareEmptySub')}
        </p>
        <Link to="/" className="btn-primary inline-flex">
          <ArrowLeft className="w-4 h-4" />
          {t('browseSchemes')}
        </Link>
      </div>
    );
  }

  const schemes = rawSchemes.map((s) => s && localizeScheme(s));

  const rows: { label: string; render: (s: NonNullable<typeof schemes[0]>) => React.ReactNode }[] = [
    { label: t('colCategory'), render: (s) => tCategory(s.category) },
    { label: t('colMinistry'), render: (s) => s.ministry },
    { label: t('colOverview'), render: (s) => <span className="text-sm">{s.shortDescription}</span> },
    {
      label: t('colBenefits'),
      render: (s) => (
        <ul className="text-sm space-y-1">
          {s.benefits.map((b, i) => (
            <li key={i} className="flex gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald2-500 flex-shrink-0 mt-0.5" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      label: t('colDocuments'),
      render: (s) => (
        <span className="text-sm">
          {s.documents.length}{' '}
          {lang === 'ta'
            ? 'தேவையான ஆவணங்கள்'
            : lang === 'hi'
            ? 'आवश्यक दस्तावेज़'
            : 'documents required'}
        </span>
      ),
    },
    {
      label: t('colDeadline'),
      render: (s) => {
        const d = daysUntil(s.deadlineISO);
        return (
          <span className={d < 30 ? 'text-rose-500 font-medium' : ''}>
            {d > 0 ? `${d} ${t('daysLeft')}` : t('closed')}
          </span>
        );
      },
    },
    {
      label: t('colAIExplanation'),
      render: (s) => (
        <span className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {s.aiExplanation}
        </span>
      ),
    },
  ];

  const getAiSummary = () => {
    const s1 = schemes[0]!;
    const s2 = schemes[1]!;

    if (lang === 'ta') {
      return `${s1.name} திட்டம் உங்களுக்கு ${s1.benefits[0]} முன்னுரிமையாக இருந்தால் சிறந்தது. மறுபுறம், ${s2.name} திட்டம் ${s2.benefits[0]} வழங்குகிறது. உங்கள் தேவையின் அடிப்படையில் சிறந்ததைத் தேர்வு செய்யவும்.`;
    }
    if (lang === 'hi') {
      return `${s1.name} आपके लिए तब सबसे उपयुक्त है जब आपकी प्राथमिकता ${s1.benefits[0]} हो। वहीं ${s2.name} योजना ${s2.benefits[0]} प्रदान करती है। अपने व्यक्तिगत लक्ष्यों के अनुसार सही योजना चुनें।`;
    }
    return `${s1.name} is best if you prioritize ${s1.benefits[0].toLowerCase()}. ${s2.name} offers ${s2.benefits[0].toLowerCase()}. Choose based on which benefit matters most to your situation.`;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <Link to="/" className="btn-ghost mb-4 -ml-2">
        <ArrowLeft className="w-4 h-4" />
        {t('back')}
      </Link>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-2xl gradient-btn flex items-center justify-center shadow-soft">
          <GitCompare className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">{t('compareTitle')}</h1>
          <p className="text-sm text-slate-500">{t('compareSub')}</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        {/* Header row */}
        <div
          className="grid border-b border-slate-200 dark:border-slate-800"
          style={{ gridTemplateColumns: `140px repeat(${schemes.length}, 1fr)` }}
        >
          <div className="p-4 bg-slate-50 dark:bg-slate-800/40" />
          {schemes.map((s) => (
            <div key={s!.id} className="p-4 border-l border-slate-200 dark:border-slate-800">
              <Link
                to={`/scheme/${s!.id}`}
                className="font-semibold text-sm hover:text-royal-600 transition-colors block"
              >
                {s!.name}
              </Link>
              <p className="text-xs text-slate-500 mt-1">{tCategory(s!.category)}</p>
            </div>
          ))}
        </div>

        {/* Comparison rows */}
        {rows.map((row, i) => (
          <motion.div
            key={row.label}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.05 }}
            className="grid border-b border-slate-100 dark:border-slate-800/60"
            style={{ gridTemplateColumns: `140px repeat(${schemes.length}, 1fr)` }}
          >
            <div className="p-4 bg-slate-50 dark:bg-slate-800/40 text-xs font-semibold text-slate-600 dark:text-slate-400">
              {row.label}
            </div>
            {schemes.map((s) => (
              <div
                key={s!.id}
                className="p-4 border-l border-slate-200 dark:border-slate-800 text-sm"
              >
                {row.render(s!)}
              </div>
            ))}
          </motion.div>
        ))}

        {/* AI summary */}
        <div className="p-5 bg-gradient-to-br from-royal-50/50 to-emerald2-50/40 dark:from-royal-900/20 dark:to-emerald2-900/10">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl gradient-btn flex items-center justify-center flex-shrink-0 shadow-soft">
              <Sparkles className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-sm mb-1">{t('aiCompareSummary')}</h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {getAiSummary()}
              </p>
            </div>
          </div>
        </div>
      </div>

      <button onClick={() => setCompareIds([])} className="btn-secondary mt-5">
        <X className="w-4 h-4" />
        {t('clearComparison')}
      </button>
    </div>
  );
}
