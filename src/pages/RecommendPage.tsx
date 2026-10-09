import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, Calendar, User, IndianRupee, Users, Briefcase, GraduationCap,
  Accessibility, ArrowRight, ArrowLeft, CheckCircle2, Sparkles, RotateCcw,
  Lock, Search, X, BookOpen, Bookmark, BookmarkCheck, Clock, ChevronRight,
  LayoutGrid, ListFilter, ExternalLink,
} from 'lucide-react';
import { useApp } from '@/store/AppContext';
import {
  UserProfile, recommendSchemes, SchemeMatch, schemes, Scheme, SchemeCategory, daysUntil,
} from '@/data/schemes';
import SchemeCard from '@/components/SchemeCard';

interface FieldConfig {
  key: keyof UserProfile;
  labelKey: string;
  icon: any;
  type: 'select' | 'number' | 'text';
  options?: { value: string; labelKey: string }[];
  placeholderKey?: string;
}

const states = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra',
  'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal', 'Other',
];

const fieldConfigs: FieldConfig[] = [
  { key: 'state', labelKey: 'state', icon: MapPin, type: 'select', options: states.map((s) => ({ value: s, labelKey: s })) },
  { key: 'district', labelKey: 'district', icon: MapPin, type: 'text', placeholderKey: 'districtPlaceholder' },
  { key: 'age', labelKey: 'age', icon: Calendar, type: 'number', placeholderKey: 'agePlaceholder' },
  { key: 'gender', labelKey: 'gender', icon: User, type: 'select',
    options: [{ value: 'Male', labelKey: 'male' }, { value: 'Female', labelKey: 'female' }, { value: 'Other', labelKey: 'other' }] },
  { key: 'annualIncomeLakh', labelKey: 'annualIncome', icon: IndianRupee, type: 'select',
    options: [
      { value: '1', labelKey: 'inc1' }, { value: '2.5', labelKey: 'inc2_5' },
      { value: '5', labelKey: 'inc5' }, { value: '8', labelKey: 'inc8' },
      { value: '12', labelKey: 'inc12' }, { value: '20', labelKey: 'incAbove12' },
    ] },
  { key: 'category', labelKey: 'category', icon: Users, type: 'select',
    options: [
      { value: 'General', labelKey: 'general' }, { value: 'OBC', labelKey: 'obc' },
      { value: 'SC', labelKey: 'sc' }, { value: 'ST', labelKey: 'st' }, { value: 'EWS', labelKey: 'ews' },
    ] },
  { key: 'occupation', labelKey: 'occupation', icon: Briefcase, type: 'select',
    options: [
      { value: 'Student', labelKey: 'occStudent' }, { value: 'Farmer', labelKey: 'occFarmer' },
      { value: 'Salaried', labelKey: 'occSalaried' }, { value: 'Self-Employed', labelKey: 'occSelfEmployed' },
      { value: 'Entrepreneur', labelKey: 'occEntrepreneur' }, { value: 'Homemaker', labelKey: 'occHomemaker' },
      { value: 'Retired', labelKey: 'occRetired' }, { value: 'Unemployed', labelKey: 'occUnemployed' },
    ] },
  { key: 'education', labelKey: 'education', icon: GraduationCap, type: 'select',
    options: [
      { value: 'No Formal Education', labelKey: 'eduNoFormal' }, { value: 'School', labelKey: 'eduSchool' },
      { value: 'Undergraduate', labelKey: 'eduUndergrad' }, { value: 'Postgraduate', labelKey: 'eduPostgrad' },
    ] },
  { key: 'disability', labelKey: 'disability', icon: Accessibility, type: 'select',
    options: [{ value: 'false', labelKey: 'no' }, { value: 'true', labelKey: 'yes' }] },
  { key: 'minority', labelKey: 'minority', icon: Users, type: 'select',
    options: [{ value: 'false', labelKey: 'no' }, { value: 'true', labelKey: 'yes' }] },
];

const ALL_CATEGORIES: SchemeCategory[] = [
  'Scholarship', 'Farmer', 'Women Welfare', 'Startup', 'Education Loan', 'Senior Citizen', 'Health', 'Housing',
];

