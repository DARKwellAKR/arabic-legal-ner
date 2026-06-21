import { useTranslation } from 'react-i18next';
import { FiMessageSquare, FiUsers, FiCheck, FiSearch, FiTrash2 } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

export default function AdminFeedbackTab({
    feedbackItems,
    feedbackLoading,
    pendingCount,
    feedbackFilter,
    setFeedbackFilter,
    feedbackPage,
    setFeedbackPage,
    feedbackTotalPages,
    handleReview,
    handleDeleteFeedback
}) {
    const { t } = useTranslation();
    const navigate = useNavigate();

    return (
        <div className="space-y-5">
            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <FiMessageSquare size={16} className="text-violet-500" />
                            {t('admin.feedbackReview')}
                            {pendingCount > 0 && <span className="px-2 py-0.5 text-[10px] font-bold bg-red-500 text-white rounded-full animate-pulse">{pendingCount}</span>}
                        </h2>
                        <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">{t('admin.feedbackDesc')}</p>
                    </div>
                    <div className="flex gap-1.5 bg-gray-100 dark:bg-slate-800 p-1 rounded-xl">
                        {[{ v: '', l: t('admin.filterAll') }, { v: 'pending', l: t('admin.filterPending') }, { v: 'approved', l: t('admin.filterApproved') }, { v: 'rejected', l: t('admin.filterRejected') }].map(f => (
                            <button key={f.v} onClick={() => { setFeedbackFilter(f.v); setFeedbackPage(1); }} className={"px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors " + (feedbackFilter === f.v ? 'bg-white dark:bg-slate-700 text-violet-600 shadow-sm' : 'hover:bg-white dark:hover:bg-slate-700 text-gray-600 dark:text-slate-400')}>{f.l}</button>
                        ))}
                    </div>
                </div>
            </div>

            {feedbackLoading && <div className="flex justify-center py-16"><div className="w-6 h-6 border-2 border-violet-200 border-t-violet-500 rounded-full animate-spin" /></div>}

            {!feedbackLoading && feedbackItems.length === 0 && (
                <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-16 text-center">
                    <FiMessageSquare size={32} className="mx-auto mb-3 text-gray-200 dark:text-slate-700" />
                    <p className="text-sm text-gray-400 dark:text-slate-500">{t('admin.noFeedbackFound')}</p>
                </div>
            )}

            {!feedbackLoading && feedbackItems.length > 0 && (() => {
                const totalPages = feedbackTotalPages;
                const paginatedItems = feedbackItems;
                return (
                    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left whitespace-nowrap">
                                <thead className="bg-gray-50/50 dark:bg-slate-950/30 text-xs text-gray-500 uppercase border-b border-gray-100 dark:border-slate-800">
                                    <tr>
                                        <th className="px-5 py-4 font-semibold text-right text-gray-600 dark:text-slate-400">{t('admin.userDate')}</th>
                                        <th className="px-5 py-4 font-semibold text-right text-gray-600 dark:text-slate-400">{t('admin.submittedText', 'النص')}</th>
                                        <th className="px-5 py-4 font-semibold text-right text-gray-600 dark:text-slate-400">{t('admin.status')}</th>
                                        <th className="px-5 py-4 font-semibold text-right text-gray-600 dark:text-slate-400">{t('admin.actions')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                                    {paginatedItems.map(fb => (
                                        <tr key={fb._id} className="hover:bg-gray-50/80 dark:hover:bg-slate-800/30 transition-colors group">
                                            <td className="px-5 py-4 text-right">
                                                <div className="font-semibold text-gray-800 dark:text-white flex items-center gap-2 justify-end">
                                                    {fb.userId?.name || fb.userId?.email || 'User'} <span className="w-6 h-6 rounded-full bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center shrink-0"><FiUsers size={11} className="text-violet-600 dark:text-violet-400" /></span>
                                                </div>
                                                <div className="text-[11px] text-gray-400 font-mono mt-1 pr-8">{new Date(fb.createdAt).toLocaleDateString()} {new Date(fb.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                            </td>
                                            <td className="px-5 py-4 text-right max-w-xs truncate" dir="rtl">
                                                <span className="text-gray-600 dark:text-slate-400" title={fb.originalText}>
                                                    {fb.originalText ? fb.originalText.split(' ').slice(0, 10).join(' ') + (fb.originalText.split(' ').length > 10 ? '...' : '') : ''}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 text-right">
                                                <div>
                                                    <span className={`inline-flex px-2.5 py-1 text-[10px] font-bold uppercase rounded-lg ${fb.status === 'approved' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800/50' : fb.status === 'rejected' ? 'bg-red-100 text-red-700 border border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800/50' : 'bg-amber-100 text-amber-700 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800/50'}`}>
                                                        {fb.status === 'pending' ? t('admin.statusPending') : fb.status === 'approved' ? t('admin.statusApproved') : t('admin.statusRejected')}
                                                    </span>
                                                    {fb.sentToTraining && <span className="inline-flex mr-2 px-2.5 py-1 text-[10px] font-bold bg-blue-100 text-blue-700 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800/50 rounded-lg">{t('admin.statusTrained')}</span>}
                                                </div>
                                                {fb.status !== 'pending' && fb.reviewedBy && (
                                                    <div className="text-[10px] text-gray-400 dark:text-slate-500 mt-1">
                                                        Admin: {fb.reviewedBy.name || fb.reviewedBy.email}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex items-center justify-end gap-2 text-right">
                                                    {fb.status === 'pending' && (
                                                        <>
                                                            <button onClick={() => handleReview(fb._id, 'approved', true)} className="h-8 px-3 flex items-center justify-center gap-1.5 rounded-lg text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200/50 transition-colors font-medium text-xs dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800/50 dark:hover:bg-blue-900/40" title={t('admin.approveAndTrain')}><FiCheck size={13} /></button>
                                                        </>
                                                    )}
                                                    <button onClick={() => {
                                                        navigate('/admin/feedback/view', { state: { feedback: fb, adminState: { activeTab: 'feedback', feedbackPage, feedbackFilter } } });
                                                    }} className="h-8 px-3 flex items-center justify-center gap-1.5 rounded-lg text-gray-700 bg-gray-100 hover:bg-gray-200 border border-gray-200/50 transition-colors font-medium text-xs dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700" title={t('admin.view')}><FiSearch size={13} /></button>
                                                    <button onClick={() => handleDeleteFeedback(fb._id)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 hover:border-red-200 dark:hover:bg-red-900/20 dark:hover:border-red-800/50 text-gray-400 hover:text-red-600 border border-transparent transition-all" title="Delete"><FiTrash2 size={14} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {totalPages > 1 && (
                            <div className="px-6 flex items-center justify-center border-t border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 py-3 gap-2">
                                <button
                                    disabled={feedbackPage === 1}
                                    onClick={() => setFeedbackPage(p => p - 1)}
                                    className="text-gray-500 hover:text-blue-600 disabled:opacity-30 transition-colors font-medium text-sm mx-1 cursor-pointer disabled:cursor-not-allowed"
                                >
                                    &lt;
                                </button>
                                {Array.from({ length: totalPages }).map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setFeedbackPage(i + 1)}
                                        className={`w-6 h-6 flex items-center justify-center text-sm transition-colors ${feedbackPage === i + 1 ? 'text-black dark:text-white font-bold' : 'text-blue-500 hover:text-blue-700 hover:underline cursor-pointer'}`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                                <button
                                    disabled={feedbackPage === totalPages}
                                    onClick={() => setFeedbackPage(p => p + 1)}
                                    className="text-blue-500 hover:text-blue-600 disabled:text-gray-400 disabled:opacity-50 transition-colors font-medium text-sm mx-1 cursor-pointer disabled:cursor-not-allowed"
                                >
                                    <span className="hover:underline">{t('admin.next', 'Suivant')}</span> &gt;
                                </button>
                            </div>
                        )}
                    </div>
                );
            })()}
        </div>
    );
}
