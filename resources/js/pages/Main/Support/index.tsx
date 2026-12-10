import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { showToast } from '@/utils/toast'
import PageMeta from '@/components/common/PageMeta'

interface FAQItem {
    question: string
    answer: string
}

export default function Support() {
    const { t } = useTranslation()
    const [openFaq, setOpenFaq] = useState<number | null>(0)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: 'general',
        message: '',
    })

    const faqs: FAQItem[] = [
        {
            question: t('main.support.faqs.0.question'),
            answer: t('main.support.faqs.0.answer'),
        },
        {
            question: t('main.support.faqs.1.question'),
            answer: t('main.support.faqs.1.answer'),
        },
        {
            question: t('main.support.faqs.2.question'),
            answer: t('main.support.faqs.2.answer'),
        },
        {
            question: t('main.support.faqs.3.question'),
            answer: t('main.support.faqs.3.answer'),
        },
    ]

    const toggleFaq = (index: number) => {
        setOpenFaq(openFaq === index ? null : index)
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!formData.name || !formData.email || !formData.message) {
            showToast.error(
                t('main.support.form.toastMissingTitle'),
                t('main.support.form.toastMissingDesc')
            )
            return
        }

        showToast.success(
            t('main.support.form.toastSentTitle'),
            t('main.support.form.toastSentDesc')
        )
        setFormData({ name: '', email: '', subject: 'general', message: '' })
    }

    return (
        <>
            <PageMeta
                title={t('main.support.metaTitle')}
                description={t('main.support.metaDescription')}
            />
            <div className="min-h-screen pt-28 pb-16 px-4 md:px-8 max-w-5xl mx-auto text-white">
                {/* Header Banner */}
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <div className="inline-flex items-center gap-2 glass-panel px-4 py-1.5 rounded-full text-primary text-xs font-bold uppercase tracking-widest mb-4">
                        <span className="material-symbols-outlined text-sm">support_agent</span>
                        <span>{t('main.support.badge')}</span>
                    </div>
                    <h1 className="font-headline font-black italic tracking-tight text-3xl md:text-5xl text-white mb-4">
                        {t('main.support.titlePrefix')}{' '}
                        <span className="text-primary">{t('main.support.titleHighlight')}</span>
                    </h1>
                    <p className="text-on-surface-variant text-sm md:text-base leading-relaxed">
                        {t('main.support.subtitle')}
                    </p>
                </div>

                {/* Quick Contact Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
                    <div className="glass-panel border border-white/10 rounded-2xl p-6 text-center hover:border-primary/30 transition-all">
                        <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
                            <span className="material-symbols-outlined text-2xl">mail</span>
                        </div>
                        <h3 className="font-bold text-white text-base mb-1">{t('main.support.cards.emailTitle')}</h3>
                        <p className="text-on-surface-variant text-xs mb-3">{t('main.support.cards.emailDesc')}</p>
                        <span dir="ltr" className="text-primary text-xs font-bold inline-block">
                            support@footballarena.com
                        </span>
                    </div>

                    <div className="glass-panel border border-white/10 rounded-2xl p-6 text-center hover:border-primary/30 transition-all">
                        <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
                            <span className="material-symbols-outlined text-2xl">groups</span>
                        </div>
                        <h3 className="font-bold text-white text-base mb-1">{t('main.support.cards.communityTitle')}</h3>
                        <p className="text-on-surface-variant text-xs mb-3">{t('main.support.cards.communityDesc')}</p>
                        <span dir="ltr" className="text-primary text-xs font-bold inline-block">
                            discord.gg/footballarena
                        </span>
                    </div>

                    <div className="glass-panel border border-white/10 rounded-2xl p-6 text-center hover:border-primary/30 transition-all">
                        <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
                            <span className="material-symbols-outlined text-2xl">bug_report</span>
                        </div>
                        <h3 className="font-bold text-white text-base mb-1">{t('main.support.cards.reportTitle')}</h3>
                        <p className="text-on-surface-variant text-xs mb-3">{t('main.support.cards.reportDesc')}</p>
                        <button
                            onClick={() => {
                                const el = document.getElementById('contact-form')
                                el?.scrollIntoView({ behavior: 'smooth' })
                            }}
                            className="text-primary text-xs font-bold hover:underline"
                        >
                            {t('main.support.cards.submitReport')} &darr;
                        </button>
                    </div>
                </div>

                {/* FAQ Accordion Section */}
                <div className="mb-16">
                    <h2 className="font-headline font-black italic text-2xl text-white mb-6 flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary">quiz</span>
                        <span>{t('main.support.faqTitle')}</span>
                    </h2>

                    <div className="space-y-4">
                        {faqs.map((faq, index) => {
                            const isOpen = openFaq === index
                            return (
                                <div
                                    key={index}
                                    className="glass-panel border border-white/10 rounded-2xl overflow-hidden transition-all"
                                >
                                    <button
                                        onClick={() => toggleFaq(index)}
                                        className="w-full p-5 text-start flex items-center justify-between font-bold text-sm md:text-base text-white hover:text-primary transition-colors cursor-pointer"
                                    >
                                        <span>{faq.question}</span>
                                        <span
                                            className={`material-symbols-outlined text-xl transition-transform duration-200 ${isOpen ? 'rotate-180 text-primary' : 'text-on-surface-variant'
                                                }`}
                                        >
                                            expand_more
                                        </span>
                                    </button>
                                    {isOpen && (
                                        <div className="px-5 pb-5 text-xs md:text-sm text-on-surface-variant leading-relaxed border-t border-white/5 pt-3">
                                            {faq.answer}
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Contact Form */}
                <div
                    id="contact-form"
                    className="glass-panel border border-white/10 rounded-2xl p-6 md:p-10 backdrop-blur-xl shadow-2xl"
                >
                    <div className="mb-8">
                        <h2 className="font-headline font-black italic text-2xl text-white mb-1">
                            {t('main.support.form.titlePrefix')}{' '}
                            <span className="text-primary">{t('main.support.form.titleHighlight')}</span>
                        </h2>
                        <p className="text-on-surface-variant text-xs md:text-sm">
                            {t('main.support.form.subtitle')}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label
                                    htmlFor="support-name"
                                    className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-2"
                                >
                                    {t('main.support.form.nameLabel')} *
                                </label>
                                <input
                                    id="support-name"
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder={t('main.support.form.namePlaceholder')}
                                    className="w-full bg-surface-dim/80 border border-white/10 rounded-xl px-4 py-3 text-xs font-semibold text-white placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary/50 transition-colors"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="email"
                                    className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-2"
                                >
                                    {t('main.support.form.emailLabel')} *
                                </label>
                                <input
                                    id="email"
                                    dir="ltr"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    placeholder={t('main.support.form.emailPlaceholder')}
                                    className="w-full bg-surface-dim/80 border border-white/10 rounded-xl px-4 py-3 text-xs font-semibold text-white placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary/50 transition-colors"
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="support-subject"
                                className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-2"
                            >
                                {t('main.support.form.subjectLabel')}
                            </label>
                            <select
                                id="support-subject"
                                value={formData.subject}
                                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                className="w-full bg-surface-dim/80 border border-white/10 rounded-xl px-4 py-3 text-xs font-semibold text-white focus:outline-none focus:border-primary/50 transition-colors cursor-pointer"
                            >
                                <option value="general" className="bg-slate-900">{t('main.support.form.subjects.general')}</option>
                                <option value="account" className="bg-slate-900">{t('main.support.form.subjects.account')}</option>
                                <option value="correction" className="bg-slate-900">{t('main.support.form.subjects.correction')}</option>
                                <option value="bug" className="bg-slate-900">{t('main.support.form.subjects.bug')}</option>
                            </select>
                        </div>

                        <div>
                            <label
                                htmlFor="support-message"
                                className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-2"
                            >
                                {t('main.support.form.messageLabel')} *
                            </label>
                            <textarea
                                id="support-message"
                                rows={4}
                                value={formData.message}
                                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                placeholder={t('main.support.form.messagePlaceholder')}
                                className="w-full bg-surface-dim/80 border border-white/10 rounded-xl px-4 py-3 text-xs font-semibold text-white placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary/50 transition-colors resize-none"
                            />
                        </div>

                        <div className="flex justify-end pt-2">
                            <button
                                type="submit"
                                className="red-action px-8 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg hover:scale-105 transition-transform"
                            >
                                <span>{t('main.support.form.sendButton')}</span>
                                <span className="material-symbols-outlined text-sm rtl:rotate-180">send</span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    )
}
