import { useState, useRef } from 'react';
import { annotatePDF } from '../../services/nerService';
import api from '../../services/api';
import { useTranslation } from 'react-i18next';
import { FiUploadCloud, FiDownload, FiFileText, FiCheckCircle, FiAlertTriangle, FiX, FiBookmark } from 'react-icons/fi';

const colorLegend = [
    { color: '#93c5fd', label: 'شخص',       type: 'PER' },
    { color: '#6ee7b7', label: 'منظمة',      type: 'ORG' },
    { color: '#c4b5fd', label: 'موقع',       type: 'LOC' },
    { color: '#fcd34d', label: 'تاريخ',      type: 'DATE' },
    { color: '#fca5a5', label: 'قانون',      type: 'LAW' },
    { color: '#fdba74', label: 'إجراء',      type: 'LEGAL_ACTION' },
    { color: '#f9a8d4', label: 'وثيقة',      type: 'LEGAL_DOC' },
    { color: '#a5b4fc', label: 'رقم قضية',   type: 'CASE_NUM' },
];

export default function PDFMarker() {
    const { t, i18n } = useTranslation();
    const isRtl = i18n.language === 'ar';
    const [file, setFile]             = useState(null);
    const [pdfBlobUrl, setPdfBlobUrl] = useState(null);
    const [loading, setLoading]       = useState(false);
    const [error, setError]           = useState(null);
    const [dragOver, setDragOver]     = useState(false);
    const [modelVersion, setModelVersion] = useState('v2');
    const [savedToArchive, setSavedToArchive] = useState(false);
    const [archiveSaving, setArchiveSaving]   = useState(false);
    const fileInputRef                = useRef(null);

    const handleFileChange = (e) => {
        const f = e.target.files[0];
        if (f && f.type === 'application/pdf') { setFile(f); setPdfBlobUrl(null); setError(null); }
        else { setError('الرجاء اختيار ملف PDF صالح'); setFile(null); }
    };

    const handleDragOver  = (e) => { e.preventDefault(); setDragOver(true); };
    const handleDragLeave = () => setDragOver(false);
    const handleDrop = (e) => {
        e.preventDefault(); setDragOver(false);
        const f = e.dataTransfer.files[0];
        if (f && f.type === 'application/pdf') { setFile(f); setPdfBlobUrl(null); setError(null); }
        else { setError('الرجاء إسقاط ملف PDF صالح'); }
    };

    const handleProcessPDF = async () => {
        if (!file) { setError('الرجاء اختيار ملف أولاً'); return; }
        setLoading(true); setError(null); setPdfBlobUrl(null); setSavedToArchive(false);
        try {
            const blob = await annotatePDF(file, 0.50, modelVersion);
            setPdfBlobUrl(URL.createObjectURL(blob));
        } catch (err) {
            if (err.response?.status === 401) setError('يجب تسجيل الدخول للوصول إلى هذه الميزة');
            else setError('حدث خطأ أثناء معالجة الملف. يرجى التأكد من تشغيل جميع الخدمات.');
        } finally { setLoading(false); }
    };

    const handleSaveToArchive = async (extractedText, entities) => {
        setArchiveSaving(true);
        try {
            await api.post('/ner/save', {
                text: extractedText || `[PDF] ${file?.name}`,
                tokens: [],
                tags: [],
                entities: entities || [],
                source: 'pdf',
                sourceFile: file?.name || 'unknown.pdf',
                isPersonal: false
            });
            setSavedToArchive(true);
        } catch {
            setError('فشل حفظ الملف في الأرشيف');
        } finally { setArchiveSaving(false); }
    };

    const handleDownload = () => {
        if (!pdfBlobUrl || !file) return;
        const a = document.createElement('a');
        a.href = pdfBlobUrl;
        a.download = 'annotated_' + file.name.replace(/\.pdf$/i, '') + '.docx';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950">

            {/* Header */}
            <div className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800">
                <div className="container mx-auto px-4 sm:px-6 lg:px-14 py-5 md:py-7" dir={isRtl ? 'rtl' : 'ltr'}>
                    <div className="flex items-center gap-2 mb-1">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-400 border border-violet-200/60 dark:border-violet-800/60">
                            <FiFileText size={10} />
                            {t('pdf.badge')}
                        </span>
                    </div>
                    <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-1">
                        {t('pdf.title')}
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-slate-400">{t('pdf.subtitle')}</p>
                </div>
            </div>

            <div className="container mx-auto px-4 sm:px-6 lg:px-14 py-5 md:py-8">
                <div className="max-w-2xl mx-auto space-y-5" dir={isRtl ? 'rtl' : 'ltr'}>

                    {/* Upload card */}
                    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                        <div className="flex items-center gap-2 px-5 py-3.5 border-b border-gray-100 dark:border-slate-800">
                            <FiUploadCloud size={13} className="text-gray-400 dark:text-slate-500" />
                            <h2 className="text-sm font-semibold text-gray-800 dark:text-white">{t('pdf.upload')}</h2>
                        </div>
                        <div className="p-5">

                            {/* Drop zone */}
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
                                    dragOver
                                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/10 scale-[1.01]'
                                        : 'border-gray-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-600 hover:bg-gray-50 dark:hover:bg-slate-800/30'
                                }`}
                            >
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                    accept="application/pdf"
                                    className="hidden"
                                />

                                {file ? (
                                    <div>
                                        <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-700 rounded-2xl flex items-center justify-center mx-auto mb-3">
                                            <FiFileText size={24} className="text-blue-600 dark:text-blue-400" />
                                        </div>
                                        <p className="text-gray-900 dark:text-white font-semibold text-base mb-1">{file.name}</p>
                                        <p className="text-gray-400 dark:text-slate-500 text-sm mb-3">
                                            {(file.size / 1024 / 1024).toFixed(2)} MB
                                        </p>
                                        <button
                                            onClick={e => { e.stopPropagation(); setFile(null); setPdfBlobUrl(null); }}
                                            className="inline-flex items-center gap-1.5 text-xs text-red-500 dark:text-red-400 hover:text-red-600 transition-colors"
                                        >
                                            <FiX size={11} /> {t('pdf.removeFile')}
                                        </button>
                                    </div>
                                ) : (
                                    <div>
                                        <div className="w-14 h-14 bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl flex items-center justify-center mx-auto mb-3">
                                            <FiUploadCloud size={24} className="text-gray-400 dark:text-slate-500" />
                                        </div>
                                        <p className="text-gray-700 dark:text-slate-300 font-medium text-base mb-1">{t('pdf.dropZone')}</p>
                                        <p className="text-gray-400 dark:text-slate-500 text-sm">{t('pdf.dropLimit')}</p>
                                    </div>
                                )}
                            </div>

                            <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
                                <select 
                                    value={modelVersion} 
                                    onChange={e => setModelVersion(e.target.value)} 
                                    className="bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 text-sm px-3 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 outline-none"
                                >
                                    <option value="v2">NER Model V2 (Recommended)</option>
                                    <option value="v1">NER Model V1 (Legacy)</option>
                                </select>
                                <button
                                    onClick={handleProcessPDF}
                                    disabled={loading || !file}
                                    className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl shadow-lg shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none transition-all duration-200 hover:-translate-y-0.5 disabled:translate-y-0 hover:shadow-blue-600/30 hover:shadow-xl"
                                >
                                    {loading ? (
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : <FiFileText size={14} />}
                                    {loading ? t('common.loading') : t('pdf.process')}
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

                    {/* Success */}
                    {pdfBlobUrl && (
                        <div className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/40 rounded-2xl p-8 text-center shadow-sm">
                            <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/40 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <FiCheckCircle size={24} className="text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <h2 className="font-display text-lg font-bold text-gray-900 dark:text-white mb-1">{t('pdf.success')}</h2>
                            <p className="text-sm text-gray-500 dark:text-slate-400 mb-5">{t('pdf.successDesc')}</p>
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                                <button
                                    onClick={handleDownload}
                                    className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-semibold text-sm shadow-lg shadow-emerald-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-emerald-600/30 hover:shadow-xl"
                                >
                                    <FiDownload size={14} />
                                    {t('pdf.download')}
                                </button>
                                {!savedToArchive ? (
                                    <button
                                        onClick={() => handleSaveToArchive()}
                                        disabled={archiveSaving}
                                        className="inline-flex items-center gap-2 bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 border border-indigo-200 dark:border-indigo-800/50 text-indigo-700 dark:text-indigo-400 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all disabled:opacity-60"
                                    >
                                        {archiveSaving
                                            ? <div className="w-4 h-4 border-2 border-indigo-300 border-t-indigo-600 rounded-full animate-spin" />
                                            : <FiBookmark size={14} />
                                        }
                                        حفظ في أرشيف البحث
                                    </button>
                                ) : (
                                    <div className="inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-sm font-semibold">
                                        <FiCheckCircle size={14} /> تم الحفظ في الأرشيف
                                    </div>
                                )}
                            </div>
                            <p className="text-xs text-gray-400 dark:text-slate-500 mt-3">
                                الحفظ في الأرشيف يسجّل اسم الملف فقط — لا يُرفع الـ PDF
                            </p>
                        </div>
                    )}

                    {/* Color legend */}
                    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5">
                        <h3 className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-4">
                            {t('pdf.colors')}
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {colorLegend.map((item) => (
                                <div key={item.type} className="flex items-center gap-2">
                                    <div
                                        className="w-3 h-3 rounded-md shrink-0 border border-black/10"
                                        style={{ backgroundColor: item.color }}
                                    />
                                    <div>
                                        <p className="text-sm font-medium text-gray-700 dark:text-slate-300 leading-tight">{item.label}</p>
                                        <p className="text-[10px] text-gray-400 dark:text-slate-500 font-mono leading-none mt-0.5">{item.type}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
