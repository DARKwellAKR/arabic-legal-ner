import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight, FiZap } from 'react-icons/fi';

const entityTags = [
    { label: 'محكمة الاستئناف', type: 'COURT', color: '#8b5cf6' },
    { label: 'المحامي إبراهيم', type: 'PER', color: '#3b82f6' },
    { label: 'الفصل 23', type: 'LAW', color: '#f59e0b' },
    { label: '15 مارس 2024', type: 'DATE', color: '#10b981' },
    { label: 'القضية 2024/873', type: 'CASE', color: '#06b6d4' },
];

const SignIn = () => {
    const { t } = useTranslation();
    const { login } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => { window.scrollTo(0, 0); }, []);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        const result = await login(formData.email, formData.password);
        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.message);
            setLoading(false);
        }
    };

    return (
        <div className="flex-1 w-full min-h-[calc(100vh-56px)] flex items-center justify-center py-6 sm:py-12 bg-gray-50 dark:bg-[#0a0a0c] p-4 sm:p-8 relative overflow-x-hidden">
            {/* Background ambient light */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-600/10 dark:bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />

            {/* Main Card container */}
            <div className="w-full max-w-[1040px] flex flex-col-reverse lg:flex-row rounded-[2rem] overflow-hidden shadow-2xl bg-white dark:bg-[#0f1115] border border-gray-200 dark:border-white/5 relative z-10">
                
                {/* ── FORM PANEL ────────────────────────────────── */}
                <div className="flex-1 flex flex-col justify-center p-8 sm:p-12 lg:p-16 lg:w-1/2">
                    {/* Logo Mobile */}
                    <Link to="/" className="flex lg:hidden items-center gap-2 mb-8 w-fit">
                        <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center shadow-sm">
                            <span className="text-indigo-700 dark:text-indigo-400 font-bold text-lg leading-none" style={{ fontFamily: 'serif' }}>ق</span>
                        </div>
                    </Link>

                    {/* Header */}
                    <div className="mb-10">
                        <h1 className="font-display text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white tracking-tight mb-2">
                            {t('auth.login') || 'Sign In'}
                        </h1>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="mb-6 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm flex items-start gap-2">
                            <span className="shrink-0 mt-0.5">⚠️</span>
                            {error}
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Email */}
                        <div>
                            <label className="block text-sm font-semibold tracking-wide text-gray-500 dark:text-gray-400 mb-2 uppercase">
                                {t('auth.email') || 'User Name'}
                            </label>
                            <div className="relative group">
                                <FiMail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter your email"
                                    dir="ltr"
                                    className="w-full bg-transparent border border-gray-300 dark:border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-base md:text-lg text-gray-900 dark:text-white focus:outline-none focus:border-blue-500 dark:focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-gray-400 dark:placeholder:text-gray-600"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-semibold tracking-wide text-gray-500 dark:text-gray-400 mb-2 uppercase">
                                {t('auth.password') || 'Password'}
                            </label>
                            <div className="relative group">
                                <FiLock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter Password"
                                    dir="ltr"
                                    className="w-full bg-transparent border border-gray-300 dark:border-white/10 rounded-xl py-3.5 pl-11 pr-11 text-base md:text-lg text-gray-900 dark:text-white focus:outline-none focus:border-blue-500 dark:focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-gray-400 dark:placeholder:text-gray-600"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                                >
                                    {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                                </button>
                            </div>
                        </div>

                        {/* Forgot password */}
                        <div className="flex justify-start pt-1">
                            <a href="#" className="text-sm font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors uppercase tracking-wide">
                                Forgot Password?
                            </a>
                        </div>

                        {/* Submit */}
                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full sm:w-[220px] h-14 flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-bold text-base shadow-[0_0_20px_rgba(37,99,235,0.2)] hover:shadow-[0_0_25px_rgba(37,99,235,0.4)] transition-all duration-300"
                            >
                                {loading ? (
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                    </svg>
                                ) : (
                                    t('auth.login') || 'SIGN IN'
                                )}
                            </button>
                        </div>
                    </form>

                    <div className="mt-12 text-base text-gray-500 dark:text-gray-500">
                        Don't have an account?{' '}
                        <Link to="/signup" className="text-gray-900 dark:text-gray-300 hover:text-blue-500 dark:hover:text-white transition-colors font-medium">
                            Sign up
                        </Link>
                    </div>
                </div>

                {/* ── GRAPHIC PANEL ────────────────────────────────── */}
                <div className="hidden lg:flex lg:w-1/2 relative bg-[#15171e] overflow-hidden border-b lg:border-b-0 lg:border-l border-gray-200 dark:border-white/5">
                    {/* Abstract Dark Architecture / Geometric Background */}
                    <div className="absolute inset-0 opacity-80"
                         style={{ 
                            background: `
                                linear-gradient(135deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.2) 100%),
                                radial-gradient(circle at 100% 100%, rgba(37, 99, 235, 0.1) 0%, transparent 50%),
                                repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.02) 10px, rgba(255,255,255,0.02) 11px)
                            `,
                            backgroundColor: '#050505'
                         }}
                    />
                    
                    {/* Floating elements to mimic the 3D grid/structure from the dribbble */}
                    <div className="absolute bottom-[-10%] right-[-10%] w-[120%] h-[60%] border-t border-white/10 rotate-[-15deg] bg-gradient-to-t from-black/80 to-transparent" />
                    <div className="absolute bottom-[5%] right-[-15%] w-[120%] h-[60%] border-t border-white/5 rotate-[-15deg] bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-[20%] right-[-20%] w-[120%] h-[60%] border-t border-white/[0.02] rotate-[-15deg] bg-gradient-to-t from-black/40 to-transparent" />

                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/10 blur-[100px] rounded-full" />
                    <div className="absolute top-1/2 left-[20%] w-[300px] h-[300px] bg-violet-500/10 blur-[80px] rounded-full" />

                    {/* Logo overlay */}
                    <div className="absolute top-10 right-12 flex items-center gap-2 opacity-50">
                        <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center shadow-sm">
                            <span className="text-white font-bold text-lg leading-none font-display">ق</span>
                        </div>
                        <span className="font-display font-bold text-white text-xl tracking-wider">Qa<span className="text-amber-500">nun</span></span>
                    </div>

                    {/* Text Overlay */}
                    <div className="relative z-10 flex flex-col justify-center h-full p-16">
                        <h2 className="text-3xl md:text-4xl font-medium text-white/90 leading-tight mb-6 max-w-md font-display">
                            {t('auth.promoTitle1', 'A new way to analyze')}
                            <br/>{t('auth.promoTitle2', 'legal documents')} 
                            <br/>{t('auth.promoTitle3', 'in infinite detail.')}
                        </h2>
                        <a href="#" className="text-sm font-semibold text-gray-400 hover:text-white transition-colors uppercase tracking-widest flex items-center gap-2 w-fit border-b border-gray-600 hover:border-white pb-1">
                            {t('auth.learnMore', 'Learn More')}
                        </a>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default SignIn;
