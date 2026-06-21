import { useState, useEffect, useRef } from 'react';
import { extractEntities, FixWithAI, saveData } from '../../services/nerService';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { FiZap, FiEdit2, FiSave, FiClock, FiAlertTriangle, FiBookmark, FiMessageSquare, FiX, FiCheck, FiCamera } from 'react-icons/fi';

const ENTITY_COLORS = {
    PER:          'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-400/30 text-blue-800 dark:text-blue-300',
    ORG:          'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-400/30 text-emerald-800 dark:text-emerald-300',
    LOC:          'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-400/30 text-purple-800 dark:text-purple-300',
    DATE:         'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-400/30 text-amber-800 dark:text-amber-300',
    LAW:          'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-400/30 text-red-800 dark:text-red-300',
    LEGAL_ACTION: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-400/30 text-orange-800 dark:text-orange-300',
    LEGAL_DOC:    'bg-pink-50 dark:bg-pink-900/20 border-pink-200 dark:border-pink-400/30 text-pink-800 dark:text-pink-300',
    CASE_NUM:     'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-400/30 text-indigo-800 dark:text-indigo-300',
};

const ENTITY_LABELS = {
    PER: 'شخص', ORG: 'منظمة', LOC: 'موقع', DATE: 'تاريخ',
    LAW: 'قانون', LEGAL_ACTION: 'إجراء قانوني', LEGAL_DOC: 'وثيقة قانونية', CASE_NUM: 'رقم قضية',
};

const ENTITY_DOT_COLORS = {
    PER: 'bg-blue-400', ORG: 'bg-emerald-400', LOC: 'bg-purple-400', DATE: 'bg-amber-400',
    LAW: 'bg-red-400', LEGAL_ACTION: 'bg-orange-400', LEGAL_DOC: 'bg-pink-400', CASE_NUM: 'bg-indigo-400',
};