const categoryColors: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  'Scholarship':     { bg: 'bg-royal-50 dark:bg-royal-900/30',    text: 'text-royal-700 dark:text-royal-300',     border: 'border-royal-200 dark:border-royal-800',    dot: 'bg-royal-500' },
  'Farmer':          { bg: 'bg-emerald-50 dark:bg-emerald-900/30', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-800', dot: 'bg-emerald-500' },
  'Women Welfare':   { bg: 'bg-pink-50 dark:bg-pink-900/30',       text: 'text-pink-700 dark:text-pink-300',       border: 'border-pink-200 dark:border-pink-800',      dot: 'bg-pink-500' },
  'Startup':         { bg: 'bg-amber-50 dark:bg-amber-900/30',     text: 'text-amber-700 dark:text-amber-300',     border: 'border-amber-200 dark:border-amber-800',    dot: 'bg-amber-500' },
  'Education Loan':  { bg: 'bg-indigo-50 dark:bg-indigo-900/30',   text: 'text-indigo-700 dark:text-indigo-300',   border: 'border-indigo-200 dark:border-indigo-800',  dot: 'bg-indigo-500' },
  'Senior Citizen':  { bg: 'bg-teal-50 dark:bg-teal-900/30',       text: 'text-teal-700 dark:text-teal-300',       border: 'border-teal-200 dark:border-teal-800',      dot: 'bg-teal-500' },
  'Health':          { bg: 'bg-rose-50 dark:bg-rose-900/30',       text: 'text-rose-700 dark:text-rose-300',       border: 'border-rose-200 dark:border-rose-800',      dot: 'bg-rose-500' },
  'Housing':         { bg: 'bg-orange-50 dark:bg-orange-900/30',   text: 'text-orange-700 dark:text-orange-300',   border: 'border-orange-200 dark:border-orange-800',  dot: 'bg-orange-500' },
};

// ── Scheme Detail Modal ──────────────────────────────────────────────────────

