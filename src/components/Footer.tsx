import { Link } from 'react-router-dom';
import { Sparkles, Heart } from 'lucide-react';
import { useApp } from '@/store/AppContext';

export default function Footer() {
  const { t, tCategory } = useApp();

  const categories = [
    'Scholarship',
    'Farmer',
    'Women Welfare',
    'Startup',
  ];

  return (
    <footer className="mt-20 border-t border-slate-200/70 dark:border-slate-800 bg-white/60 dark:bg-slate-950/60 backdrop-blur">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-2xl gradient-btn flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="font-semibold text-lg">
                {t('brandPart1')}<span className="gradient-text">{t('brandPart2')}</span>
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
              {t('findSub')}
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">{t('navigate')}</h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/" className="hover:text-royal-600 dark:hover:text-royal-400 transition-colors">{t('home')}</Link></li>
              <li><Link to="/chat" className="hover:text-royal-600 dark:hover:text-royal-400 transition-colors">{t('chat')}</Link></li>
              <li><Link to="/browse" className="hover:text-royal-600 dark:hover:text-royal-400 transition-colors">{t('browseAllSchemes')}</Link></li>
              <li><Link to="/recommend" className="hover:text-royal-600 dark:hover:text-royal-400 transition-colors">{t('personalisedRecommendation')}</Link></li>
              <li><Link to="/dashboard" className="hover:text-royal-600 dark:hover:text-royal-400 transition-colors">{t('dashboard')}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">{t('colCategory')}</h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {categories.map((cat) => (
                <li key={cat}>
                  <Link to="/browse" className="hover:text-royal-600 dark:hover:text-royal-400 transition-colors">
                    {tCategory(cat)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-slate-200/70 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-3 text-sm text-slate-500">
          <p>© {new Date().getFullYear()} {t('brandPart1')}{t('brandPart2')}. {t('demoNotice')}</p>
          <p className="flex items-center gap-1.5">
            {t('builtWith')}
          </p>
        </div>
      </div>
    </footer>
  );
}
