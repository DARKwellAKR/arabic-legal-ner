import { useTranslation } from 'react-i18next';
import { FiUsers, FiUserCheck, FiUserX, FiFileText, FiDatabase, FiActivity } from 'react-icons/fi';
import { ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const ENTITY_COLORS_MAP = {
    PER: '#3b82f6', ORG: '#10b981', LOC: '#8b5cf6', DATE: '#f59e0b',
    LAW: '#ef4444', LEGAL_ACTION: '#f97316', LEGAL_DOC: '#ec4899', CASE_NUM: '#6366f1',
    COURT: '#0ea5e9', CASE: '#f43f5e'
};
const ENTITY_LABELS_MAP = {
    PER: 'Person', ORG: ' Organisation ', LOC: 'Location', DATE: 'Date',
    LAW: 'LAW', LEGAL_ACTION: 'Legal Action', LEGAL_DOC: 'Legal Doc', CASE_NUM: 'Case Number',
    COURT: 'Court', CASE: 'Case'
};

export default function AdminOverviewTab({ stats, users, adminCount, userCount, statsLoading }) {
    const { t } = useTranslation();

    const topStats = [
        { icon: FiUsers, label: t('admin.totalUsersLabel'), value: stats?.totalUsers ?? users.length, sub: t('admin.totalUsersSub'), color: 'from-blue-500 to-blue-600', shadow: 'shadow-blue-500/20' },
        { icon: FiUserCheck, label: t('admin.adminsLabel'), value: stats?.adminCount ?? adminCount, sub: t('admin.adminsSub'), color: 'from-violet-500 to-violet-600', shadow: 'shadow-violet-500/20' },
        { icon: FiUserX, label: t('admin.regularUsersLabel'), value: stats?.userCount ?? userCount, sub: t('admin.regularUsersSub'), color: 'from-slate-500 to-slate-600', shadow: 'shadow-slate-500/20' },
        { icon: FiFileText, label: t('admin.totalAnnotations'), value: stats?.totalAnnotations ?? '-', sub: t('admin.savedTrainingData'), color: 'from-emerald-500 to-emerald-600', shadow: 'shadow-emerald-500/20' },
    ];

    const pieData = stats?.entityBreakdown?.map(e => ({
        name: ENTITY_LABELS_MAP[e._id] || e._id,
        value: e.count,
        color: ENTITY_COLORS_MAP[e._id] || '#94a3b8'
    })) || [];

    const barData = stats?.monthlyData || [];

    return (
        <div className="space-y-6">
            {/* Stats cards */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {topStats.map((s, i) => (
                    <div key={i} className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 flex items-start justify-between">
                        <div>
                            <p className="text-xs text-gray-500 dark:text-slate-400 mb-1">{s.sub}</p>
                            <p className="text-2xl font-bold font-display text-gray-900 dark:text-white">{s.value}</p>
                            <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5">{s.label}</p>
                        </div>
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} shadow-lg ${s.shadow} flex items-center justify-center shrink-0`}>
                            <s.icon size={18} className="text-white" />
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-6">

                {/* Entity Breakdown Pie */}
                <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
                    <h2 className="text-sm font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                        <FiDatabase size={14} className="text-blue-500" /> {t('admin.entityDistribution')}
                        {statsLoading && <span className="text-xs text-gray-400 font-normal">(loading…)</span>}
                    </h2>
                    {pieData.length > 0 ? (
                        <div className="flex items-center gap-6">
                            <div className="h-48 w-48 shrink-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={pieData} dataKey="value" innerRadius={40} outerRadius={70} paddingAngle={2}>
                                            {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                                        </Pie>
                                        <Tooltip formatter={(v, n) => [`${v} entities`, n]} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="space-y-2 flex-1">
                                {pieData.map((e, i) => (
                                    <div key={i} className="flex items-center justify-between text-sm">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2.5 h-2.5 rounded-full" style={{ background: e.color }} />
                                            <span className="text-gray-700 dark:text-slate-300">{e.name}</span>
                                        </div>
                                        <span className="font-mono font-bold text-gray-900 dark:text-white">{e.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="h-48 flex flex-col items-center justify-center text-gray-400 text-sm gap-2">
                            <FiDatabase size={28} className="opacity-30" />
                            <p>{t('admin.noAnnotationData')}</p>
                            <p className="text-xs">{t('admin.startBySaving')}</p>
                        </div>
                    )}
                </div>

                {/* Monthly Annotation Bar Chart */}
                <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
                    <h2 className="text-sm font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                        <FiActivity size={14} className="text-emerald-500" /> {t('admin.annotationActivity')}
                        {statsLoading && <span className="text-xs text-gray-400 font-normal">(loading…)</span>}
                    </h2>
                    {barData.length > 0 ? (
                        <div className="h-56 mt-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorAnn" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} dy={10} />
                                    <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} allowDecimals={false} dx={-10} />
                                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }} />
                                    <Area type="monotone" dataKey="annotations" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorAnn)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="h-48 flex flex-col items-center justify-center text-gray-400 text-sm gap-2">
                            <FiActivity size={28} className="opacity-30" />
                            <p>{t('admin.noActivityData')}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
