import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Users,
  Eye,
  TrendingUp,
  Brain,
  FileText,
  Search,
  Plus,
  Edit3,
  Trash2,
  BarChart3,
  PieChart,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Lock,
  Mail,
  User,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  LogOut,
  Sparkles,
  RefreshCw,
  ExternalLink,
  X,
} from 'lucide-react';
import { schemes as defaultSchemes, Scheme, daysUntil, SchemeCategory } from '@/data/schemes';
import { useApp } from '@/store/AppContext';

interface AdminSession {
  username: string;
  token: string;
  loginTime: string;
  name?: string;
}

export default function AdminPage() {
  const { t, tCategory, localizeScheme, lang, mongoStatus } = useApp();

  // Admin authentication state
  const [adminUser, setAdminUser] = useState<AdminSession | null>(() => {
    try {
      const saved = sessionStorage.getItem('schemeai_admin_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Login form state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<{ identifier?: string; password?: string }>({});

  // Dashboard state (active only once authenticated)
  const [tab, setTab] = useState<'overview' | 'schemes' | 'users'>('overview');
  const [schemeList, setSchemeList] = useState<Scheme[]>(defaultSchemes);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<SchemeCategory | 'All'>('All');
  const [editingScheme, setEditingScheme] = useState<Scheme | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newScheme, setNewScheme] = useState<Partial<Scheme>>({
    name: '',
    ministry: '',
    category: 'Scholarship',
    shortDescription: '',
    overview: '',
    benefits: [''],
    eligibility: [''],
    documents: ['Aadhaar Card', 'Income Certificate'],
    applicationSteps: ['Visit the official portal', 'Fill application form'],
    applyUrl: '',
    deadlineISO: new Date(Date.now() + 90 * 86400000).toISOString(),
    gender: 'All',
    tags: ['government', 'benefit'],
  });

  // Clear form errors when user types
  useEffect(() => {
    if (loginError) setLoginError(null);
  }, [identifier, password]);

  // Validation
  const validateLoginForm = () => {
    const errors: { identifier?: string; password?: string } = {};
    const cleanId = identifier.trim();
    if (!cleanId) {
      errors.identifier = 'Admin username or email is required';
    }
    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 4) {
      errors.password = 'Password must be at least 4 characters long';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle Admin Login submission
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateLoginForm()) return;

    setIsLoggingIn(true);
    setLoginError(null);

    const cleanId = identifier.trim().toLowerCase();

    try {
      // 1. Attempt backend verification via /api/admin/login
      let isSuccess = false;
      let sessionData: AdminSession | null = null;

      try {
        const res = await fetch('http://localhost:5000/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: cleanId, email: cleanId, password }),
        });

        const data = await res.json();
        if (res.ok && data.success) {
          isSuccess = true;
          sessionData = {
            username: data.admin?.username || cleanId,
            name: data.admin?.name || 'System Administrator',
            token: data.token,
            loginTime: new Date().toISOString(),
          };
        } else if (res.status === 401) {
          setLoginError(data.message || 'Invalid admin username or password');
          setIsLoggingIn(false);
          return;
        }
      } catch {
        // Backend offline / network fallback: verify standard admin credentials
        const validUsernames = ['admin', 'admin@schemeai.gov.in', 'administrator', 'superadmin'];
        const validPassword = 'admin123';

        if (validUsernames.includes(cleanId) && password === validPassword) {
          isSuccess = true;
          sessionData = {
            username: cleanId,
            name: 'System Administrator',
            token: 'admin_local_token_' + Date.now(),
            loginTime: new Date().toISOString(),
          };
        } else {
          setLoginError('Invalid admin credentials. Please verify your username and password.');
          setIsLoggingIn(false);
          return;
        }
      }

      if (isSuccess && sessionData) {
        sessionStorage.setItem('schemeai_admin_session', JSON.stringify(sessionData));
        setAdminUser(sessionData);
        setIdentifier('');
        setPassword('');
        setLoginError(null);
      }
    } catch (err: any) {
      setLoginError(err.message || 'An unexpected error occurred during admin authentication.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Handle Admin Logout
  const handleAdminLogout = () => {
    sessionStorage.removeItem('schemeai_admin_session');
    setAdminUser(null);
    setTab('overview');
  };

  // Quick Demo Auto-fill Helper
  const handleFillDemoCredentials = () => {
    setIdentifier('admin@schemeai.gov.in');
    setPassword('admin123');
    setFormErrors({});
    setLoginError(null);
  };

  // ===========================================================================
  // 1. ADMIN LOGIN PAGE (Strictly displayed when not authenticated)
  // ===========================================================================
  if (!adminUser) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 relative overflow-hidden select-none">
        {/* Ambient background glows */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-royal-600/15 dark:bg-royal-600/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-600/15 dark:bg-emerald-600/15 rounded-full blur-[120px] pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-md relative z-10"
        >
          {/* Card */}
          <div className="card p-8 sm:p-9 shadow-soft-lg backdrop-blur-xl border border-slate-200/80 dark:border-slate-800">
            {/* Header / Brand */}
            <div className="text-center mb-7">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-900 to-royal-900 dark:from-royal-600 dark:to-slate-900 shadow-soft-lg mb-3.5 text-white">
                <Shield className="w-7 h-7 text-royal-400 dark:text-royal-300" />
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/50 mb-2">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Restricted Access • Admin Only</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Admin Portal Login
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Enter your administrative credentials to manage schemes & analytics
              </p>
            </div>

            {/* Error Message Alert */}
            <AnimatePresence>
              {loginError && (
                <motion.div
                  initial={{ opacity: 0, height: 0, y: -8 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -8 }}
                  className="mb-5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5 overflow-hidden"
                >
                  <AlertCircle className="w-4 h-4 text-rose-500 mt-0.5 flex-shrink-0" />
                  <span className="leading-relaxed font-medium">{loginError}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Login Form */}
            <form onSubmit={handleAdminLogin} className="space-y-4">
              {/* Username / Email Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Admin Username or Email <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="admin or admin@schemeai.gov.in"
                    autoFocus
                    className={`input pl-10 text-sm ${
                      formErrors.identifier ? '!border-rose-500 focus:!ring-rose-400/20' : ''
                    }`}
                  />
                </div>
                {formErrors.identifier && (
                  <p className="text-[11px] text-rose-500 font-medium mt-1 pl-1">
                    {formErrors.identifier}
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className={`input pl-10 pr-10 text-sm ${
                      formErrors.password ? '!border-rose-500 focus:!ring-rose-400/20' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {formErrors.password && (
                  <p className="text-[11px] text-rose-500 font-medium mt-1 pl-1">
                    {formErrors.password}
                  </p>
                )}
              </div>

              {/* Submit Login Button */}
              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full btn-primary gradient-btn py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-soft hover:opacity-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              >
                {isLoggingIn ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Sign In as Administrator</span>
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Credentials Box */}
            <div className="mt-6 pt-5 border-t border-slate-200/70 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium">Need demo admin login?</span>
                <button
                  type="button"
                  onClick={handleFillDemoCredentials}
                  className="text-royal-600 dark:text-royal-400 hover:underline font-semibold flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Auto-fill Demo Admin
                </button>
              </div>
              <div className="mt-2.5 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5">
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Username:</span>{' '}
                  <code className="bg-slate-200/60 dark:bg-slate-700 px-1 py-0.5 rounded font-mono">
                    admin
                  </code>{' '}
                  or{' '}
                  <code className="bg-slate-200/60 dark:bg-slate-700 px-1 py-0.5 rounded font-mono">
                    admin@schemeai.gov.in
                  </code>
                </div>
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Password:</span>{' '}
                  <code className="bg-slate-200/60 dark:bg-slate-700 px-1 py-0.5 rounded font-mono">
                    admin123
                  </code>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // ===========================================================================
  // 2. ADMIN DASHBOARD (Rendered ONLY after successful authentication)
  // ===========================================================================

  const stats = [
    { label: t('statTotalUsers'), value: '12,847', change: '+12.5%', up: true, icon: Users, color: 'bg-royal-500' },
    { label: t('statSchemeViews'), value: '48,320', change: '+8.2%', up: true, icon: Eye, color: 'bg-emerald2-500' },
    { label: t('statApplications'), value: '3,591', change: '+15.3%', up: true, icon: FileText, color: 'bg-amber-500' },
    { label: t('statAiQueries'), value: '27,104', change: '-2.1%', up: false, icon: Brain, color: 'bg-rose-500' },
  ];

  const trending = [...schemeList].slice(0, 5).map((s, i) => ({
    ...s,
    views: 5430 - i * 780,
    applications: 1200 - i * 180,
  }));

  const aiUsage = [
    { day: lang === 'ta' ? 'திங்கள்' : lang === 'hi' ? 'सोम' : 'Mon', queries: 320 },
    { day: lang === 'ta' ? 'செவ்வாய்' : lang === 'hi' ? 'मंगल' : 'Tue', queries: 410 },
    { day: lang === 'ta' ? 'புதன்' : lang === 'hi' ? 'बुध' : 'Wed', queries: 380 },
    { day: lang === 'ta' ? 'வியாழன்' : lang === 'hi' ? 'गुरु' : 'Thu', queries: 520 },
    { day: lang === 'ta' ? 'வெள்ளி' : lang === 'hi' ? 'शुक्र' : 'Fri', queries: 610 },
    { day: lang === 'ta' ? 'சனி' : lang === 'hi' ? 'शनि' : 'Sat', queries: 450 },
    { day: lang === 'ta' ? 'ஞாயிறு' : lang === 'hi' ? 'रवि' : 'Sun', queries: 390 },
  ];

  const categoryData = [
    { name: 'Scholarship', pct: 28, color: 'bg-royal-500' },
    { name: 'Farmer', pct: 22, color: 'bg-emerald2-500' },
    { name: 'Women Welfare', pct: 18, color: 'bg-pink-500' },
    { name: 'Startup', pct: 15, color: 'bg-amber-500' },
    { name: 'Others', pct: 17, color: 'bg-slate-400' },
  ];

  const usersList = [
    { name: 'Priya Sharma', email: 'priya.s@example.com', joined: '2d ago', status: 'active', state: 'Tamil Nadu' },
    { name: 'Karthik R', email: 'karthik.r@example.com', joined: '5h ago', status: 'active', state: 'Karnataka' },
    { name: 'Anjali Mehta', email: 'anjali.m@example.com', joined: '1d ago', status: 'active', state: 'Delhi' },
    { name: 'Mohammed Iqbal', email: 'm.iqbal@example.com', joined: '3d ago', status: 'active', state: 'Maharashtra' },
    { name: 'Lakshmi N', email: 'lakshmi.n@example.com', joined: '6h ago', status: 'active', state: 'Andhra Pradesh' },
  ];

  const maxQuery = Math.max(...aiUsage.map((d) => d.queries));

  // Filter schemes in schemes tab
  const filteredSchemes = schemeList.filter((s) => {
    const matchesCat = categoryFilter === 'All' || s.category === categoryFilter;
    if (!matchesCat) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.ministry.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q)
    );
  });

  // Scheme Delete Action
  const handleDeleteScheme = (schemeId: string) => {
    if (window.confirm('Are you sure you want to remove this scheme from the active directory?')) {
      setSchemeList((prev) => prev.filter((s) => s.id !== schemeId));
    }
  };

  // Scheme Add Action
  const handleSaveNewScheme = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newScheme.name || !newScheme.ministry) return;

    const created: Scheme = {
      id: 'scheme_' + Date.now(),
      name: newScheme.name || 'New Scheme',
      ministry: newScheme.ministry || 'Government of India',
      category: newScheme.category as SchemeCategory,
      shortDescription: newScheme.shortDescription || 'Government welfare initiative.',
      overview: newScheme.overview || newScheme.shortDescription || 'Full scheme overview.',
      benefits: newScheme.benefits?.filter(Boolean).length ? newScheme.benefits : ['Financial and welfare support'],
      eligibility: newScheme.eligibility?.filter(Boolean).length ? newScheme.eligibility : ['Indian Citizens'],
      documents: newScheme.documents || ['Aadhaar Card'],
      applicationSteps: newScheme.applicationSteps || ['Apply online via portal'],
      applyUrl: newScheme.applyUrl || 'https://www.india.gov.in',
      deadlineISO: newScheme.deadlineISO || new Date(Date.now() + 90 * 86400000).toISOString(),
      gender: 'All',
      tags: ['welfare', 'new'],
    };

    setSchemeList([created, ...schemeList]);
    setShowAddModal(false);
    setNewScheme({
      name: '',
      ministry: '',
      category: 'Scholarship',
      shortDescription: '',
      overview: '',
      benefits: [''],
      eligibility: [''],
      documents: ['Aadhaar Card'],
      applicationSteps: ['Visit official portal'],
      applyUrl: '',
      deadlineISO: new Date(Date.now() + 90 * 86400000).toISOString(),
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Top Admin Navigation Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-200/80 dark:border-slate-800"
      >
        <div>
          <div className="flex items-center gap-2.5 mb-1.5">
            <div className="w-10 h-10 rounded-2xl bg-royal-600 dark:bg-royal-500 text-white flex items-center justify-center shadow-soft">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold">{t('adminTitle')}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                  Authenticated
                </span>
              </div>
              <p className="text-slate-500 text-xs sm:text-sm">
                System Console • Logged in as{' '}
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {adminUser.username}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Status Pill & Logout Button */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
            <span
              className={`w-2 h-2 rounded-full ${
                mongoStatus.connected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
              }`}
            />
            <span>{mongoStatus.connected ? 'MongoDB Live' : 'Local Mode'}</span>
          </div>

          <button
            onClick={handleAdminLogout}
            className="btn-secondary !py-2 !px-3.5 text-xs sm:text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 flex items-center gap-1.5"
            title="Sign out from Admin session"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 glass p-1.5 rounded-2xl w-fit">
        {[
          { key: 'overview', label: t('tabOverview'), icon: BarChart3 },
          { key: 'schemes', label: t('tabManageSchemes'), icon: FileText },
          { key: 'users', label: t('tabUsers'), icon: Users },
        ].map((tabItem) => {
          const Icon = tabItem.icon;
          return (
            <button
              key={tabItem.key}
              onClick={() => setTab(tabItem.key as any)}
              className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-all ${
                tab === tabItem.key
                  ? 'bg-white dark:bg-slate-800 shadow-soft text-royal-600 dark:text-royal-300 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-royal-600'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tabItem.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {tab === 'overview' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="card p-5 shadow-soft"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center shadow-soft text-white`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className={`text-xs font-medium flex items-center gap-0.5 ${
                        s.up ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                      }`}
                    >
                      {s.up ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                      {s.change}
                    </span>
                  </div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
                </motion.div>
              );
            })}
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* AI usage chart */}
            <div className="lg:col-span-2 card p-6 shadow-soft">
              <h2 className="font-semibold flex items-center gap-2 mb-5">
                <Brain className="w-5 h-5 text-royal-600" />
                {t('weeklyAiUsage')}
              </h2>
              <div className="flex items-end justify-between gap-3 h-48">
                {aiUsage.map((d, i) => (
                  <div key={d.day} className="flex-1 flex flex-col items-center gap-2">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${(d.queries / maxQuery) * 100}%` }}
                      transition={{ duration: 0.6, delay: i * 0.06 }}
                      className="w-full rounded-t-lg gradient-btn relative group cursor-pointer"
                    >
                      <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white px-1.5 py-0.5 rounded shadow">
                        {d.queries}
                      </span>
                    </motion.div>
                    <span className="text-xs text-slate-500 font-medium">{d.day}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Category distribution */}
            <div className="card p-6 shadow-soft">
              <h2 className="font-semibold flex items-center gap-2 mb-5">
                <PieChart className="w-5 h-5 text-emerald-600" />
                {t('schemesByCategory')}
              </h2>
              <div className="space-y-3">
                {categoryData.map((c) => (
                  <div key={c.name}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${c.color}`} />
                        {c.name === 'Others'
                          ? lang === 'ta'
                            ? 'மற்றவை'
                            : lang === 'hi'
                            ? 'अन्य'
                            : 'Others'
                          : tCategory(c.name)}
                      </span>
                      <span className="font-medium">{c.pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${c.pct}%` }}
                        transition={{ duration: 0.8 }}
                        className={`h-full rounded-full ${c.color}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Trending schemes */}
          <div className="card p-6 shadow-soft">
            <h2 className="font-semibold flex items-center gap-2 mb-5">
              <TrendingUp className="w-5 h-5 text-royal-600" />
              {lang === 'ta'
                ? 'பிரபலமான திட்டங்கள்'
                : lang === 'hi'
                ? 'ट्रेंडिंग योजनाएं'
                : 'Trending Schemes'}
            </h2>
            <div className="space-y-3">
              {trending.map((s, i) => {
                const loc = localizeScheme(s);
                return (
                  <div
                    key={s.id}
                    className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-lg bg-royal-50 dark:bg-royal-900/40 flex items-center justify-center font-bold text-royal-600 dark:text-royal-400 text-sm">
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{loc.name}</p>
                      <p className="text-xs text-slate-500">{tCategory(s.category)}</p>
                    </div>
                    <div className="text-right hidden sm:block">
                      <p className="text-sm font-medium">{s.views.toLocaleString()}</p>
                      <p className="text-xs text-slate-500">
                        {lang === 'ta' ? 'பார்வைகள்' : lang === 'hi' ? 'व्यूज' : 'views'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{s.applications}</p>
                      <p className="text-xs text-slate-500">
                        {lang === 'ta'
                          ? 'விண்ணப்பங்கள்'
                          : lang === 'hi'
                          ? 'आवेदन'
                          : 'applied'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 2: SCHEMES MANAGEMENT */}
      {tab === 'schemes' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {/* Actions Bar */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-[220px] card px-4 py-2.5">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search scheme name, ministry, category..."
                className="flex-1 bg-transparent outline-none text-sm"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-slate-600">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="btn-primary text-sm gradient-btn flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              {t('addNewScheme')}
            </button>
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap gap-2">
            {(['All', 'Scholarship', 'Farmer', 'Women Welfare', 'Startup', 'Health', 'Housing', 'Senior Citizen'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`chip text-xs font-medium ${
                  categoryFilter === cat ? '!bg-royal-600 !text-white' : ''
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Scheme Table */}
          <div className="card overflow-hidden shadow-soft">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500 bg-slate-50/50 dark:bg-slate-900/50">
                    <th className="px-5 py-3.5 font-semibold">
                      {lang === 'ta' ? 'திட்டம்' : lang === 'hi' ? 'योजना' : 'Scheme'}
                    </th>
                    <th className="px-5 py-3.5 font-semibold hidden sm:table-cell">{t('colCategory')}</th>
                    <th className="px-5 py-3.5 font-semibold hidden md:table-cell">Ministry</th>
                    <th className="px-5 py-3.5 font-semibold hidden md:table-cell">{t('deadline')}</th>
                    <th className="px-5 py-3.5 font-semibold text-right">
                      {lang === 'ta' ? 'செயல்கள்' : lang === 'hi' ? 'कार्रवाई' : 'Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSchemes.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                        No schemes matched your search criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredSchemes.map((s) => {
                      const loc = localizeScheme(s);
                      const days = daysUntil(s.deadlineISO);
                      return (
                        <tr
                          key={s.id}
                          className="border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="px-5 py-3.5">
                            <p className="font-semibold text-slate-900 dark:text-white leading-snug">{loc.name}</p>
                            <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{loc.shortDescription}</p>
                          </td>
                          <td className="px-5 py-3.5 hidden sm:table-cell">
                            <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-royal-50 dark:bg-royal-900/30 text-royal-700 dark:text-royal-300">
                              {tCategory(s.category)}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 hidden md:table-cell text-xs text-slate-600 dark:text-slate-400">
                            {s.ministry}
                          </td>
                          <td className="px-5 py-3.5 hidden md:table-cell text-xs">
                            <span className={`font-medium ${days > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                              {days > 0 ? `${days} days left` : 'Closed'}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {s.applyUrl && (
                                <a
                                  href={s.applyUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-royal-600 transition-colors"
                                  title="Open Official Portal"
                                >
                                  <ExternalLink className="w-4 h-4" />
                                </a>
                              )}
                              <button
                                onClick={() => handleDeleteScheme(s.id)}
                                className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-600 transition-colors"
                                title="Delete Scheme"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 3: USERS & ACTIVITY */}
      {tab === 'users' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <div className="card overflow-hidden shadow-soft">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-base">Registered Citizens & Portal Activity</h3>
                <p className="text-xs text-slate-500 mt-0.5">Citizens registered for government welfare matching</p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                {usersList.length} Active Records
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-xs text-slate-500 bg-slate-50/50 dark:bg-slate-900/50">
                    <th className="px-5 py-3.5 font-semibold">Citizen Name</th>
                    <th className="px-5 py-3.5 font-semibold">Email</th>
                    <th className="px-5 py-3.5 font-semibold">State / Region</th>
                    <th className="px-5 py-3.5 font-semibold">Registered</th>
                    <th className="px-5 py-3.5 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList.map((u, i) => (
                    <tr
                      key={i}
                      className="border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-5 py-3.5 font-medium flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full gradient-btn text-white text-xs font-bold flex items-center justify-center">
                          {u.name[0]}
                        </div>
                        <span>{u.name}</span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 dark:text-slate-400 font-mono text-xs">
                        {u.email}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-400">
                        {u.state}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">
                        {u.joined}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Active
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {/* ADD NEW SCHEME MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl card p-6 sm:p-7 shadow-soft-lg max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl gradient-btn flex items-center justify-center text-white">
                    <Plus className="w-4 h-4" />
                  </div>
                  <h2 className="text-lg font-bold">Add New Government Scheme</h2>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveNewScheme} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Scheme Name *</label>
                  <input
                    type="text"
                    required
                    value={newScheme.name}
                    onChange={(e) => setNewScheme({ ...newScheme, name: e.target.value })}
                    placeholder="e.g. National Merit Scholarship Scheme"
                    className="input text-sm"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Ministry / Dept *</label>
                    <input
                      type="text"
                      required
                      value={newScheme.ministry}
                      onChange={(e) => setNewScheme({ ...newScheme, ministry: e.target.value })}
                      placeholder="e.g. Ministry of Education"
                      className="input text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">Category *</label>
                    <select
                      value={newScheme.category}
                      onChange={(e) => setNewScheme({ ...newScheme, category: e.target.value as SchemeCategory })}
                      className="input text-sm"
                    >
                      {['Scholarship', 'Farmer', 'Women Welfare', 'Startup', 'Education Loan', 'Senior Citizen', 'Health', 'Housing'].map(
                        (c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Brief Description *</label>
                  <textarea
                    required
                    rows={2}
                    value={newScheme.shortDescription}
                    onChange={(e) => setNewScheme({ ...newScheme, shortDescription: e.target.value })}
                    placeholder="Summary of benefits and scope..."
                    className="input text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Official Application Portal URL *</label>
                  <input
                    type="url"
                    required
                    value={newScheme.applyUrl}
                    onChange={(e) => setNewScheme({ ...newScheme, applyUrl: e.target.value })}
                    placeholder="https://scholarships.gov.in"
                    className="input text-sm"
                  />
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="btn-secondary text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary gradient-btn text-sm"
                  >
                    Save & Publish Scheme
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
