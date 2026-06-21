import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import LanguageSwitcher from './LanguageSwitcher';
import { FiMenu, FiX, FiLogOut, FiUser, FiShield, FiSun, FiMoon, FiSearch } from 'react-icons/fi';
import { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';

const Navbar = () => {
    const { t } = useTranslation();
    const { isAuthenticated, isAdmin, logout, user } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [feedbackBadge, setFeedbackBadge] = useState(0);
    const location = useLocation();

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 16);
        window.addEventListener('scroll', onScroll);
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Poll pending feedback count for admins
    useEffect(() => {
        if (!isAdmin) return;
        const fetchBadge = async () => {
            try {
                const res = await api.get('/feedback/count');
                if (res.data.success) setFeedbackBadge(res.data.pendingCount);
            } catch { }
        };
        fetchBadge();
        const interval = setInterval(fetchBadge, 60000); // refresh every 60s
        return () => clearInterval(interval);
    }, [isAdmin]);

    useEffect(() => {
        setMobileMenuOpen(false);
    }, [location.pathname]);

    const handleLogout = async () => {
        await logout();
        setMobileMenuOpen(false);
    };

    const isActive = (path) => location.pathname === path;

    const NavLink = ({ to, children, highlight }) => (
        <Link
            to={to}
            className={`relative flex items-center h-14 whitespace-nowrap text-sm font-medium transition-colors duration-200 ${highlight
                ? 'text-indigo-600 dark:text-indigo-400'
                : isActive(to)
                    ? 'text-gray-900 dark:text-white'
                    : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white'
                }`}
        >
            {children}
            {(isActive(to) || highlight) && (
                <motion.span
                    layoutId="nav-underline"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500 rounded-full"
                />
            )}
        </Link>
    );

    return (
        <nav
            className={`sticky top-0 z-50 transition-all duration-300 w-full ${scrolled
                ? 'bg-white/90 dark:bg-slate-950/90 backdrop-blur-md shadow-sm shadow-black/5 border-b border-gray-200/80 dark:border-slate-800/80'
                : 'bg-white dark:bg-slate-950 border-b border-gray-200 dark:border-slate-800'
                }`}
        >
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-14">

                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2.5 shrink-0">
                        <div className="w-7 h-7 rounded-full bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center shadow-sm">
                            <span className="text-indigo-700 dark:text-indigo-400 font-bold text-base leading-none font-display">ق</span>
                        </div>
                        <span className="text-sm font-bold tracking-tight font-display">
                            <span className="text-indigo-700 dark:text-indigo-300">Qa</span><span className="text-amber-500">nun</span>
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-3 lg:gap-6">
                        {!isAuthenticated && <NavLink to="/">{t('nav.home')}</NavLink>}

                        {isAuthenticated && (
                            <>
                                <NavLink to="/ner">{t('nav.ner')}</NavLink>
                                <NavLink to="/pdf-marker">{t('nav.pdfMarker')}</NavLink>
                                <NavLink to="/search">
                                    <span className="flex items-center gap-1.5">
                                        <FiSearch size={12} />
                                        {t('nav.search')}
                                    </span>
                                </NavLink>
                                <NavLink to="/dashboard">{t('nav.dashboard')}</NavLink>
                                {isAdmin && (
                                    <NavLink to="/admin">
                                        <span className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 relative">
                                            <FiShield size={12} />
                                            {t('nav.adminPanel')}
                                            {feedbackBadge > 0 && (
                                                <span className="inline-flex items-center justify-center w-4 h-4 text-[9px] font-bold bg-red-500 text-white rounded-full">
                                                    {feedbackBadge > 9 ? '9+' : feedbackBadge}
                                                </span>
                                            )}
                                        </span>
                                    </NavLink>
                                )}
                            </>
                        )}
                    </div>

                    {/* Right side actions */}
                    <div className="hidden md:flex items-center gap-2 lg:gap-3">
                        <button
                            onClick={toggleTheme}
                            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition-all duration-200"
                            title={theme === 'dark' ? t('theme.light') : t('theme.dark')}
                        >
                            {theme === 'dark' ? <FiSun size={16} /> : <FiMoon size={16} />}
                        </button>

                        <LanguageSwitcher />

                        {isAuthenticated ? (
                            <div className="flex items-center gap-2 pl-2 border-l border-gray-200 dark:border-slate-800">
                                <Link
                                    to="/profile"
                                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-all duration-200 max-w-[130px]"
                                >
                                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center shrink-0">
                                        <FiUser size={11} className="text-white" />
                                    </div>
                                    <span className="text-sm font-medium text-gray-700 dark:text-slate-300 truncate">
                                        {user?.name || user?.email}
                                    </span>
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200"
                                    title={t('nav.signOut')}
                                >
                                    <FiLogOut size={15} />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 pl-2 border-l border-gray-200 dark:border-slate-800">
                                <Link
                                    to="/signin"
                                    className="text-sm font-medium text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-all duration-200"
                                >
                                    {t('nav.signIn')}
                                </Link>
                                <Link
                                    to="/signup"
                                    className="text-sm font-semibold px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm shadow-indigo-600/20 transition-all duration-200 hover:shadow-indigo-600/30 hover:shadow-md"
                                >
                                    {t('nav.signUp')}
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile toggle */}
                    <div className="md:hidden flex items-center gap-2">
                        <button
                            onClick={toggleTheme}
                            className="w-9 h-9 flex items-center justify-center rounded-lg text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-all"
                        >
                            {theme === 'dark' ? <FiSun size={17} /> : <FiMoon size={17} />}
                        </button>
                        <button
                            className="w-9 h-9 flex items-center justify-center rounded-lg text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-all"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        >
                            {mobileMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="md:hidden bg-white dark:bg-slate-950 border-t border-gray-200 dark:border-slate-800 overflow-hidden"
                    >
                        <div className="container mx-auto px-5 py-4 space-y-1">
                            {!isAuthenticated && (
                                <Link to="/" className={`flex items-center h-10 px-3 rounded-lg text-sm font-medium transition-colors ${isActive('/') ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800'}`}>
                                    {t('nav.home')}
                                </Link>
                            )}
                            {isAuthenticated && (
                                <>
                                    <Link to="/ner" className="flex items-center h-10 px-3 rounded-lg text-sm font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors">
                                        {t('nav.ner')}
                                    </Link>
                                    <Link to="/pdf-marker" className="flex items-center h-10 px-3 rounded-lg text-sm font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors">
                                        {t('nav.pdfMarker')}
                                    </Link>
                                    <Link to="/search" className="flex items-center gap-2 h-10 px-3 rounded-lg text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors">
                                        <FiSearch /> {t('nav.search')}
                                    </Link>
                                    <Link to="/dashboard" className={`flex items-center h-10 px-3 rounded-lg text-sm font-medium transition-colors ${isActive('/dashboard') ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800'}`}>
                                        {t('nav.dashboard')}
                                    </Link>
                                    {isAdmin && (
                                        <Link to="/admin" className="flex items-center gap-2 h-10 px-3 rounded-lg text-sm font-medium text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors">
                                            <FiShield size={13} /> {t('nav.adminPanel')}
                                        </Link>
                                    )}
                                    <Link to="/profile" className={`flex items-center h-10 px-3 rounded-lg text-sm font-medium transition-colors ${isActive('/profile') ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800'}`}>
                                        {t('nav.profile') || 'Profile'}
                                    </Link>
                                </>
                            )}

                            <div className="pt-2">
                                <LanguageSwitcher />
                            </div>

                            <div className="pt-2 border-t border-gray-100 dark:border-slate-800">
                                {isAuthenticated ? (
                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center justify-center gap-2 h-10 px-4 rounded-lg text-sm font-medium text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                                    >
                                        <FiLogOut size={14} /> {t('nav.signOut')}
                                    </button>
                                ) : (
                                    <div className="flex gap-2">
                                        <Link to="/signin" className="flex-1 flex items-center justify-center h-10 rounded-lg text-sm font-medium border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                                            {t('nav.signIn')}
                                        </Link>
                                        <Link to="/signup" className="flex-1 flex items-center justify-center h-10 rounded-lg text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors">
                                            {t('nav.signUp')}
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navbar;
