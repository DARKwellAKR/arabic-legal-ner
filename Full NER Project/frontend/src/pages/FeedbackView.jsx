import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiArrowRight, FiSearch, FiMessageSquare, FiShield, FiX, FiCheck, FiSend, FiEdit2, FiArrowLeft } from 'react-icons/fi';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function FeedbackView() {
    const { user: currentUser } = useAuth();
    const { t, i18n } = useTranslation();
    const location = useLocation();
    const navigate = useNavigate();
    const isRtl = i18n.language === 'ar';

    const [fb, setFb] = useState(null);
    const [reviewNote, setReviewNote] = useState('');

    useEffect(() => {
        window.scrollTo(0, 0);
        if (location.state?.feedback) {
            setFb(location.state.feedback);
        } else {
            navigate('/admin'); // Redirect if accessed directly without state
        }
    }, [location, navigate]);

    if (!fb) return null;

    const uO = [...new Map((fb.originalEntities || []).map(e => [`${e.type}:${e.text}`, e])).values()];
    const uC = [...new Map((fb.correctedEntities || []).map(e => [`${e.type}:${e.text}`, e])).values()];

    const handleReviewLocally = async (status, train) => {
        try {
            await api.put(`/feedback/${fb._id}/review`, { status, sentToTraining: train, adminNote: reviewNote });
            
            // Optimistically update the UI to stay on the page
            setFb(prev => ({
                ...prev,
                status,
                sentToTraining: train,
                adminNote: reviewNote,
                reviewedBy: {
                    _id: currentUser._id,
                    name: currentUser.name,
                    email: currentUser.email
                }
            }));

        } catch (err) {
            console.error("Failed to review feedback", err);
            alert('Failed to review feedback');
        }
    };

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in relative">
            <button 
                onClick={() => navigate('/admin', { state: location.state?.adminState || { activeTab: 'feedback' } })} 
                className="mb-6 flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white transition-colors"
            >
                {isRtl ? <FiArrowRight size={16} /> : <FiArrowLeft size={16} />} 
                {t('common.back', 'Back to Dashboard')}
            </button>

            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-950/30">
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                        <span className="w-10 h-10 rounded-full bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center">
                            <FiSearch size={20} className="text-violet-600 dark:text-violet-400" />
                        </span>
                        {t('admin.feedbackReview')}
                    </h1>
                    <span className={`inline-flex px-3 py-1.5 text-xs font-bold uppercase rounded-lg ${fb.status === 'approved' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : fb.status === 'rejected' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'}`}>
                        {fb.status === 'pending' ? t('admin.statusPending') : fb.status === 'approved' ? t('admin.statusApproved') : t('admin.statusRejected')}
                    </span>
                </div>
                
                <div className="p-6 md:p-8 space-y-8">
                    <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">{t('admin.submittedText')}</p>
                        <div className="bg-gray-50 dark:bg-slate-950 border border-gray-100 dark:border-slate-800 rounded-2xl p-5 text-base text-gray-700 dark:text-slate-300 leading-relaxed font-arabic" dir="rtl">
                            {fb.originalText}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="border border-gray-100 dark:border-slate-800 rounded-2xl p-6 bg-gray-50/50 dark:bg-slate-900/50">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4"> {t('admin.aiResult')} ({uO.length})</p>
                            <div className="flex flex-wrap gap-2.5">
                                {uO.length === 0 && <span className="text-sm text-gray-400 italic">{t('admin.empty')}</span>}
                                {uO.map((e, i) => <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-300 border border-gray-200 dark:border-slate-700 shadow-sm"><span className="text-[10px] font-bold text-gray-400 uppercase bg-gray-100 dark:bg-slate-900 px-1.5 py-0.5 rounded">{e.type}</span> {e.text}</span>)}
                            </div>
                        </div>
                        
                        <div className="border border-violet-100 dark:border-violet-800/50 rounded-2xl p-6 bg-violet-50/30 dark:bg-violet-900/10 shadow-sm shadow-violet-100 dark:shadow-none">
                            <p className="text-xs font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wider mb-4 flex items-center gap-1.5"><FiMessageSquare size={14}/> {t('admin.correction')} ({uC.length})</p>
                            <div className="flex flex-wrap gap-2.5">
                                {uC.length === 0 && <span className="text-sm text-violet-400 italic">{t('admin.noChanges')}</span>}
                                {uC.map((e, i) => <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-white dark:bg-slate-900 text-violet-700 dark:text-violet-400 border border-violet-200 dark:border-violet-800/50 shadow-sm"><span className="text-[10px] font-bold text-violet-500 bg-violet-50 dark:bg-violet-900/30 px-1.5 py-0.5 rounded uppercase">{e.type}</span> {e.text}</span>)}
                            </div>
                        </div>
                    </div>

                    {fb.userNote && (
                        <div className="flex items-start gap-3 p-5 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/50 rounded-2xl text-base text-blue-700 dark:text-blue-300" dir="rtl">
                            <FiMessageSquare size={20} className="shrink-0 mt-0.5 text-blue-500" /><span>{fb.userNote}</span>
                        </div>
                    )}
                    
                    {fb.status !== 'pending' && (fb.adminNote || fb.reviewedBy) && (
                        <div className="flex items-start gap-3 p-5 bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl text-base text-gray-600 dark:text-slate-300">
                            <FiShield size={20} className="shrink-0 mt-0.5 text-gray-400" />
                            <div className="flex flex-col">
                                {fb.reviewedBy && (
                                    <span className="text-xs text-gray-500 mb-1">
                                        Reviewed by Admin: <strong>{fb.reviewedBy.name || fb.reviewedBy.email}</strong>
                                    </span>
                                )}
                                <span>{fb.adminNote ? <><strong>Note:</strong> {fb.adminNote}</> : <span className="text-sm italic text-gray-400">No additional notes provided.</span>}</span>
                            </div>
                        </div>
                    )}
                </div>

                {fb.status === 'pending' && (
                    <div className="border-t border-gray-100 dark:border-slate-800 px-6 md:px-8 py-6 bg-gray-50/80 dark:bg-slate-950/50">
                        <input type="text" value={reviewNote} onChange={e => setReviewNote(e.target.value)}
                            placeholder={t('admin.addNote')} className="w-full mb-5 px-5 py-3.5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 shadow-sm transition-all" />
                        
                        <div className="flex flex-wrap gap-3 justify-end">
                            <button onClick={() => handleReviewLocally('rejected', false)} className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-white dark:bg-slate-800 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all">
                                <FiX size={16} /> {t('admin.reject')}
                            </button>
                            <button onClick={() => {
                                localStorage.setItem('editFeedback', fb.originalText);
                                navigate('/ner'); 
                            }} className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-amber-500 hover:bg-amber-600 border border-transparent text-white transition-all shadow-sm">
                                <FiEdit2 size={16} /> {t('admin.correct')}
                            </button>
                            <button onClick={() => handleReviewLocally('approved', true)} className="flex items-center gap-2 px-8 py-3 rounded-xl text-sm font-semibold bg-violet-600 hover:bg-violet-700 border border-transparent text-white transition-all shadow-md shadow-violet-600/20">
                                <FiCheck size={16} /> {t('admin.approveAndTrain')}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
