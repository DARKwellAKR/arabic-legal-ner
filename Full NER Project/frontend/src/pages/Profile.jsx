import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { FiUser, FiLock, FiSave, FiCheckCircle, FiAlertCircle, FiMail, FiShield, FiStar } from 'react-icons/fi';

const Profile = () => {
    const { user, updateProfile } = useAuth();
    const { t, i18n } = useTranslation();
    const isRtl = i18n.language === 'ar';

    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        password: '',
        confirmPassword: '',
    });
    const [status, setStatus]   = useState({ type: '', message: '' });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ type: '', message: '' });

        if (formData.password && formData.password.length < 6) {
            setStatus({ type: 'error', message: t('auth.passwordTooShort') });
            return;
        }
        if (formData.password && formData.password !== formData.confirmPassword) {
            setStatus({ type: 'error', message: t('auth.passwordMismatch') });
            return;
        }

        setLoading(true);
        const payload = { name: formData.name, email: formData.email };
        if (formData.password) payload.password = formData.password;

        const result = await updateProfile(payload);
        if (result.success) {
            setStatus({ type: 'success', message: 'Profile updated successfully!' });
            setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
        } else {
            setStatus({ type: 'error', message: result.message });
        }
        setLoading(false);
    };

    const roleColor = {
        super_admin: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800/50',
        admin:       'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800/50',
        user:        'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-400 border-gray-200 dark:border-slate-700',
    };
    const roleIcon = { super_admin: <FiStar size={9} />, admin: <FiShield size={9} />, user: null };
    const roleLabel = { super_admin: 'Super Admin', admin: t('admin.adminRole'), user: t('admin.userRole') };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950 py-12 px-4" dir={isRtl ? 'rtl' : 'ltr'}>
            <div className="container mx-auto max-w-xl">

                {/* Page title */}
                <div className="mb-6">
                    <p className="text-xs font-semibold tracking-widest text-blue-600 dark:text-blue-400 uppercase mb-1">
                        {t('nav.profile')}
                    </p>
                    <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-white">
                        Account Settings
                    </h1>
                </div>

                {/* User info card */}
                <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 mb-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center shrink-0 shadow-lg shadow-blue-600/20">
                        <span className="text-white text-lg font-bold uppercase">
                            {user?.name?.charAt(0) || <FiUser size={20} />}
                        </span>
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                            {user?.name || '—'}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                            <span className="flex items-center gap-1 text-xs text-gray-400 dark:text-slate-500">
                                <FiMail size={11} /> {user?.email}
                            </span>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border ${roleColor[user?.role] || roleColor.user}`}>
                                {roleIcon[user?.role]}
                                {roleLabel[user?.role] || user?.role}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Form card */}
                <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">

                    {/* Status */}
                    {status.message && (
                        <div className={`mx-5 mt-5 p-3.5 rounded-xl flex items-start gap-2.5 text-sm border ${
                            status.type === 'error'
                                ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800/50 text-red-600 dark:text-red-400'
                                : 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-400'
                        }`}>
                            {status.type === 'error'
                                ? <FiAlertCircle size={15} className="shrink-0 mt-0.5" />
                                : <FiCheckCircle size={15} className="shrink-0 mt-0.5" />
                            }
                            {status.message}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="p-5 space-y-5">

                        {/* Name */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                                {t('auth.name')}
                            </label>
                            <div className="relative">
                                <FiUser size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="input-field pl-10"
                                    required
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                                Email Address
                            </label>
                            <div className="relative">
                                <FiMail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="input-field pl-10"
                                    dir="ltr"
                                    required
                                />
                            </div>
                        </div>

                        {/* Change Password section */}
                        <div className="pt-4 border-t border-gray-100 dark:border-slate-800">
                            <div className="flex items-center gap-2 mb-4">
                                <FiLock size={13} className="text-blue-600 dark:text-blue-400" />
                                <h3 className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                                    {isRtl ? 'تغيير كلمة المرور' : 'Change Password'}
                                    <span className="ml-2 text-gray-400 dark:text-slate-600 font-normal normal-case tracking-normal">
                                        {isRtl ? '(إختياري)' : '(Optional)'}
                                    </span>
                                </h3>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1.5">
                                        {t('auth.password')}
                                    </label>
                                    <input
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        className="input-field"
                                        placeholder="••••••••"
                                        dir="ltr"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 dark:text-slate-400 mb-1.5">
                                        {t('auth.confirmPassword')}
                                    </label>
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        className="input-field"
                                        placeholder="••••••••"
                                        dir="ltr"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Submit */}
                        <div className="pt-2 flex justify-end">
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold text-sm rounded-xl shadow-sm shadow-blue-600/20 hover:shadow-blue-600/30 hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 disabled:translate-y-0"
                            >
                                {loading ? (
                                    <>
                                        <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                        </svg>
                                        {t('common.loading')}
                                    </>
                                ) : (
                                    <>
                                        <FiSave size={14} />
                                        {t('admin.save')}
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Profile;
