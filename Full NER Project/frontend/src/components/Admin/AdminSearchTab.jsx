import { useTranslation } from 'react-i18next';
import { FiSearch, FiFileText } from 'react-icons/fi';

const ENTITY_LABELS_MAP = {
    PER: 'Person', ORG: ' Organisation ', LOC: 'Location', DATE: 'Date',
    LAW: 'LAW', LEGAL_ACTION: 'Legal Action', LEGAL_DOC: 'Legal Doc', CASE_NUM: 'Case Number',
    COURT: 'Court', CASE: 'Case'
};

export default function AdminSearchTab({
    searchQuery,
    setSearchQuery,
    searchType,
    setSearchType,
    searchResults,
    searching,
    searchDone,
    handleSearch
}) {
    const { t } = useTranslation();

    return (
        <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
                <h2 className="text-sm font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                    <FiSearch size={14} className="text-indigo-500" /> {t('admin.searchAllAnnotations')}
                </h2>
                <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <FiSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                        <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                            placeholder=""
                            className="w-full bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-700 rounded-xl pl-4 pr-10 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
                            dir="rtl" />
                    </div>
                    <select value={searchType} onChange={e => setSearchType(e.target.value)}
                        className="bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm text-gray-700 dark:text-slate-300 focus:outline-none focus:border-blue-500">
                        <option value="">{t('admin.allEntityTypes')}</option>
                        {Object.entries(ENTITY_LABELS_MAP).map(([k, v]) => <option key={k} value={k}>{v} ({k})</option>)}
                    </select>
                    <button type="submit" disabled={!searchQuery.trim() || searching}
                        className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl disabled:opacity-50 transition-colors flex items-center gap-2">
                        {searching ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiSearch size={13} />}
                        {t('admin.search')}
                    </button>
                </form>
            </div>

            {searchDone && (
                <div className="space-y-3">
                    <p className="text-xs text-gray-500 font-mono">{searchResults.length} {t('admin.searchResults')} "<strong>{searchQuery}</strong>"</p>
                    {searchResults.length === 0 ? (
                        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-12 text-center text-gray-500 text-sm">
                            {t('admin.noSearchMatched')}
                        </div>
                    ) : (
                        searchResults.map((ann) => (
                            <div key={ann._id} className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400 font-mono">
                                        <FiFileText size={12} />
                                        {ann.userId?.email || 'Unknown user'} · {new Date(ann.createdAt).toLocaleDateString()}
                                    </div>
                                    <div className="flex flex-wrap gap-1">
                                        {[...new Set(ann.entities?.map(e => e.type))].map(tType => (
                                            <span key={tType} className="px-1.5 py-0.5 text-[10px] font-bold rounded uppercase border border-gray-200 dark:border-slate-700 text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-800">{tType}</span>
                                        ))}
                                    </div>
                                </div>
                                <div className="bg-gray-50 dark:bg-slate-950 border border-gray-100 dark:border-slate-800 p-4 rounded-xl text-sm text-gray-800 dark:text-slate-300 text-right leading-relaxed font-serif line-clamp-4" dir="rtl">
                                    {ann.text}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
