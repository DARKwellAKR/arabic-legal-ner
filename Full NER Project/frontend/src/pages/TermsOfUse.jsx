import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { FiFileText } from 'react-icons/fi';
import { useEffect } from 'react';

const TermsOfUse = () => {
    const { t, i18n } = useTranslation();
    const isRtl = i18n.language === 'ar';

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="min-h-screen bg-slate-950 py-12 md:py-24 px-4 sm:px-6 lg:px-16" dir={isRtl ? 'rtl' : 'ltr'}>
            <div className="container mx-auto max-w-4xl">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-14 shadow-xl">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-center">
                            <FiFileText className="text-2xl text-amber-500" />
                        </div>
                        <h1 className="text-3xl md:text-4xl font-bold text-white font-serif">{t('footer.terms') || 'شروط الاستخدام'}</h1>
                    </div>
                    
                    <div className="space-y-8 text-slate-300 leading-relaxed text-sm md:text-base">
                        <section>
                            <h2 className="text-xl font-bold text-white mb-4">1. قبول الشروط</h2>
                            <p>
                                باستخدامك لمنصة الفهم الآلي التونسي للوثائق (NER)، فإنك توافق على الالتزام بشروط وأحكام الاستخدام الموضحة في هذه الصفحة. وفي حالة عدم موافقتك على أي بند، يجب الامتناع عن استخدام المنصة.
                            </p>
                        </section>
                        <section>
                            <h2 className="text-xl font-bold text-white mb-4">2. التزامات المستخدم</h2>
                            <p>
                                يلتزم المستخدم بعدم استخدام المنصة لأي غرض غير قانوني، وعدم رفع أي محتوى يحتوي على برمجيات خبيثة أو فيروسات يمكن أن تضر بالنظام الأساسي أو بيانات باقي المستخدمين.
                            </p>
                        </section>
                        <section>
                            <h2 className="text-xl font-bold text-white mb-4">3. الملكية الفكرية لحقوق الاستخراج</h2>
                            <p>
                                الخدمة موجهة لمساعدة الحقوقيين والمحامين والباحثين في تونس. النتائج التي تنتجها الذكاء الاصطناعي هي من باب التوجيه الآلي، وتتطلب مراجعة بشرية قبل اعتمادها قانونياً. المنصة لا تتحمل أي التزامات قانونية تجاه القرارات المبنية على هذه النتائج.
                            </p>
                        </section>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default TermsOfUse;
