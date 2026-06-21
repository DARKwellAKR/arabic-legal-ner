import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { FiSearch, FiFileText, FiCalendar, FiFilter, FiChevronRight, FiX, FiClock } from 'react-icons/fi';
import api from '../services/api';

const ENTITY_COLORS = {
    PER: 'bg-blue-50 border-blue-200 text-blue-700',
    ORG: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    LOC: 'bg-purple-50 border-purple-200 text-purple-700',
    DATE: 'bg-amber-50 border-amber-200 text-amber-700',
    LAW: 'bg-red-50 border-red-200 text-red-700',
    LEGAL_ACTION: 'bg-orange-50 border-orange-200 text-orange-700',
    LEGAL_DOC: 'bg-pink-50 border-pink-200 text-pink-700',
    CASE_NUM: 'bg-indigo-50 border-indigo-200 text-indigo-700',
};

const ENTITY_KEYS = ['PER', 'ORG', 'LOC', 'DATE', 'LAW', 'LEGAL_ACTION', 'LEGAL_DOC', 'CASE_NUM'];

// Highlight all occurrences of `term` in `text`
function HighlightedText({ text, term, dir }) {
    if (!term.trim()) return <span>{text}</span>;
    const regex = new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);
    return (
        <span dir={dir}>
            {parts.map((part, i) =>
                regex.test(part)
                    ? <mark key={i} className="bg-yellow-200 dark:bg-yellow-800/50 text-yellow-900 dark:text-yellow-200 rounded px-0.5">{part}</mark>
                    : part
            )}
        </span>
    );
}

