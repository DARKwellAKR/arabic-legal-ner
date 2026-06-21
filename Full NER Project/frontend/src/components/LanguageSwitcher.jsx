import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FiGlobe, FiCheck, FiChevronDown } from 'react-icons/fi';

const languages = [
    { code: 'ar', label: 'العربية', flag: '🇹🇳' },
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
];

const LanguageSwitcher = () => {
    const { i18n } = useTranslation();
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    const current = languages.find(l => l.code === i18n.language) || languages[0];

    useEffect(() => {
        const handler = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const changeLanguage = (code) => {
        i18n.changeLanguage(code);
        localStorage.setItem('language', code);
        document.documentElement.setAttribute('dir', code === 'ar' ? 'rtl' : 'ltr');
        document.documentElement.setAttribute('lang', code);
        setOpen(false);
    };

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={() => setOpen(!open)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium
                           bg-white dark:bg-slate-800
                           border border-gray-200 dark:border-slate-700
                           text-gray-600 dark:text-slate-300
                           hover:border-blue-400 dark:hover:border-blue-500
                           hover:text-blue-600 dark:hover:text-blue-400
                           transition-all duration-200"
            >
                <FiGlobe size={13} className="shrink-0" />
                <span>{current.flag}</span>
                <span className="hidden sm:inline">{current.label}</span>
                <FiChevronDown
                    size={11}
                    className={`shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                />
            </button>

            {open && (
                <div className="absolute top-full mt-2 right-0 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl shadow-lg shadow-black/10 dark:shadow-black/40 overflow-hidden z-50 w-40">
                    {languages.map((lang) => (
                        <button
                            key={lang.code}
                            onClick={() => changeLanguage(lang.code)}
                            className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm
                                       text-gray-700 dark:text-slate-300
                                       hover:bg-gray-50 dark:hover:bg-slate-800
                                       hover:text-gray-900 dark:hover:text-white
                                       transition-colors duration-150"
                        >
                            <span className="flex items-center gap-2">
                                <span>{lang.flag}</span>
                                <span>{lang.label}</span>
                            </span>
                            {i18n.language === lang.code && (
                                <FiCheck size={13} className="text-blue-600 dark:text-blue-400 shrink-0" />
                            )}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LanguageSwitcher;
