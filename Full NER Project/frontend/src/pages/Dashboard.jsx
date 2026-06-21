import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { FiFileText, FiUser, FiTag, FiZap, FiArrowRight, FiClock, FiTrendingUp, FiCheckCircle } from 'react-icons/fi';
import api from '../services/api';

const entityTypes = [
    { label: 'PER',   pct: 30, color: '#3b82f6' },
    { label: 'LAW',   pct: 25, color: '#f59e0b' },
    { label: 'DATE',  pct: 18, color: '#10b981' },
    { label: 'COURT', pct: 14, color: '#8b5cf6' },
    { label: 'ORG',   pct: 8,  color: '#ec4899' },
    { label: 'CASE',  pct: 5,  color: '#06b6d4' },
];

// Animated counter hook
const useCountUp = (target, duration = 1200) => {
    const [value, setValue] = useState(0);
    const ref = useRef(null);
    useEffect(() => {
        if (!ref.current) {
            ref.current = true;
            const start = performance.now();
            const step = (now) => {
                const progress = Math.min((now - start) / duration, 1);
                setValue(Math.floor(progress * target));
                if (progress < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
        }
    }, [target, duration]);
    return value;
};

const StatCard = ({ icon: Icon, label, value, isText }) => {
    const animatedValue = useCountUp(isText ? 0 : (typeof value === 'number' ? value : 0), 1000);

    return (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 flex items-start justify-between hover:border-blue-300 dark:hover:border-blue-800 transition-colors duration-200">
            <div>
                <p className="text-xs font-medium text-gray-500 dark:text-slate-400 mb-1.5">{label}</p>
                <p className="text-2xl font-bold font-display text-gray-900 dark:text-white">
                    {isText ? value : (typeof value === 'number' ? animatedValue : value)}
                </p>
            </div>
            <div className="w-10 h-10 bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center shrink-0">
                <Icon size={18} />
            </div>
        </div>
    );
};

const Dashboard = () => {
    const { t } = useTranslation();
    const { user } = useAuth();
    const [dashboardData, setDashboardData] = useState({ totalAnnotations: 0, entitiesFound: 0, recentActivity: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const response = await api.get('/user/dashboard');
                if (response.data.success) setDashboardData(response.data.data);
            } catch (err) {
                console.error('Failed to fetch dashboard data', err);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    const stats = [
        { icon: FiFileText, label: t('dashboard.totalAnnotations'), value: dashboardData.totalAnnotations },
        { icon: FiTag,      label: t('dashboard.entitiesFound'),    value: dashboardData.entitiesFound },
        { icon: FiUser,     label: t('dashboard.accountType'),      value: user?.role === 'super_admin' ? t('dashboard.superAdmin', 'Super Admin') : user?.role === 'admin' ? t('dashboard.admin') : t('dashboard.user'), isText: true },
    ];

    const quickActions = [
        { to: '/ner',        icon: FiZap,      label: t('nav.ner'),       desc: t('dashboard.nerDesc'),  color: 'from-blue-500 to-blue-600' },
        { to: '/pdf-marker', icon: FiFileText, label: t('nav.pdfMarker'), desc: t('dashboard.pdfDesc'),  color: 'from-violet-500 to-violet-600' },
    ];

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950">

            {/* Header */}
            <div className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800">
                <div className="container mx-auto px-4 sm:px-6 lg:px-14 py-5 md:py-8">
                    <p className="text-xs font-semibold tracking-widest text-blue-600 dark:text-blue-400 uppercase mb-1">
                        {t('dashboard.title')}
                    </p>
                    <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-1">
                        {t('dashboard.welcome')}{' '}
                        <span className="gradient-text">{user?.name || user?.email}</span>
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-slate-400">{t('dashboard.subtitle')}</p>
                </div>
            </div>

            <div className="container mx-auto px-4 sm:px-6 lg:px-14 py-5 md:py-8">

                {/* Stats */}
                {loading ? (
                    <div className="grid md:grid-cols-3 gap-4 md:gap-6 mb-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 h-24 animate-pulse" />
                        ))}
                    </div>
                ) : (
                    <div className="grid md:grid-cols-3 gap-4 md:gap-6 mb-6">
                        {stats.map((stat, i) => (
                            <StatCard key={i} {...stat} />
                        ))}
                    </div>
                )}

                {/* Quick Actions */}
                <div className="grid sm:grid-cols-2 gap-4 md:gap-6 mb-6">
                    {quickActions.map((action, i) => (
                        <Link
                            key={i}
                            to={action.to}
                            className="group flex items-center gap-4 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 rounded-2xl p-5 transition-all duration-200 hover:shadow-md hover:shadow-black/5"
                        >
                            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center shrink-0 shadow-lg transition-transform duration-200 group-hover:scale-105`}>
                                <action.icon size={18} className="text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-gray-900 dark:text-white text-sm">{action.label}</p>
                                <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5 truncate">{action.desc}</p>
                            </div>
                            <FiArrowRight size={16} className="text-gray-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors shrink-0" />
                        </Link>
                    ))}
                </div>

                {/* Main grid */}
                <div className="grid lg:grid-cols-3 gap-6">

                    {/* Recent Activity */}
                    <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                        <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-800 flex items-center gap-2">
                            <FiClock size={15} className="text-gray-400 dark:text-slate-500" />
                            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
                                {t('dashboard.recentActivity')}
                            </h2>
                        </div>
                        <div className="p-10 flex flex-col items-center justify-center text-center">
                            <div className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-slate-800 flex items-center justify-center mb-3">
                                <FiFileText size={20} className="text-gray-400 dark:text-slate-500" />
                            </div>
                            <p className="text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                                {t('dashboard.noActivity')}
                            </p>
                            <Link to="/ner" className="text-xs text-blue-600 dark:text-blue-400 hover:underline mt-1">
                                {t('nav.ner')} →
                            </Link>
                        </div>
                    </div>

                    {/* Entity Distribution */}
                    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                        <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-800">
                            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
                                {t('dashboard.entityDistribution')}
                            </h2>
                            <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">{t('dashboard.chartNote')}</p>
                        </div>
                        <div className="p-5 space-y-4">
                            {entityTypes.map((type, i) => (
                                <div key={i}>
                                    <div className="flex justify-between text-xs mb-1.5">
                                        <span className="font-semibold" style={{ color: type.color }}>{type.label}</span>
                                        <span className="text-gray-400 dark:text-slate-500">{type.pct}%</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                        <div
                                            className="h-full rounded-full transition-all duration-1000"
                                            style={{ width: `${type.pct}%`, backgroundColor: type.color }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Model Performance Tracking */}
                    {user?.role === 'super_admin' && (
                        <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden mt-2">
                            <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <FiTrendingUp size={15} className="text-gray-400 dark:text-slate-500" />
                                    <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
                                        {t('dashboard.modelAccuracy')}
                                    </h2>
                                </div>
                            </div>
                            <div className="p-8">
                                <div className="flex items-end justify-center gap-6 h-56 w-full max-w-2xl mx-auto">
                                    {[
                                        { version: 'V1', f1: 68, color: 'bg-slate-300 dark:bg-slate-700' },
                                        { version: 'V2', f1: 90, color: 'bg-blue-400 dark:bg-blue-600' },
                                        { version: 'V3', f1: 94, color: 'bg-indigo-500 dark:bg-indigo-600' },
                                        { version: 'V4', f1: 97, color: 'bg-violet-600 dark:bg-violet-500' },
                                    ].map((m, i) => (
                                        <div key={i} className="flex-1 max-w-[80px] flex flex-col items-center gap-3 group h-full">
                                            <div className="w-full h-full flex items-end justify-center relative">
                                                <span className="absolute -top-7 text-xs font-bold text-gray-700 dark:text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                                    {m.f1}%
                                                </span>
                                                <div 
                                                    className={`w-full rounded-t-lg transition-all duration-700 group-hover:brightness-110 ${m.color}`}
                                                    style={{ height: `${m.f1}%` }}
                                                ></div>
                                            </div>
                                            <span className="text-xs font-semibold text-gray-600 dark:text-slate-400">{m.version}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default Dashboard;