export default function LegalSearch() {
    const { t, i18n } = useTranslation();
    const getDir = () => i18n.language === 'ar' ? 'rtl' : 'ltr';

    const [query, setQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [results, setResults] = useState([]);
    const [searched, setSearched] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [expanded, setExpanded] = useState(null);
    const inputRef = useRef(null);

    const handleSearch = async (e) => {
        e?.preventDefault();
        if (!query.trim()) return;
        setLoading(true);
        setError(null);
        setSearched(false);
        setExpanded(null);
        try {
            const params = new URLSearchParams({ q: query.trim() });
            if (typeFilter) params.set('type', typeFilter);
            const res = await api.get(`/ner/search?${params}`);
            setResults(res.data.success ? res.data.data : []);
        } catch (err) {
            setError(err.response?.data?.message || 'Search failed. Please try again.');
            setResults([]);
        } finally {
            setLoading(false);
            setSearched(true);
        }
    };

    const clearSearch = () => {
        setQuery('');
        setResults([]);
        setSearched(false);
        setError(null);
        inputRef.current?.focus();
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950">

            {/* ── Hero Search Header ── */}
            <div className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-blue-900 relative overflow-hidden pb-24 pt-12">
                {/* Background pattern */}
                <div className="absolute inset-0 opacity-5"
                    style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")', backgroundSize: '60px' }} />

                <div className="container mx-auto px-4 sm:px-6 relative z-10" dir={getDir()}>
                    <div className="max-w-3xl mx-auto text-center space-y-3">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-xs font-semibold text-indigo-100 border border-white/20 mb-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                            {t('legalSearch.heroTag')}
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white leading-tight">
                            {t('legalSearch.heroTitle')}
                        </h1>
                        <p className="text-indigo-200 max-w-xl mx-auto text-sm">
                            {t('legalSearch.heroDesc')}
                        </p>

                        {/* Search Box */}
                        <form onSubmit={handleSearch} className="mt-6 flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto">
                            <div className="relative flex-1">
                                <FiSearch className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={query}
                                    onChange={e => setQuery(e.target.value)}
                                    placeholder={t('legalSearch.searchPlaceholder')}
                                    className="w-full bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-2xl pl-4 pr-12 py-3.5 shadow-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 text-base"
                                    dir={getDir()}
                                />
                                {query && (
                                    <button type="button" onClick={clearSearch}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                                        <FiX size={16} />
                                    </button>
                                )}
                            </div>
                            <button type="submit" disabled={!query.trim() || loading}
                                className="bg-indigo-500 hover:bg-indigo-600 disabled:opacity-60 text-white rounded-2xl px-7 py-3.5 font-bold shadow-xl transition-all flex items-center justify-center gap-2 min-w-[110px]">
                                {loading
                                    ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    : <><FiSearch size={16} /> {t('legalSearch.searchBtn')}</>
                                }
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            {/* ── Results Area ── */}
            <div className="container mx-auto px-4 sm:px-6 -mt-12 relative z-20 pb-16" dir={getDir()}>
                <div className="max-w-4xl mx-auto flex flex-col lg:flex-row gap-6">

                    {/* Filters Sidebar */}
                    <aside className="w-full lg:w-60 shrink-0">
                        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg shadow-gray-200/40 dark:shadow-none border border-gray-100 dark:border-slate-800 p-5">
                            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100 dark:border-slate-800">
                                <FiFilter size={13} className="text-indigo-600 dark:text-indigo-400" />
                                <h3 className="font-semibold text-gray-800 dark:text-white text-sm">{t('legalSearch.filterTitle')}</h3>
                            </div>
                            <div className="space-y-1.5">
                                <button onClick={() => setTypeFilter('')}
                                    className={`w-full text-right px-3 py-2 rounded-xl text-sm transition-colors ${!typeFilter ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 font-semibold' : 'text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800'}`}>
                                    {t('legalSearch.allTypes')}
                                </button>
                                {ENTITY_KEYS.map((key) => (
                                    <button key={key} onClick={() => setTypeFilter(key === typeFilter ? '' : key)}
                                        className={`w-full text-right px-3 py-2 rounded-xl text-sm transition-colors flex items-center justify-between ${typeFilter === key ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 font-semibold' : 'text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800'}`}>
                                        <span>{t(`legalSearch.entities.${key}`)}</span>
                                        <span className="text-[10px] font-mono text-gray-400">{key}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </aside>

                    {/* Results */}
                    <div className="flex-1 space-y-4">

                        {/* Error */}
                        {error && (
                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-2xl p-4 text-sm text-red-600 dark:text-red-400 shadow-sm">
                                {error}
                            </div>
                        )}

                        {/* Empty state before search */}
                        {!searched && !loading && (
                            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-lg shadow-gray-200/40 dark:shadow-none p-12 text-center space-y-3">
                                <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-900/20 rounded-full flex items-center justify-center mx-auto">
                                    <FiSearch size={24} className="text-indigo-400" />
                                </div>
                                <h3 className="text-lg font-bold text-gray-800 dark:text-white">{t('legalSearch.startTitle')}</h3>
                                <p className="text-gray-500 text-sm max-w-sm mx-auto">
                                    {t('legalSearch.startDesc')}
                                </p>
                                <p className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-xl px-4 py-2 inline-block">
                                    {t('legalSearch.startNote')}
                                </p>
                            </div>
                        )}

                        {/* No results */}
                        {searched && results.length === 0 && !loading && (
                            <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl p-12 text-center text-gray-500 text-sm shadow-lg shadow-gray-200/40 dark:shadow-none">
                                {t('legalSearch.noResults')}
                            </div>
                        )}

                        {/* Result count */}
                        {searched && results.length > 0 && (
                            <p className="text-xs text-gray-500 dark:text-slate-500 font-mono">
                                {results.length} {t('legalSearch.resultsFor')} "<strong className="text-gray-800 dark:text-white">{query}</strong>"
                                {typeFilter && <> · {t('legalSearch.typeFilter')}: <strong>{t(`legalSearch.entities.${typeFilter}`)}</strong></>}
                            </p>
                        )}

                        {/* Result cards */}
                        {results.map((ann) => {
                            const isOpen = expanded === ann._id;
                            const entityTypes = [...new Set(ann.entities?.map(e => e.type) || [])];

                            return (
                                <div key={ann._id}
                                    className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-sm hover:shadow-md transition-shadow overflow-hidden">

                                    {/* Card header */}
                                    <button
                                        onClick={() => setExpanded(isOpen ? null : ann._id)}
                                        className="w-full px-6 py-4 flex items-start sm:items-center justify-between gap-4 text-right hover:bg-gray-50 dark:hover:bg-slate-800/30 transition-colors">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex flex-wrap gap-1 mb-2">
                                                {entityTypes.map(typeStr => (
                                                    <span key={typeStr} className={`px-2 py-0.5 text-[10px] font-bold rounded border uppercase ${ENTITY_COLORS[typeStr] || 'bg-gray-100 border-gray-200 text-gray-700'}`}>
                                                        {t(`legalSearch.entities.${typeStr}`) || typeStr}
                                                    </span>
                                                ))}
                                            </div>
                                            <p className="text-sm text-gray-700 dark:text-slate-300 leading-relaxed line-clamp-2 text-right" dir={getDir()}>
                                                <HighlightedText text={ann.text} term={query} />
                                            </p>
                                        </div>
                                        <div className="flex flex-col items-end gap-1 shrink-0">
                                            <span className="flex items-center gap-1 text-xs text-gray-400 font-mono whitespace-nowrap">
                                                <FiCalendar size={10} /> {new Date(ann.createdAt).toLocaleDateString()}
                                            </span>
                                            <FiChevronRight size={14} className={`text-gray-400 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                                        </div>
                                    </button>

                                    {/* Expanded detail */}
                                    {isOpen && (
                                        <div className="border-t border-gray-100 dark:border-slate-800 px-6 py-5 space-y-4">
                                            {/* Full text */}
                                            <div>
                                                <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{t('legalSearch.fullText')}</div>
                                                <div className="bg-gray-50 dark:bg-slate-950 border border-gray-100 dark:border-slate-800 rounded-xl p-4 text-sm text-gray-800 dark:text-slate-300 leading-loose text-right" dir={getDir()}>
                                                    <HighlightedText text={ann.text} term={query} />
                                                </div>
                                            </div>

                                            {/* Entities found */}
                                            {ann.entities && ann.entities.length > 0 && (
                                                <div>
                                                    <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                                                        {t('legalSearch.entitiesFound')} ({ann.entities.length})
                                                    </div>
                                                    <div className="flex flex-wrap gap-2">
                                                        {ann.entities.map((e, i) => (
                                                            <span key={i} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${ENTITY_COLORS[e.type] || 'bg-gray-100 border-gray-200 text-gray-700'}`}>
                                                                <span className="font-bold text-[9px] uppercase opacity-70">{e.type}</span>
                                                                {e.text}
                                                                {e.confidence && <span className="opacity-50 font-mono text-[9px]">{(e.confidence * 100).toFixed(0)}%</span>}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Metadata */}
                                            <div className="flex flex-wrap gap-4 text-xs text-gray-400 border-t border-gray-100 dark:border-slate-800 pt-3">
                                                <span className="flex items-center gap-1">
                                                    <FiClock size={10} /> {new Date(ann.createdAt).toLocaleString()}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <FiFileText size={10} /> {ann.tokens?.length || 0} tokens
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