export default function NERDemo() {
    const { isAdmin } = useAuth();
    const { t, i18n } = useTranslation();
    const isRtl = i18n.language === 'ar';
    const [text, setText]                       = useState('');
    const [entities, setEntities]               = useState([]);
    const [loading, setLoading]                 = useState(false);
    const [error, setError]                     = useState(null);
    const [processingTime, setProcessingTime]   = useState(null);
    const [isEditMode, setIsEditMode]           = useState(false);
    const [tokens, setTokens]                   = useState([]);
    const [tags, setTags]                       = useState([]);
    const [selectedTag, setSelectedTag]         = useState('O');
    const [saveStatus, setSaveStatus]           = useState(null);
    const [personalSaveStatus, setPersonalSaveStatus] = useState(null);
    const [modelVersion, setModelVersion]       = useState('v2');
    const [entityFilter, setEntityFilter]       = useState([]);
    const [ocrLoading, setOcrLoading]           = useState(false);
    const cameraInputRef                        = useRef(null);

    // Feedback submission
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [feedbackNote, setFeedbackNote]           = useState('');
    const [feedbackStatus, setFeedbackStatus]       = useState(null); // null | 'sending' | 'sent' | 'error'

    useEffect(() => {
        const editSource = localStorage.getItem('editFeedback');
        if (editSource) {
            setText(editSource);
            localStorage.removeItem('editFeedback');
        }
    }, []);

    const handleCameraOCR = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setOcrLoading(true);
        setError(null);
        try {
            const formData = new FormData();
            formData.append('file', file);
            const res = await api.post('/ner/ocr-image', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            if (res.data.success && res.data.text) {
                setText(res.data.text);
            } else {
                setError('Could not extract text from the image.');
            }
        } catch {
            setError('Image OCR failed. Please try again.');
        } finally {
            setOcrLoading(false);
            e.target.value = '';
        }
    };

    const handleExtract = async () => {
        if (!text.trim()) { setError('الرجاء إدخال نص للتحليل'); return; }
        setLoading(true); setError(null); setEntities([]); setProcessingTime(null);
        setIsEditMode(false); setTokens([]); setTags([]); setSelectedTag('O');
        try {
            const res = await extractEntities(text, 0.50, modelVersion);
            if (res.success && res.data) {
                setEntities(res.data.entities || []);
                setProcessingTime(res.data.processing_time_ms);
            } else { setError('فشل في استخراج الكيانات'); }
        } catch (err) {
            if (err.response?.status === 401) setError('يجب تسجيل الدخول للوصول إلى هذه الميزة');
            else if (err.response?.status === 503) setError('خدمة NER غير متاحة. يرجى التحقق من تشغيل خدمة Python');
            else setError(err.response?.data?.message || 'حدث خطأ أثناء معالجة النص');
        } finally { setLoading(false); }
    };

    const handleFixWithAI = async () => {
        setLoading(true); setError(null);
        try {
            const res = await FixWithAI(text);
            if (res.success && res.data) {
                setTokens(res.data.tokens || []);
                setTags(res.data.tags || []);
                if (!isEditMode) setIsEditMode(true);
                setSaveStatus(null);
            } else { setError('فشل في معالجة الذكاء الاصطناعي'); }
        } catch { setError('حدث خطأ أثناء الاتصال بالذكاء الاصطناعي'); }
        finally { setLoading(false); }
    };

    const syncToEditMode = (currentEntities) => {
        const words = text.split(/(\s+)/);
        const newTokens = [], newTags = [];
        let charOffset = 0;
        words.forEach(word => {
            if (word.trim()) {
                newTokens.push(word);
                const wordStart = charOffset, wordEnd = charOffset + word.length;
                const entity = currentEntities.find(e =>
                    (wordStart >= e.start && wordStart < e.end) || (wordEnd > e.start && wordEnd <= e.end)
                );
                if (entity) {
                    const entityText = text.substring(entity.start, entity.end);
                    const firstWord = entityText.split(/\s+/)[0];
                    if (word === firstWord && wordStart >= entity.start && wordStart < entity.start + firstWord.length + 1)
                        newTags.push(`B-${entity.type}`);
                    else newTags.push(`I-${entity.type}`);
                } else { newTags.push('O'); }
            }
            charOffset += word.length;
        });
        setTokens(newTokens); setTags(newTags);
    };

    const toggleEditMode = () => {
        if (!isEditMode) syncToEditMode(entities);
        setIsEditMode(!isEditMode); setSaveStatus(null);
    };

    const handleTokenClick = (idx) => {
        const newTags = [...tags];
        newTags[idx] = selectedTag === 'O' ? 'O' : `B-${selectedTag}`;
        setTags(newTags);
    };

    const handleSaveDataset = async (isPersonal = false) => {
        // If we have no tokens yet (user didn't use AI fix), auto-derive them from entities
        let finalTokens = tokens;
        let finalTags   = tags;
        if (finalTokens.length === 0 && text.trim()) {
            const words = text.split(/(\s+)/).filter(w => w.trim());
            const newTokens = [], newTags = [];
            let charOffset = 0;
            text.split(/(\s+)/).forEach(word => {
                if (word.trim()) {
                    newTokens.push(word);
                    const wordStart = charOffset;
                    const wordEnd   = charOffset + word.length;
                    const entity = entities.find(e =>
                        (wordStart >= e.start && wordStart < e.end) ||
                        (wordEnd   >  e.start && wordEnd   <= e.end)
                    );
                    newTags.push(entity ? `B-${entity.type}` : 'O');
                }
                charOffset += word.length;
            });
            finalTokens = newTokens;
            finalTags   = newTags;
        }
        // Nothing to save at all
        if (!text.trim()) return;

        if (isPersonal) {
            setPersonalSaveStatus('saving');
        } else {
            setLoading(true); setSaveStatus('saving');
        }
        try {
            const res = await saveData({ text, tokens: finalTokens, tags: finalTags, entities, isPersonal });
            if (res.success) {
                if (isPersonal) {
                    setPersonalSaveStatus('success');
                    setTimeout(() => setPersonalSaveStatus(null), 3000);
                } else {
                    setSaveStatus('success');
                    setTimeout(() => setSaveStatus(null), 3000);
                }
            } else {
                setError('فشل في حفظ البيانات');
                if (isPersonal) setPersonalSaveStatus('error'); else setSaveStatus('error');
            }
        } catch (err) {
            setError(err?.response?.data?.message || 'حدث خطأ أثناء حفظ البيانات');
            if (isPersonal) setPersonalSaveStatus('error'); else setSaveStatus('error');
        } finally {
            if (!isPersonal) setLoading(false);
        }
    };

    const handleSubmitFeedback = async () => {
        if (!text.trim()) return;
        setFeedbackStatus('sending');

        // Derive corrected entities from current tokens+tags if in edit mode,
        // otherwise fall back to the original extracted entities
        let correctedEntities = [];
        if (tokens.length > 0) {
            const grouped = tokens.reduce((acc, tok, i) => {
                const tag = tags[i];
                if (tag && tag !== 'O') {
                    const type = tag.replace(/^[BI]-/, '');
                    if (!acc[type]) acc[type] = [];
                    acc[type].push(tok);
                }
                return acc;
            }, {});
            correctedEntities = Object.entries(grouped).flatMap(([type, txts]) =>
                txts.map(t => ({ text: t, type }))
            );
        } else {
            // Not in edit mode — use the extracted entities as corrections
            correctedEntities = entities.map(e => ({ text: e.text, type: e.type }));
        }

        try {
            // Serialize to plain objects — strips any React proxy wrappers
            const plainOriginalEntities = (entities || []).map(e => ({
                text: String(e.text || ''),
                type: String(e.type || ''),
                start: Number(e.start ?? 0),
                end:   Number(e.end   ?? 0),
                confidence: Number(e.confidence ?? 0)
            }));

            await api.post('/feedback', {
                originalText: text,
                originalEntities: plainOriginalEntities,
                correctedTokens: tokens,
                correctedTags: tags,
                correctedEntities,
                userNote: feedbackNote
            });
            setFeedbackStatus('sent');
            setTimeout(() => { setFeedbackStatus(null); setShowFeedbackModal(false); setFeedbackNote(''); }, 2500);
        } catch (err) {
            console.error('Feedback error:', err?.response?.data);
            setFeedbackStatus('error');
        }
    };

    const renderHighlightedText = () => {
        if (entities.length === 0) return <p className="text-gray-800 dark:text-slate-300 text-right leading-relaxed">{text}</p>;
        const sorted = [...entities].sort((a, b) => a.start - b.start);
        const parts = []; let last = 0;
        sorted.forEach((entity, idx) => {
            if (entity.start > last) parts.push(<span key={`t-${idx}`} className="text-gray-700 dark:text-slate-300">{text.substring(last, entity.start)}</span>);
            const isFiltered = entityFilter.length > 0 && !entityFilter.includes(entity.type);
            if (isFiltered) {
                parts.push(<span key={`ef-${idx}`} className="text-gray-700 dark:text-slate-300">{text.substring(entity.start, entity.end)}</span>);
            } else {
                const cls = ENTITY_COLORS[entity.type] || 'bg-gray-100 dark:bg-slate-700 border-gray-200 text-gray-800';
                parts.push(
                    <span key={`e-${idx}`}
                        className={`${cls} border px-1.5 py-0.5 rounded-md mx-0.5 font-semibold cursor-help text-sm inline-flex items-baseline gap-1`}
                        title={`${ENTITY_LABELS[entity.type] || entity.type} — ${(entity.confidence * 100).toFixed(0)}%`}
                    >
                        {entity.text}
                        <span className="text-[10px] opacity-50 font-mono">{(entity.confidence * 100).toFixed(0)}%</span>
                    </span>
                );
            }
            last = entity.end;
        });
        if (last < text.length) parts.push(<span key="t-end" className="text-gray-700 dark:text-slate-300">{text.substring(last)}</span>);
        return <div className="text-right leading-loose">{parts}</div>;
    };

    const groupedEntities = entities.reduce((acc, e) => {
        if (!acc[e.type]) acc[e.type] = [];
        acc[e.type].push(e); return acc;
    }, {});

    const sampleTexts = [
        'في يوم الاثنين 12 فيفري 2024 زار الرئيس قيس سعيد البنك الوطني الفلاحي',
        'عقدت المحكمة الابتدائية بتونس جلسة استماع في قضية رقم 2024/156',
        'أعلنت وزارة الصحة عن تسجيل حالات جديدة في ولاية صفاقس',
    ];

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950">

            {/* Header */}
            <div className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800">
                <div className="container mx-auto px-5 lg:px-14 py-7" dir={isRtl ? 'rtl' : 'ltr'}>
                    <div className="flex items-center gap-2 mb-1">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border border-blue-200/60 dark:border-blue-800/60">
                            <FiZap size={10} />
                            {t('ner.badge')}
                        </span>
                    </div>
                    <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-1">
                        {t('ner.title')}
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-slate-400">{t('ner.subtitle')}</p>
                </div>
            </div>

            <div className="container mx-auto px-5 lg:px-14 py-8" dir={isRtl ? 'rtl' : 'ltr'}>
                <div className="grid lg:grid-cols-3 gap-6">

                    {/* Left — Input + Results */}
                    <div className="lg:col-span-2 space-y-5">

                        {/* Input card */}
                        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                            <div className="flex items-center gap-2 px-5 py-3.5 border-b border-gray-100 dark:border-slate-800">
                                <FiEdit2 size={13} className="text-gray-400 dark:text-slate-500" />
                                <h2 className="text-sm font-semibold text-gray-800 dark:text-white">
                                    {t('ner.inputLabel')}
                                </h2>
                            </div>
                            <div className="p-5">
                                {/* Hidden camera/image input */}
                                <input
                                    ref={cameraInputRef}
                                    type="file"
                                    accept="image/*"
                                    capture="environment"
                                    className="hidden"
                                    onChange={handleCameraOCR}
                                />
                                <div className="relative">
                                    <textarea
                                        value={text}
                                        onChange={e => setText(e.target.value)}
                                        onKeyDown={e => { if (e.ctrlKey && e.key === 'Enter') handleExtract(); }}
                                        className="w-full h-40 px-4 py-3 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 resize-none text-right leading-relaxed text-sm transition-all duration-200 pr-12"
                                        placeholder={t('ner.placeholder')}
                                        dir="rtl"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => cameraInputRef.current?.click()}
                                        disabled={ocrLoading}
                                        title="Take a photo or upload an image to extract text"
                                        className="absolute top-2.5 left-2.5 w-8 h-8 flex items-center justify-center rounded-lg bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-400 transition-all shadow-sm"
                                    >
                                        {ocrLoading
                                            ? <div className="w-3.5 h-3.5 border-2 border-blue-400/30 border-t-blue-500 rounded-full animate-spin" />
                                            : <FiCamera size={14} />}
                                    </button>
                                </div>
                                <div className="flex items-center justify-between mt-3">
                                    <div className="flex items-center gap-3">
                                        <select 
                                            value={modelVersion} 
                                            onChange={e => setModelVersion(e.target.value)} 
                                            className="bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 text-xs px-2 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 outline-none"
                                        >
                                            <option value="v2">NER Model V2 (Recommended)</option>
                                            <option value="v1">NER Model V1 (Legacy)</option>
                                        </select>
                                        <span className="text-xs text-gray-400 dark:text-slate-500 hidden sm:inline">
                                            {text.length} {t('ner.chars')} · {t('ner.shortcut')}
                                        </span>
                                    </div>
                                    <button
                                        onClick={handleExtract}
                                        disabled={loading || !text.trim()}
                                        className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl shadow-sm shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:-translate-y-0.5 disabled:translate-y-0"
                                    >
                                        {loading
                                            ? <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            : <FiZap size={13} />
                                        }
                                        {loading ? t('ner.processing') : t('ner.extract')}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 text-red-600 dark:text-red-400 rounded-2xl text-sm flex items-start gap-2.5">
                                <FiAlertTriangle size={14} className="shrink-0 mt-0.5" />
                                {error}
                            </div>
                        )}

                        {/* Results */}
                        {entities.length > 0 && (
                            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                                <div className="flex justify-between items-center px-5 py-3.5 border-b border-gray-100 dark:border-slate-800">
                                    <div className="flex items-center gap-2.5">
                                        <FiZap size={13} className="text-blue-600 dark:text-blue-400" />
                                        <h2 className="text-sm font-semibold text-gray-800 dark:text-white">
                                            {isEditMode ? t('ner.editMode') : t('ner.results')}
                                        </h2>
                                        {processingTime && (
                                            <span className="flex items-center gap-1 text-xs text-gray-400 dark:text-slate-500 bg-gray-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                                                <FiClock size={10} />
                                                {processingTime.toFixed(0)} ms
                                            </span>
                                        )}
                                    </div>
                                    {isAdmin && (
                                        <div className="flex gap-2">
                                            <button onClick={handleFixWithAI} disabled={loading}
                                                className="px-3 py-1.5 bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800/50 text-violet-700 dark:text-violet-400 hover:bg-violet-100 dark:hover:bg-violet-900/40 rounded-lg text-xs font-medium transition-colors">
                                                {t('ner.fixAI')}
                                            </button>
                                            <button onClick={toggleEditMode}
                                                className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${isEditMode ? 'bg-gray-100 dark:bg-slate-700 border-gray-200 dark:border-slate-600 text-gray-700 dark:text-slate-300' : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800/50 text-blue-700 dark:text-blue-400 hover:bg-blue-100'}`}>
                                                {isEditMode ? t('ner.viewMode') : t('ner.manualEdit')}
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div className="p-5">
                                    {isEditMode ? (
                                        <div className="space-y-4">
                                            {/* Tag selector */}
                                            <div className="flex flex-wrap gap-2 p-4 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl">
                                                <span className="text-xs text-gray-400 dark:text-slate-500 w-full mb-1">{t('ner.selectEntity')}</span>
                                                <button onClick={() => setSelectedTag('O')}
                                                    className={`px-3 py-1 rounded-full text-xs font-bold border transition-all ${selectedTag === 'O' ? 'bg-gray-300 dark:bg-slate-400 text-gray-700 dark:text-slate-950 border-gray-300' : 'bg-transparent text-gray-500 dark:text-slate-500 border-gray-200 dark:border-slate-700 hover:border-blue-400'}`}>
                                                    {t('ner.remove')}
                                                </button>
                                                {Object.entries(ENTITY_LABELS).map(([type, label]) => (
                                                    <button key={type} onClick={() => setSelectedTag(type)}
                                                        className={`px-3 py-1 rounded-full text-xs font-bold border transition-all ${selectedTag === type ? `${ENTITY_COLORS[type]} ring-2 ring-blue-500/40` : 'bg-transparent text-gray-500 dark:text-slate-500 border-gray-200 dark:border-slate-700 hover:border-blue-400'}`}>
                                                        {label}
                                                    </button>
                                                ))}
                                            </div>
                                            {/* Token grid */}
                                            <div className="flex flex-wrap gap-2 p-4 border-2 border-dashed border-gray-200 dark:border-slate-700 rounded-xl bg-gray-50/30 dark:bg-slate-950/40 min-h-[80px] leading-loose" dir="rtl">
                                                {tokens.map((token, idx) => {
                                                    const tag = tags[idx];
                                                    const type = tag?.startsWith('B-') || tag?.startsWith('I-') ? tag.split('-')[1] : null;
                                                    const cls = type ? ENTITY_COLORS[type] : 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700';
                                                    return (
                                                        <span key={idx} onClick={() => handleTokenClick(idx)}
                                                            className={`cursor-pointer px-2.5 py-1 rounded-lg border transition-all select-none text-sm font-medium ${cls}`}
                                                            title={tag}>
                                                            {token}
                                                        </span>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="p-4 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 rounded-xl leading-loose text-right">
                                            {renderHighlightedText()}
                                        </div>
                                    )}
                                </div>

                                {/* ── Action buttons — always shown after extraction ── */}
                                <div className="flex flex-wrap justify-end gap-2 px-5 py-3.5 border-t border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-950/30">
                                    {/* Personal Save */}
                                    <button onClick={() => handleSaveDataset(true)} disabled={personalSaveStatus === 'saving' || personalSaveStatus === 'success'}
                                        className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition-all border ${
                                            personalSaveStatus === 'success'
                                                ? 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-900/20 dark:text-teal-400 dark:border-teal-800/50'
                                                : 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:border-teal-400'
                                        }`}>
                                        {personalSaveStatus === 'saving'
                                            ? <div className="w-3.5 h-3.5 border-2 border-teal-400/40 border-t-teal-600 rounded-full animate-spin" />
                                            : <FiBookmark size={13} />}
                                        {personalSaveStatus === 'saving' ? '...' : personalSaveStatus === 'success' ? 'تم الحفظ' : 'حفظ لنفسي'}
                                    </button>

                                    {/* Submit feedback to admin */}
                                    <button onClick={() => setShowFeedbackModal(true)}
                                        className="flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm border bg-violet-50 dark:bg-violet-900/20 border-violet-200 dark:border-violet-800/50 text-violet-700 dark:text-violet-400 hover:bg-violet-100 transition-all">
                                        <FiMessageSquare size={13} />
                                        إرسال تصحيح
                                    </button>

                                    {/* Admin save to training */}
                                    {isAdmin && (
                                        <button onClick={() => handleSaveDataset(false)} disabled={loading || saveStatus === 'success'}
                                            className={`flex items-center gap-2 px-5 py-2 rounded-xl font-semibold text-sm transition-all ${saveStatus === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800/50' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-600/20'}`}>
                                            {saveStatus === 'saving'
                                                ? <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                : <FiSave size={13} />}
                                            {saveStatus === 'saving' && t('ner.saving')}
                                            {saveStatus === 'success' && t('ner.saved')}
                                            {saveStatus === 'error' && t('ner.saveFailed')}
                                            {!saveStatus && t('ner.saveTraining')}
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Entity list */}
                        {entities.length > 0 && !isEditMode && (
                            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
                                <h2 className="text-sm font-semibold text-gray-800 dark:text-white mb-4">
                                    {t('ner.entitiesFound')} ({entities.length})
                                </h2>
                                <div className="space-y-4">
                                    {Object.entries(groupedEntities).map(([type, ents]) => (
                                        <div key={type}>
                                            <div className="flex items-center gap-2 mb-2">
                                                <div className={`w-2 h-2 rounded-full ${ENTITY_DOT_COLORS[type] || 'bg-gray-400'}`} />
                                                <h3 className="text-xs font-semibold text-gray-600 dark:text-slate-400 uppercase tracking-wider">
                                                    {ENTITY_LABELS[type] || type} ({ents.length})
                                                </h3>
                                            </div>
                                            <div className="flex flex-wrap gap-1.5">
                                                {ents.map((entity, idx) => (
                                                    <span key={idx} className={`${ENTITY_COLORS[entity.type] || 'bg-gray-100 border-gray-200 text-gray-800'} border px-3 py-1 rounded-full text-sm font-medium`}>
                                                        {entity.text}
                                                        <span className="text-[10px] opacity-50 ml-1 font-mono">
                                                            {(entity.confidence * 100).toFixed(0)}%
                                                        </span>
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right — Legend + Samples + Tips */}
                    <div className="space-y-5">

                        {/* Legend */}
                        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
                            <h3 className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                                {t('ner.legend')}
                            </h3>
                            <div className="space-y-2.5">
                                {Object.entries(ENTITY_LABELS).map(([type, label]) => (
                                    <div key={type} className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-2 h-2 rounded-full ${ENTITY_DOT_COLORS[type]}`} />
                                            <span className="text-sm text-gray-600 dark:text-slate-400">{label}</span>
                                        </div>
                                        <span className={`${ENTITY_COLORS[type]} border px-2 py-0.5 rounded-md text-[10px] font-mono`}>
                                            {type}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Entity Filter (only after extraction) */}
                        {entities.length > 0 && (
                            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
                                <h3 className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                                    {t('ner.filter') || 'Filter Entities'}
                                </h3>
                                <div className="flex flex-wrap gap-1.5">
                                    {[...new Set(entities.map(e => e.type))].map(type => {
                                        const active = entityFilter.length === 0 || entityFilter.includes(type);
                                        return (
                                            <button key={type}
                                                onClick={() => setEntityFilter(prev =>
                                                    prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
                                                )}
                                                className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${
                                                    active
                                                        ? `${ENTITY_COLORS[type]} ring-1 ring-black/5`
                                                        : 'bg-white dark:bg-slate-950 border-gray-200 dark:border-slate-700 text-gray-400 dark:text-slate-600 opacity-50'
                                                }`}
                                            >
                                                {ENTITY_LABELS[type] || type} ({entities.filter(e => e.type === type).length})
                                            </button>
                                        );
                                    })}
                                    {entityFilter.length > 0 && (
                                        <button onClick={() => setEntityFilter([])}
                                            className="px-2.5 py-1 rounded-full text-xs font-semibold border bg-gray-100 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-400">
                                            Reset
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Sample texts */}
                        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
                            <h3 className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                                {t('ner.samples')}
                            </h3>
                            <div className="space-y-2">
                                {sampleTexts.map((sample, i) => (
                                    <button key={i} onClick={() => setText(sample)}
                                        className="w-full text-right p-3 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 rounded-xl text-gray-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 text-xs leading-relaxed transition-all duration-200">
                                        {sample}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Tips */}
                        <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/40 rounded-2xl p-5">
                            <h3 className="text-xs font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider mb-3">
                                {t('ner.tips')}
                            </h3>
                            <ul className="space-y-2 text-xs text-blue-700 dark:text-slate-400 text-right">
                                <li className="flex items-start gap-1.5"><span className="shrink-0 mt-0.5">·</span>{t('ner.tip1')}</li>
                                <li className="flex items-start gap-1.5"><span className="shrink-0 mt-0.5">·</span>{t('ner.tip2')}</li>
                                <li className="flex items-start gap-1.5"><span className="shrink-0 mt-0.5">·</span>{t('ner.tip3')}</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Feedback Modal ── */}
            {showFeedbackModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" dir="rtl">
                    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-2xl shadow-2xl p-6 w-full max-w-lg space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="font-display text-lg font-bold text-gray-900 dark:text-white">إرسال تصحيح للمراجعة</h3>
                            <button onClick={() => { setShowFeedbackModal(false); setFeedbackStatus(null); }}
                                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-400 transition-colors">
                                <FiX size={16} />
                            </button>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-slate-400">
                            سيتم إرسال التصحيح الذي أجريته إلى المسؤول لمراجعته. إذا تمت الموافقة، سيتم استخدامه لتحسين النموذج.
                        </p>
                        <div>
                            <label className="text-xs font-semibold text-gray-600 dark:text-slate-400 block mb-1">ملاحظة (اختياري)</label>
                            <textarea value={feedbackNote} onChange={e => setFeedbackNote(e.target.value)}
                                placeholder="اشرح سبب التصحيح أو أضف ملاحظة للمسؤول..."
                                className="w-full h-24 px-3 py-2 bg-gray-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-700 rounded-xl text-sm text-gray-900 dark:text-white resize-none focus:outline-none focus:border-blue-500"
                                dir="rtl" />
                        </div>

                        {feedbackStatus === 'error' && (
                            <p className="text-xs text-red-600 dark:text-red-400">حدث خطأ. حاول مرة أخرى.</p>
                        )}
                        {feedbackStatus === 'sent' && (
                            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-sm font-semibold">
                                <FiCheck size={14} /> تم الإرسال! سيراجعه المسؤول قريباً.
                            </div>
                        )}

                        <div className="flex gap-3 justify-end">
                            <button onClick={() => { setShowFeedbackModal(false); setFeedbackStatus(null); }}
                                className="px-4 py-2 rounded-xl text-sm font-medium border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                                إلغاء
                            </button>
                            <button onClick={handleSubmitFeedback} disabled={feedbackStatus === 'sending' || feedbackStatus === 'sent'}
                                className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold bg-violet-600 hover:bg-violet-700 text-white disabled:opacity-60 transition-colors">
                                {feedbackStatus === 'sending'
                                    ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    : <FiMessageSquare size={13} />
                                }
                                إرسال للمراجعة
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

