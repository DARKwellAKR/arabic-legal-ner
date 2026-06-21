import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiArrowRight, FiCheck, FiDatabase, FiCpu, FiShield, FiZap, FiFileText, FiUsers } from 'react-icons/fi';

// Entity tag chip — shows a mock highlighted entity the way the NER tool would display it
const EntityChip = ({ label, type, color }) => (
    <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold"
        style={{ backgroundColor: color + '22', color: color, border: `1px solid ${color}44` }}
    >
        <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ backgroundColor: color }}
        />
        {label}
        <span className="text-[10px] opacity-60 font-mono">{type}</span>
    </span>
);

const Home = () => {
    const { t, i18n } = useTranslation();
    const isRtl = i18n.language === 'ar';

    const features = [
        {
            icon: FiDatabase,
            title: t('features.accTitle'),
            desc: t('features.accDesc'),
            gradient: 'from-blue-500 to-blue-600',
            glow: 'shadow-blue-500/20',
        },
        {
            icon: FiCpu,
            title: t('features.speedTitle'),
            desc: t('features.speedDesc'),
            gradient: 'from-violet-500 to-violet-600',
            glow: 'shadow-violet-500/20',
        },
        {
            icon: FiShield,
            title: t('features.secTitle'),
            desc: t('features.secDesc'),
            gradient: 'from-emerald-500 to-emerald-600',
            glow: 'shadow-emerald-500/20',
        },
    ];

    const stats = [
        { icon: FiFileText, value: '100+', label: 'Documents Analyzed' },
        { icon: FiZap, value: '8', label: 'Entity Types' },
        { icon: FiUsers, value: '1', label: 'Languages' },
    ];

    const showcaseItems = [
        t('showcase.item1'),
        t('showcase.item2'),
        t('showcase.item3'),
        t('showcase.item4'),
    ];

    return (
        <div
            className="bg-white dark:bg-slate-950 text-gray-900 dark:text-white"
            dir={isRtl ? 'rtl' : 'ltr'}
        >

            {/* ── HERO ─────────────────────────────────────────────────── */}
            <section className="relative overflow-hidden min-h-[calc(100vh-56px)] flex flex-col justify-center">
                {/* Mesh gradient background */}
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-blue-500/10 dark:bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2" />
                    <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-violet-500/10 dark:bg-violet-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
                </div>

                <div className="relative container mx-auto px-4 md:px-5 lg:px-14 pt-12 pb-10 md:pt-24 md:pb-20">
                    <div className="max-w-3xl mx-auto text-center">

                        {/* Badge */}
                        <div className="animate-fade-in-up inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border border-blue-200/60 dark:border-blue-800/60 mb-6 md:mb-8 shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                            {t('hero.badge')}
                        </div>

                        {/* Headline */}
                        <h1 className="animate-fade-in-up-delay-1 font-display text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight mb-6">
                            {t('hero.title1')}
                            <span className="gradient-text"> {t('hero.titleGradient')} </span>
                            {t('hero.title2')}
                        </h1>

                        {/* Subtitle */}
                        <p className="animate-fade-in-up-delay-2 text-lg md:text-xl text-gray-500 dark:text-slate-400 mb-8 md:mb-10 leading-relaxed max-w-2xl mx-auto">
                            {t('hero.subtitle')}
                        </p>

                        {/* CTAs */}
                        <div className="animate-fade-in-up-delay-3 flex flex-col sm:flex-row items-center justify-center gap-3">
                            <Link to="/signup">
                                <button className="group flex items-center gap-2.5 px-7 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-base shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5">
                                    {t('hero.startFree')}
                                    <FiArrowRight className={`transition-transform duration-200 group-hover:translate-x-0.5 ${isRtl ? 'rotate-180' : ''}`} />
                                </button>
                            </Link>
                            <Link to="/signin">
                                <button className="flex items-center gap-2 px-7 py-3.5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 hover:border-gray-300 dark:hover:border-slate-600 text-gray-700 dark:text-slate-300 rounded-xl font-semibold text-base transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md shadow-sm">
                                    {t('hero.login')}
                                </button>
                            </Link>
                        </div>
                    </div>

                    {/* Entity preview strip */}
                    <div className="animate-fade-in-up-delay-4 mt-10 md:mt-16 max-w-2xl mx-auto">
                        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-xl shadow-black/5 dark:shadow-black/20 overflow-hidden">
                            <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-800 flex items-center gap-2">
                                <div className="flex gap-1.5">
                                    <div className="w-3 h-3 rounded-full bg-red-400" />
                                    <div className="w-3 h-3 rounded-full bg-amber-400" />
                                    <div className="w-3 h-3 rounded-full bg-emerald-400" />
                                </div>
                                <span className="text-xs text-gray-400 dark:text-slate-500 mx-auto font-mono">LegalNER — Live Preview</span>
                            </div>
                            <div className="p-6 text-base leading-8 text-gray-700 dark:text-slate-300 font-medium" dir="rtl">
                                {t('showcase.mock1_1')}
                                <EntityChip label={t('showcase.mock1_2')} type="PER" color="#3b82f6" />
                                {' '}{t('showcase.mock1_3')}{' '}
                                <EntityChip label={t('showcase.mock1_4')} type="COURT" color="#8b5cf6" />
                                .{' '}
                                {t('showcase.mock2_1')}
                                <EntityChip label={t('showcase.mock2_2')} type="LAW" color="#f59e0b" />
                                {' '}{t('showcase.mock2_3')}{' '}
                                <EntityChip label={t('showcase.mock2_4')} type="DATE" color="#10b981" />
                                .{' '}
                                {t('showcase.mock3_1')}
                                <EntityChip label={t('showcase.mock3_2')} type="CASE" color="#06b6d4" />
                                .
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── STATS STRIP ──────────────────────────────────────────── */}
            <section className="border-y border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900/50">
                <div className="container mx-auto px-4 md:px-5 lg:px-14 py-6 md:py-10">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 md:gap-8 max-w-2xl mx-auto text-center">
                        {stats.map((s, i) => (
                            <div key={i} className="flex flex-col items-center gap-1">
                                <span className="text-3xl font-bold font-display gradient-text">{s.value}</span>
                                <span className="text-sm text-gray-500 dark:text-slate-400">{s.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── FEATURES ─────────────────────────────────────────────── */}
            <section className="py-12 md:py-24 bg-white dark:bg-slate-950">
                <div className="container mx-auto px-4 md:px-5 lg:px-14 max-w-5xl">

                    <div className="text-center mb-10 md:mb-14">
                        <p className="text-xs font-semibold tracking-widest text-blue-600 dark:text-blue-400 uppercase mb-3">
                            {t('features.whyPlatform')}
                        </p>
                        <h2 className="font-display text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
                            {t('features.title')}
                        </h2>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                        {features.map((f, i) => (
                            <div
                                key={i}
                                className="group relative bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-black/5 dark:hover:shadow-black/20 hover:border-gray-300 dark:hover:border-slate-700"
                            >
                                <div
                                    className={`w-11 h-11 rounded-xl bg-gradient-to-br ${f.gradient} shadow-lg ${f.glow} flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110`}
                                >
                                    <f.icon size={20} className="text-white" />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{f.title}</h3>
                                <p className="text-base text-gray-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── SHOWCASE ─────────────────────────────────────────────── */}
            <section className="py-12 md:py-24 bg-gray-50 dark:bg-slate-900/50">
                <div className="container mx-auto px-4 md:px-5 lg:px-14 max-w-5xl">
                    <div className="grid md:grid-cols-2 gap-10 md:gap-14 items-center">

                        {/* Text side */}
                        <div>
                            <p className="text-xs font-semibold tracking-widest text-blue-600 dark:text-blue-400 uppercase mb-3">
                                {t('showcase.badge')}
                            </p>
                            <h2 className="font-display text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-5 leading-snug">
                                {t('showcase.title1')}
                                <span className="gradient-text"> {t('showcase.title2')} </span>
                                {t('showcase.title3')}
                            </h2>
                            <p className="text-lg text-gray-500 dark:text-slate-400 mb-7 leading-relaxed">
                                {t('showcase.desc')}
                            </p>
                            <ul className="space-y-3">
                                {showcaseItems.map((item, i) => (
                                    <li key={i} className="flex items-center gap-3 text-gray-700 dark:text-slate-300 text-base">
                                        <span className="w-5 h-5 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                                            <FiCheck size={12} />
                                        </span>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Card side */}
                        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm">
                            <div className="flex flex-wrap gap-2 mb-6">
                                {[
                                    { label: 'PER', color: '#3b82f6' },
                                    { label: 'LAW', color: '#f59e0b' },
                                    { label: 'DATE', color: '#10b981' },
                                    { label: 'COURT', color: '#8b5cf6' },
                                    { label: 'ORG', color: '#ec4899' },
                                    { label: 'CASE', color: '#06b6d4' },
                                ].map((e) => (
                                    <span
                                        key={e.label}
                                        className="px-3 py-1 rounded-lg text-xs font-bold"
                                        style={{
                                            backgroundColor: e.color + '18',
                                            color: e.color,
                                            border: `1px solid ${e.color}33`,
                                        }}
                                    >
                                        {e.label}
                                    </span>
                                ))}
                            </div>
                            <p className="text-base text-gray-500 dark:text-slate-400 leading-relaxed mb-6">
                                {t('showcase.desc')}
                            </p>
                            <Link to="/signup">
                                <button className="w-full py-3 bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white rounded-xl font-semibold text-sm shadow-lg shadow-blue-600/20 transition-all duration-200 hover:shadow-blue-600/40 hover:shadow-xl hover:-translate-y-0.5">
                                    {t('hero.startFree')}
                                </button>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── CTA SECTION ──────────────────────────────────────────── */}
            <section className="py-12 md:py-24 bg-white dark:bg-slate-950">
                <div className="container mx-auto px-4 md:px-5 lg:px-14 max-w-3xl text-center">
                    <div className="relative bg-gradient-to-br from-blue-600 to-violet-600 rounded-3xl p-8 md:p-12 overflow-hidden shadow-2xl shadow-blue-600/20">
                        {/* subtle noise texture */}
                        <div className="absolute inset-0 opacity-10"
                            style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }}
                        />
                        <h2 className="relative font-display text-4xl md:text-5xl font-bold text-white mb-4">
                            {t('cta.title')}
                        </h2>
                        <p className="relative text-blue-100 text-lg md:text-xl mb-8 leading-relaxed">
                            {t('cta.desc')}
                        </p>
                        <div className="relative flex flex-col sm:flex-row items-center justify-center gap-3">
                            <Link to="/signup">
                                <button className="px-7 py-3 bg-white text-blue-600 font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5 text-sm">
                                    {t('cta.createFree')}
                                </button>
                            </Link>
                            <Link to="/signin">
                                <button className="px-7 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl border border-white/20 transition-all duration-200 hover:-translate-y-0.5 text-sm">
                                    {t('cta.login')}
                                </button>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

        </div>
    );
};

export default Home;
