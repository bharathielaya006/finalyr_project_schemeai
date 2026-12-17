import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Mail,
  Save,
  MapPin,
  Calendar,
  IndianRupee,
  Users,
  Briefcase,
  GraduationCap,
  Accessibility,
  Sparkles,
  ShieldCheck,
  LogOut,
  Award,
  Phone,
  Home,
  BookOpen,
  Heart,

} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '@/store/AppContext';
import { UserProfile } from '@/data/schemes';
import { stateTranslations } from '@/data/i18n';

const states = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra',
  'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal', 'Other',
];

export default function ProfilePage() {
  const {
    t,
    lang,
    user,
    userProfile,
    saveProfileToMongo,
    logout,
  } = useApp();

  const [formData, setFormData] = useState<UserProfile>(() => ({
    name: user?.name || '',
    email: user?.email || '',
    ...(userProfile || {}),
  }));
  const [saving, setSaving] = useState(false);

  // Sync initial state when user profile is fetched
  useEffect(() => {
    if (userProfile && Object.keys(userProfile).length > 0) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || user?.name || '',
        email: user?.email || prev.email || '',
        ...userProfile,
      }));
    } else if (user) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        email: user.email || prev.email || '',
      }));
    }
  }, [userProfile, user]);

  const handleChange = (key: keyof UserProfile, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSaveToMongo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await saveProfileToMongo(formData);
      if (res.success) {
        alert('✅ ' + t('profileSavedSuccess'));
      } else {
        alert('❌ ' + (res.message || t('profileSaveError')));
      }
    } catch (err: any) {
      alert('❌ ' + (err.message || t('profileSaveError')));
    } finally {
      setSaving(false);
    }
  };

  // Profile completion calculation
  const profileKeys = [
    'name',
    'state',
    'district',
    'age',
    'gender',
    'annualIncomeLakh',
    'category',
    'occupation',
    'education',
  ] as const;
  const filledCount = profileKeys.filter(
    (k) => formData[k] !== undefined && formData[k] !== '' && formData[k] !== null
  ).length;
  const completionPercentage = Math.round((filledCount / profileKeys.length) * 100);

  // Localized state list
  const stateLabels = stateTranslations[lang] || stateTranslations['en'];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {t('profilePageTitle')}
              </h1>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t('profilePageSub')}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link to="/recommend" className="btn-secondary text-sm flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{t('viewRecommendations')}</span>
            </Link>
          </div>
        </div>
      </motion.div>



      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column: Logged In Account Summary */}
        <div className="space-y-6">
          <div className="card p-6 shadow-soft-lg">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-royal-600 dark:text-royal-400" />
                <h2 className="font-bold text-base">{t('accountIdentity')}</h2>
              </div>
              <button
                onClick={logout}
                className="text-xs text-rose-600 hover:text-rose-700 flex items-center gap-1 font-medium py-1 px-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                title={t('signOut')}
              >
                <LogOut className="w-3.5 h-3.5" />
                {t('signOut')}
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-royal-50/60 dark:bg-royal-950/30 border border-royal-200/40 dark:border-royal-800/40">
                <div className="w-12 h-12 rounded-2xl gradient-btn text-white flex items-center justify-center font-bold text-lg shadow-soft flex-shrink-0">
                  {(formData.name || user?.name || user?.email || 'U')[0].toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                    {formData.name || user?.name || t('citizenUser')}
                  </h3>
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 font-mono truncate">
                    <Mail className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{user?.email || formData.email}</span>
                  </div>
                </div>
              </div>

              {/* Profile Completion Bar */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <div className="flex items-center justify-between text-xs font-semibold mb-2">
                  <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                    <Award className="w-4 h-4 text-royal-600" />
                    {t('profileCompleteness')}
                  </span>
                  <span className="text-royal-600 dark:text-royal-400 font-bold">
                    {completionPercentage}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${completionPercentage}%` }}
                    transition={{ duration: 0.6 }}
                    className="h-full rounded-full gradient-btn"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-2">
                  {completionPercentage === 100
                    ? t('profileComplete100')
                    : t('profileIncompleteHint')}
                </p>
              </div>

            </div>
          </div>
        </div>

        {/* Right Column: Profile Details Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSaveToMongo} className="card p-7 shadow-soft-lg space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold">{t('personalDemographics')}</h2>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="btn-primary gradient-btn flex items-center gap-2 text-xs !py-2 !px-4"
              >
                {saving ? (
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>{saving ? t('savingState') : t('save')}</span>
              </button>
            </div>

            {/* Section 1: Basic Identity */}
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                {t('basicInfoSection')}
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {/* Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-royal-600" />
                    {t('fullName')}
                  </label>
                  <input
                    type="text"
                    value={formData.name || ''}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder={t('namePlaceholder')}
                    className="input text-sm"
                  />
                </div>

                {/* Email (Readonly) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-royal-600" />
                    {t('registeredEmail')}
                  </label>
                  <input
                    type="email"
                    value={user?.email || formData.email || ''}
                    disabled
                    className="input text-sm opacity-70 cursor-not-allowed bg-slate-50 dark:bg-slate-800 font-mono text-xs"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-royal-600" />
                    {t('phoneLabel')}
                  </label>
                  <input
                    type="tel"
                    value={formData.phone || ''}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder={t('phonePlaceholder')}
                    className="input text-sm"
                  />
                </div>

                {/* Marital Status */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-royal-600" />
                    {t('maritalStatusLabel')}
                  </label>
                  <select
                    value={formData.maritalStatus || formData.familyStatus || ''}
                    onChange={(e) => {
                      handleChange('maritalStatus', e.target.value);
                      handleChange('familyStatus', e.target.value);
                    }}
                    className="input text-sm"
                  >
                    <option value="">{t('selectMaritalStatus')}</option>
                    <option value="Single">{t('statusSingle')}</option>
                    <option value="Married">{t('statusMarried')}</option>
                    <option value="Widowed">{t('statusWidowed')}</option>
                    <option value="Divorced">{t('statusDivorced')}</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 2: Location */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                {t('residentialLocationSection')}
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {/* State */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-royal-600" />
                    {t('stateLabel')}
                  </label>
                  <select
                    value={formData.state || ''}
                    onChange={(e) => handleChange('state', e.target.value)}
                    className="input text-sm"
                  >
                    <option value="">{t('selectState')}</option>
                    {states.map((s) => (
                      <option key={s} value={s}>
                        {stateLabels[s] || s}
                      </option>
                    ))}
                  </select>
                </div>

                {/* District */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-royal-600" />
                    {t('districtLabel')}
                  </label>
                  <input
                    type="text"
                    value={formData.district || ''}
                    onChange={(e) => handleChange('district', e.target.value)}
                    placeholder={t('districtInputPlaceholder')}
                    className="input text-sm"
                  />
                </div>

                {/* Address */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Home className="w-3.5 h-3.5 text-royal-600" />
                    {t('addressLabel')}
                  </label>
                  <input
                    type="text"
                    value={formData.address || ''}
                    onChange={(e) => handleChange('address', e.target.value)}
                    placeholder={t('addressPlaceholder')}
                    className="input text-sm"
                  />
                </div>

                {/* Pincode */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-royal-600" />
                    {t('pincodeLabel')}
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={formData.pincode || ''}
                    onChange={(e) => handleChange('pincode', e.target.value)}
                    placeholder={t('pincodePlaceholder')}
                    className="input text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Socio-Economic Profile */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                {t('socioEconomicSection')}
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {/* Age */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-royal-600" />
                    {t('ageLabel')}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={formData.age !== undefined && formData.age !== null ? formData.age : ''}
                    onChange={(e) => handleChange('age', e.target.value ? Number(e.target.value) : null)}
                    placeholder={t('agePlaceholder')}
                    className="input text-sm"
                  />
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-royal-600" />
                    {t('genderLabel')}
                  </label>
                  <select
                    value={formData.gender || ''}
                    onChange={(e) => handleChange('gender', e.target.value)}
                    className="input text-sm"
                  >
                    <option value="">{t('selectGender')}</option>
                    <option value="Male">{t('male')}</option>
                    <option value="Female">{t('female')}</option>
                    <option value="Other">{t('other')}</option>
                  </select>
                </div>

                {/* Annual Income */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <IndianRupee className="w-3.5 h-3.5 text-royal-600" />
                    {t('annualIncomeLabel')}
                  </label>
                  <select
                    value={
                      formData.annualIncomeLakh !== undefined && formData.annualIncomeLakh !== null
                        ? String(formData.annualIncomeLakh)
                        : ''
                    }
                    onChange={(e) =>
                      handleChange('annualIncomeLakh', e.target.value ? Number(e.target.value) : null)
                    }
                    className="input text-sm"
                  >
                    <option value="">{t('selectIncomeBracket')}</option>
                    <option value="1">{t('inc1')}</option>
                    <option value="2.5">{t('inc2_5')}</option>
                    <option value="5">{t('inc5')}</option>
                    <option value="8">{t('inc8')}</option>
                    <option value="12">{t('inc12')}</option>
                    <option value="20">{t('incAbove12')}</option>
                  </select>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-royal-600" />
                    {t('categoryLabel')}
                  </label>
                  <select
                    value={formData.category || ''}
                    onChange={(e) => handleChange('category', e.target.value as any)}
                    className="input text-sm"
                  >
                    <option value="">{t('selectCategory')}</option>
                    <option value="General">{t('catGeneral')}</option>
                    <option value="OBC">{t('catOBC')}</option>
                    <option value="SC">{t('catSC')}</option>
                    <option value="ST">{t('catST')}</option>
                    <option value="EWS">{t('catEWS')}</option>
                  </select>
                </div>

                {/* Occupation */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-royal-600" />
                    {t('occupationLabel')}
                  </label>
                  <select
                    value={formData.occupation || ''}
                    onChange={(e) => handleChange('occupation', e.target.value)}
                    className="input text-sm"
                  >
                    <option value="">{t('selectOccupation')}</option>
                    <option value="Student">{t('occStudent')}</option>
                    <option value="Farmer">{t('occFarmer')}</option>
                    <option value="Salaried">{t('occSalaried')}</option>
                    <option value="Self-Employed">{t('occSelfEmployed')}</option>
                    <option value="Entrepreneur">{t('occEntrepreneur')}</option>
                    <option value="Homemaker">{t('occHomemaker')}</option>
                    <option value="Retired">{t('occRetired')}</option>
                    <option value="Unemployed">{t('occUnemployed')}</option>
                  </select>
                </div>

                {/* Education */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-royal-600" />
                    {t('educationLabel')}
                  </label>
                  <select
                    value={formData.education || ''}
                    onChange={(e) => handleChange('education', e.target.value)}
                    className="input text-sm"
                  >
                    <option value="">{t('selectEducation')}</option>
                    <option value="No Formal Education">{t('eduNoFormal')}</option>
                    <option value="School">{t('eduSchool')}</option>
                    <option value="Undergraduate">{t('eduUndergrad')}</option>
                    <option value="Postgraduate">{t('eduPostgrad')}</option>
                  </select>
                </div>

                {/* Course / College */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-royal-600" />
                    {t('courseLabel')}
                  </label>
                  <input
                    type="text"
                    value={formData.course || ''}
                    onChange={(e) => handleChange('course', e.target.value)}
                    placeholder={t('coursePlaceholder')}
                    className="input text-sm"
                  />
                </div>

                {/* College / Institute */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-royal-600" />
                    {t('collegeLabel')}
                  </label>
                  <input
                    type="text"
                    value={formData.college || ''}
                    onChange={(e) => handleChange('college', e.target.value)}
                    placeholder={t('collegePlaceholder')}
                    className="input text-sm"
                  />
                </div>

                {/* Disability Status */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Accessibility className="w-3.5 h-3.5 text-royal-600" />
                    {t('disabilityLabel')}
                  </label>
                  <select
                    value={formData.disability ? 'true' : 'false'}
                    onChange={(e) => handleChange('disability', e.target.value === 'true')}
                    className="input text-sm"
                  >
                    <option value="false">{t('no')}</option>
                    <option value="true">{t('yes')}</option>
                  </select>
                </div>

                {/* Minority Status */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-royal-600" />
                    {t('minorityLabel')}
                  </label>
                  <select
                    value={formData.minority ? 'true' : 'false'}
                    onChange={(e) => handleChange('minority', e.target.value === 'true')}
                    className="input text-sm"
                  >
                    <option value="false">{t('no')}</option>
                    <option value="true">{t('yes')}</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Submit Action Bar */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs text-slate-500 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t('encryptedNotice')}</span>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Link
                  to="/recommend"
                  className="btn-secondary text-xs flex-1 sm:flex-initial text-center"
                >
                  {t('questionnaireMode')}
                </Link>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary gradient-btn text-xs !py-2.5 !px-5 flex items-center justify-center gap-2 flex-1 sm:flex-initial"
                >
                  {saving ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>Save</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