function SchemeDetailModal({ scheme, onClose }: { scheme: Scheme; onClose: () => void }) {
  const { localizeScheme, isBookmarked, toggleBookmark, isApplied, toggleApplied, pushRecent } = useApp();
  const loc = localizeScheme(scheme);
  const days = daysUntil(scheme.deadlineISO);
  const bookmarked = isBookmarked(scheme.id);
  const applied = isApplied(scheme.id);
  const cat = categoryColors[scheme.category] || categoryColors['Scholarship'];

  useEffect(() => {
    pushRecent(scheme.id);
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [scheme.id]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 280, damping: 28 }}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto card shadow-soft-lg rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 px-6 pt-6 pb-4 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full mb-2 ${cat.bg} ${cat.text} border ${cat.border}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${cat.dot}`} />
                {scheme.category}
              </span>
              <h2 className="text-xl font-bold leading-snug text-slate-900 dark:text-white">{loc.name}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{scheme.ministry}</p>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <button onClick={() => toggleBookmark(scheme.id)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                {bookmarked ? <BookmarkCheck className="w-5 h-5 text-royal-600" /> : <Bookmark className="w-5 h-5 text-slate-400" />}
              </button>
              <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3">
            <div className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${days > 0 ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' : 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300'}`}>
              <Clock className="w-3.5 h-3.5" />
              {days > 0 ? `${days} days left` : 'Deadline passed'}
            </div>
            <div className="text-xs text-slate-400">•</div>
            <div className="text-xs text-slate-500">{scheme.state || 'All India'}</div>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-6">
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{loc.shortDescription}</p>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-royal-500" /> Overview
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{loc.overview}</p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Benefits
            </h3>
            <ul className="space-y-1.5">
              {loc.benefits.map((b, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />{b}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
              <Users className="w-4 h-4 text-royal-500" /> Eligibility
            </h3>
            <ul className="space-y-1.5">
              {loc.eligibility.map((e, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-royal-500 mt-1.5 flex-shrink-0" />{e}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" /> Documents Required
            </h3>
            <div className="flex flex-wrap gap-2">
              {loc.documents.map((d, i) => (
                <span key={i} className="text-xs font-medium px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">{d}</span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
              <ArrowRight className="w-4 h-4 text-indigo-500" /> How to Apply
            </h3>
            <ol className="space-y-2">
              {loc.applicationSteps.map((s, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-400">
                  <span className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="sticky bottom-0 px-6 py-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => toggleApplied(scheme.id)}
            className={`flex-1 inline-flex items-center justify-center gap-2 rounded-2xl font-medium px-5 py-3 transition-all text-sm ${applied ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800' : 'btn-secondary'}`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {applied ? 'Marked as Applied ✓' : 'Mark as Applied'}
          </button>
          <a
            href={scheme.applyUrl || scheme.website}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 btn-primary gradient-btn inline-flex items-center justify-center gap-2 text-sm"
          >
            <ExternalLink className="w-4 h-4" />
            {scheme.applyUrl ? 'Apply on Official Portal' : 'Visit Official Website'}
          </a>
        </div>
      </motion.div>
    </div>
  );
}

// ── Browse Panel ─────────────────────────────────────────────────────────────

function BrowsePanel() {
  const { localizeScheme, isBookmarked, toggleBookmark } = useApp();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<SchemeCategory | 'All'>('All');
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return schemes.filter((s) => {
      const catOk = activeCategory === 'All' || s.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      const hay = (s.name + ' ' + s.shortDescription + ' ' + s.tags.join(' ') + ' ' + s.ministry).toLowerCase();
      return hay.includes(q);
    });
  }, [query, activeCategory]);

  return (
    <div>
      {/* Search bar */}
      <div className="relative mb-6">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <Search className="w-5 h-5 text-slate-400" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search schemes by name, category, ministry..."
          className="input pl-12 pr-10 text-base shadow-soft"
        />
        {query && (
          <button onClick={() => setQuery('')} className="absolute inset-y-0 right-4 flex items-center text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category chips */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setActiveCategory('All')}
          className={`chip text-sm font-medium transition-all ${activeCategory === 'All' ? '!bg-royal-600 !text-white shadow-soft' : ''}`}
        >
          All ({schemes.length})
        </button>
        {ALL_CATEGORIES.map((cat) => {
          const count = schemes.filter((s) => s.category === cat).length;
          const colors = categoryColors[cat];
          return (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              className={`chip text-sm font-medium transition-all ${activeCategory === cat ? '!bg-royal-600 !text-white shadow-soft' : ''}`}
            >
              <span className={`w-2 h-2 rounded-full ${colors?.dot}`} />
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Count row */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {filtered.length === schemes.length
            ? `Showing all ${schemes.length} schemes`
            : `${filtered.length} scheme${filtered.length !== 1 ? 's' : ''} found`}
        </p>
        {query && (
          <button onClick={() => setQuery('')} className="text-xs text-royal-600 hover:underline">Clear search</button>
        )}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
            <Search className="w-7 h-7 text-slate-400" />
          </div>
          <p className="font-semibold text-slate-700 dark:text-slate-300 mb-1">No schemes found</p>
          <p className="text-sm text-slate-500">Try a different keyword or category</p>
        </motion.div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((scheme, i) => {
            const loc = localizeScheme(scheme);
            const days = daysUntil(scheme.deadlineISO);
            const bookmarked = isBookmarked(scheme.id);
            const cat = categoryColors[scheme.category] || categoryColors['Scholarship'];
            return (
              <motion.div
                key={scheme.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(i * 0.04, 0.4) }}
                whileHover={{ y: -4 }}
                className="card p-5 hover:shadow-soft-lg group cursor-pointer flex flex-col"
                onClick={() => setSelectedScheme(scheme)}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${cat.bg} ${cat.text} border ${cat.border}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${cat.dot}`} />
                    {scheme.category}
                  </span>
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleBookmark(scheme.id); }}
                    className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex-shrink-0"
                  >
                    {bookmarked ? <BookmarkCheck className="w-4 h-4 text-royal-600" /> : <Bookmark className="w-4 h-4 text-slate-400" />}
                  </button>
                </div>
                <h3 className="font-semibold text-base leading-snug mb-1.5 group-hover:text-royal-600 dark:group-hover:text-royal-300 transition-colors line-clamp-2">
                  {loc.name}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mb-4 flex-1">{loc.shortDescription}</p>
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock className="w-3.5 h-3.5" />
                    {days > 0 ? `${days} days left` : <span className="text-rose-500 font-medium">Closed</span>}
                  </div>
                  <span className="text-xs font-semibold text-royal-600 dark:text-royal-400 flex items-center gap-1 group-hover:gap-2 transition-all">
                    View Details <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {selectedScheme && <SchemeDetailModal scheme={selectedScheme} onClose={() => setSelectedScheme(null)} />}
    </div>
  );
}

// ── Personalized Quiz Panel ───────────────────────────────────────────────────

function PersonalizedPanel() {
  const { t, lang, user, userProfile, saveProfileToMongo, openAuthModal } = useApp();
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<UserProfile>(userProfile || {});
  const [results, setResults] = useState<SchemeMatch[] | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (userProfile && Object.keys(userProfile).length > 0) {
      setProfile((prev) => ({ ...userProfile, ...prev }));
    }
  }, [userProfile]);

  const totalSteps = fieldConfigs.length;
  const progress = ((step + 1) / totalSteps) * 100;

  const update = (key: keyof UserProfile, value: string) => {
    setProfile((p) => {
      const numKeys = ['age', 'annualIncomeLakh'];
      const boolKeys = ['disability', 'minority'];
      let v: any = value;
      if (numKeys.includes(key as string)) v = value ? Number(value) : undefined;
      if (boolKeys.includes(key as string)) v = value === 'true';
      return { ...p, [key]: v };
    });
  };

  const submit = async () => {
    const recs = recommendSchemes(profile);
    setResults(recs);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSavingProfile(true);
    try {
      const res = await saveProfileToMongo(profile);
      if (res.success) setProfileSaved(true);
    } catch (err) {
      console.error('Failed to save profile:', err);
    } finally {
      setSavingProfile(false);
    }
  };

  const reset = () => { setProfile({}); setStep(0); setResults(null); setProfileSaved(false); };

  if (results) {
    const topMatches = results.filter((r) => r.eligibilityScore >= 50).slice(0, 6);
    return (
      <div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
            <div className="inline-flex items-center gap-2 glass px-3.5 py-1.5 rounded-full text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {lang === 'ta' ? `${results.length} திட்டங்கள் பகுப்பாய்வு செய்யப்பட்டன`
                : lang === 'hi' ? `${results.length} योजनाओं का विश्लेषण किया गया`
                : `${results.length} schemes evaluated`}
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              {profileSaved ? 'Profile saved' : savingProfile ? 'Saving...' : user ? `Saved for ${user.email}` : 'Profile active'}
            </div>
          </div>

          {!user && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="max-w-md mx-auto mb-6 p-4 rounded-2xl bg-royal-50/80 dark:bg-royal-950/40 border border-royal-200/60 dark:border-royal-800/40 flex items-center justify-between gap-3 text-left">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl gradient-btn flex items-center justify-center flex-shrink-0">
                  <Lock className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-xs font-bold text-royal-950 dark:text-royal-100">Keep your profile saved</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Create an account to preserve your profile details.</p>
                </div>
              </div>
              <button onClick={() => openAuthModal('register')} className="btn-primary !py-1.5 !px-3 text-xs flex-shrink-0">Create Account</button>
            </motion.div>
          )}

          <h2 className="text-2xl font-bold mb-2">{t('resultsHeading')}</h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto text-sm">{t('resultsSub')}</p>
          <button onClick={reset} className="btn-secondary mt-5">
            <RotateCcw className="w-4 h-4" /> {t('modifyProfile')}
          </button>
        </motion.div>

        {topMatches.length === 0 ? (
          <div className="card p-12 text-center max-w-lg mx-auto">
            <p className="text-slate-600 dark:text-slate-400 mb-4">{t('noSchemesMatch')}</p>
            <button onClick={reset} className="btn-primary"><RotateCcw className="w-4 h-4" /> {t('modifyProfile')}</button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {topMatches.map((m, i) => <SchemeCard key={m.scheme.id} scheme={m.scheme} eligibilityScore={m.eligibilityScore} index={i} />)}
          </div>
        )}

        {results.length > topMatches.length && (
          <div className="mt-12 text-center">
            <h3 className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-4">
              {lang === 'ta' ? 'நீங்கள் தகுதிபெறக்கூடிய பிற திட்டங்கள்'
                : lang === 'hi' ? 'अन्य योजनाएं जिनके लिए आप योग्य हो सकते हैं'
                : 'Other schemes you may qualify for'}
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {results.slice(6, 9).map((m, i) => <SchemeCard key={m.scheme.id} scheme={m.scheme} eligibilityScore={m.eligibilityScore} index={i} />)}
            </div>
          </div>
        )}
      </div>
    );
  }

  const field = fieldConfigs[step];
  const Icon = field.icon;
  const label = t(field.labelKey);
  const placeholder = field.placeholderKey ? t(field.placeholderKey) : '';

  return (
    <div className="max-w-2xl mx-auto">
      {user && (
        <p className="text-xs text-royal-600 dark:text-royal-400 mb-4 text-center font-medium">
          Logged in as {user.email} — responses auto-saved
        </p>
      )}

      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-2 font-medium">
          <span>
            {lang === 'ta' ? `கேள்வி ${step + 1} / ${totalSteps}`
              : lang === 'hi' ? `प्रश्न ${step + 1} / ${totalSteps}`
              : `Question ${step + 1} of ${totalSteps}`}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <motion.div
            animate={{ width: `${progress}%` }}
            transition={{ type: 'spring', stiffness: 200, damping: 30 }}
            className="h-full rounded-full gradient-btn"
          />
        </div>
      </div>

      {/* Step dots */}
      <div className="flex flex-wrap gap-1.5 mb-8 justify-center">
        {fieldConfigs.map((f, i) => {
          const filled = profile[f.key] !== undefined && profile[f.key] !== '' && profile[f.key] !== null;
          return (
            <button key={i} onClick={() => setStep(i)}
              className={`w-7 h-7 rounded-lg text-xs font-medium transition-all ${
                i === step ? 'bg-royal-600 text-white scale-110 shadow-soft'
                  : filled ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
              }`}
              aria-label={`Step ${i + 1}`}
            >
              {filled ? <CheckCircle2 className="w-4 h-4 mx-auto" /> : i + 1}
            </button>
          );
        })}
      </div>

      {/* Form card */}
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }} className="card p-7 shadow-soft-lg">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-2xl bg-royal-50 dark:bg-royal-900/40 flex items-center justify-center">
              <Icon className="w-5.5 h-5.5 text-royal-600 dark:text-royal-400" />
            </div>
            <div>
              <h2 className="font-semibold text-lg">{label}</h2>
              <p className="text-xs text-slate-500">
                {lang === 'ta' ? 'உங்களுக்கு மிகவும் பொருத்தமான விருப்பத்தைத் தேர்ந்தெடுக்கவும்.'
                  : lang === 'hi' ? 'अपनी स्थिति के अनुसार सही विकल्प चुनें।'
                  : 'Select the option that best describes you.'}
              </p>
            </div>
          </div>

          {field.type === 'select' ? (
            <div className="grid sm:grid-cols-2 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
              {field.options?.map((opt) => {
                const currentVal = String(profile[field.key] ?? '');
                const selected = currentVal === opt.value;
                const optLabel = t(opt.labelKey);
                return (
                  <button key={opt.value}
                    onClick={() => { update(field.key, opt.value); setTimeout(() => { if (step < totalSteps - 1) setStep(step + 1); }, 180); }}
                    className={`text-left p-3.5 rounded-xl border-2 transition-all text-sm font-medium ${
                      selected ? 'border-royal-500 bg-royal-50 dark:bg-royal-900/40 text-royal-700 dark:text-royal-300'
                        : 'border-slate-200 dark:border-slate-700 hover:border-royal-300 dark:hover:border-royal-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{optLabel}</span>
                      {selected && <CheckCircle2 className="w-4 h-4 text-royal-600 flex-shrink-0" />}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <input
              type={field.type}
              value={String(profile[field.key] ?? '')}
              onChange={(e) => update(field.key, e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && step < totalSteps - 1) setStep(step + 1); }}
              placeholder={placeholder}
              className="input text-base"
              autoFocus
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-6">
        <button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} className="btn-secondary disabled:opacity-40 disabled:cursor-not-allowed">
          <ArrowLeft className="w-4 h-4" /> {t('back')}
        </button>
        {step === totalSteps - 1 ? (
          <button onClick={submit} disabled={savingProfile} className="btn-primary gradient-btn flex items-center gap-2">
            {savingProfile ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>Save &amp; Show Recommendations</span>
          </button>
        ) : (
          <button onClick={() => setStep(step + 1)} className="btn-primary">{t('next')} <ArrowRight className="w-4 h-4" /></button>
        )}
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

type Tab = 'browse' | 'personalized';

export default function RecommendPage() {
  const [activeTab, setActiveTab] = useState<Tab>('browse');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Page header */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
        <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full text-sm font-medium text-royal-700 dark:text-royal-300 mb-4">
          <Sparkles className="w-4 h-4" />
          Government Schemes Explorer
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold mb-2">
          <span className="gradient-text">Find Your Scheme</span>
        </h1>
        <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
          Explore verified welfare initiatives, calculate your eligibility score, and apply directly via official portals.
        </p>
      </motion.div>

      {/* Tab switcher */}
      <div className="flex items-center justify-center mb-8">
        <div className="inline-flex items-center glass rounded-2xl p-1 gap-1">
          <button
            onClick={() => setActiveTab('browse')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'browse' ? 'bg-royal-600 text-white shadow-soft' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'}`}
          >
            <LayoutGrid className="w-4 h-4" /> Browse All Schemes
          </button>
          <button
            onClick={() => setActiveTab('personalized')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'personalized' ? 'bg-royal-600 text-white shadow-soft' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'}`}
          >
            <ListFilter className="w-4 h-4" /> Get Recommendations
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={activeTab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.2 }}>
          {activeTab === 'browse' ? <BrowsePanel /> : <PersonalizedPanel />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
