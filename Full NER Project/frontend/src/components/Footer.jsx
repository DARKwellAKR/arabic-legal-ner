import { FiMail, FiPhone, FiMapPin, FiGithub, FiArrowUpRight, FiZap } from 'react-icons/fi';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Footer = () => {
    const year = new Date().getFullYear();
    const { t, i18n } = useTranslation();
    const isRtl = i18n.language === 'ar';
    const location = useLocation();

    if (location.pathname === '/signin' || location.pathname === '/signup') {
        return null;
    }

    const quickLinks = [
        { to: '/', label: t('footer.home') },
        { to: '/signin', label: t('footer.signIn') },
        { to: '/signup', label: t('footer.signUp') },
        { to: '/dashboard', label: t('footer.dashboard') },
    ];

    const contacts = [
        { icon: FiMail, text: 'support@university.edu.tn', dir: 'ltr' },
        { icon: FiPhone, text: '+216 71 123 456', dir: 'ltr' },
        { icon: FiMapPin, text: 'Monastir, Tunisie', dir: 'auto' },
    ];

    return (
        <footer className="bg-white dark:bg-slate-950 border-t border-gray-100 dark:border-slate-800">
            <div className="container mx-auto px-4 sm:px-6 lg:px-14 pt-8 md:pt-12 pb-6 md:pb-8">
                <div
                    className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-10"
                    dir={isRtl ? 'rtl' : 'ltr'}
                >
                    {/* Brand */}
                    <div className="md:col-span-5">
                        <Link to="/" className="flex items-center gap-2.5 mb-4 w-fit">
                            <div className="w-7 h-7 rounded-full bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center shadow-sm">
                                <span className="text-indigo-700 dark:text-indigo-400 font-bold text-base leading-none" style={{ fontFamily: 'serif' }}>ق</span>
                            </div>
                            <span className="font-display font-bold text-gray-900 dark:text-white text-base">
                                <span className="text-indigo-700 dark:text-indigo-300">Qa</span><span className="text-amber-500">nun</span>
                            </span>
                        </Link>
                        <p className="text-sm text-gray-500 dark:text-slate-400 leading-relaxed max-w-xs">
                            {t('footer.desc')}
                        </p>
                        <p className="text-xs text-gray-400 dark:text-slate-500 mt-3 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            {t('footer.poweredBy')}
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div className="md:col-span-3">
                        <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-widest mb-4">
                            {t('footer.quickLinks')}
                        </h4>
                        <ul className="space-y-2.5">
                            {quickLinks.map((link) => (
                                <li key={link.to}>
                                    <Link
                                        to={link.to}
                                        className="group flex items-center gap-1.5 text-sm text-gray-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200"
                                    >
                                        <FiArrowUpRight
                                            size={12}
                                            className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                                        />
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact */}
                    <div className="md:col-span-4">
                        <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-widest mb-4">
                            {t('footer.contactUs')}
                        </h4>
                        <ul className="space-y-3">
                            {contacts.map(({ icon: Icon, text, dir }, i) => (
                                <li key={i} className="flex items-center gap-3">
                                    <span className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                                        <Icon size={13} className="text-gray-500 dark:text-slate-400" />
                                    </span>
                                    <span className="text-sm text-gray-500 dark:text-slate-400" dir={dir}>
                                        {text}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Bottom bar */}
                <div className="border-t border-gray-100 dark:border-slate-800 pt-5 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <p className="text-xs text-gray-400 dark:text-slate-500" dir={isRtl ? 'rtl' : 'ltr'}>
                        © {year} {t('footer.copyright')}
                    </p>
                    <div className="flex items-center gap-5">
                        <Link
                            to="/privacy"
                            className="text-xs text-gray-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                            dir={isRtl ? 'rtl' : 'ltr'}
                        >
                            {t('footer.privacy')}
                        </Link>
                        <Link
                            to="/terms"
                            className="text-xs text-gray-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                            dir={isRtl ? 'rtl' : 'ltr'}
                        >
                            {t('footer.terms')}
                        </Link>
                        <a
                            href="https://github.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 dark:text-slate-500 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition-all duration-200"
                        >
                            <FiGithub size={14} />
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
