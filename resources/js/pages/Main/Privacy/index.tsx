import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import PageMeta from '@/components/common/PageMeta'

export default function PrivacyPolicy() {
    const { t } = useTranslation()
    const navigate = useNavigate()

    const sections = [
        {
            id: 'collection',
            icon: 'database',
            title: t('main.privacy.sections.collection.title'),
            content: t('main.privacy.sections.collection.content'),
        },
        {
            id: 'usage',
            icon: 'insights',
            title: t('main.privacy.sections.usage.title'),
            content: t('main.privacy.sections.usage.content'),
        },
        {
            id: 'cookies',
            icon: 'cookie',
            title: t('main.privacy.sections.cookies.title'),
            content: t('main.privacy.sections.cookies.content'),
        },
        {
            id: 'third-party',
            icon: 'hub',
            title: t('main.privacy.sections.thirdParty.title'),
            content: t('main.privacy.sections.thirdParty.content'),
        },
        {
            id: 'security',
            icon: 'security',
            title: t('main.privacy.sections.security.title'),
            content: t('main.privacy.sections.security.content'),
        },
        {
            id: 'rights',
            icon: 'user_attributes',
            title: t('main.privacy.sections.rights.title'),
            content: t('main.privacy.sections.rights.content'),
        },
    ]

    return (
        <>
            <PageMeta
                title={t('main.privacy.metaTitle')}
                description={t('main.privacy.metaDescription')}
            />
            <div className="min-h-screen pt-28 pb-16 px-4 md:px-8 max-w-4xl mx-auto text-white">
                {/* Header Banner */}
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <div className="inline-flex items-center gap-2 glass-panel px-4 py-1.5 rounded-full text-primary text-xs font-bold uppercase tracking-widest mb-4">
                        <span className="material-symbols-outlined text-sm">shield</span>
                        <span>{t('main.privacy.badge')}</span>
                    </div>
                    <h1 className="font-headline font-black italic tracking-tight text-3xl md:text-5xl text-white mb-4">
                        {t('main.privacy.titlePrefix')}{' '}
                        <span className="text-primary">{t('main.privacy.titleHighlight')}</span>
                    </h1>
                    <p className="text-on-surface-variant text-sm md:text-base leading-relaxed">
                        {t('main.privacy.subtitle')}
                    </p>
                </div>

                {/* Main Content Sections */}
                <div className="space-y-6 mb-12">
                    {sections.map((section) => (
                        <div
                            key={section.id}
                            className="glass-panel border border-white/10 rounded-2xl p-6 md:p-8 backdrop-blur-xl shadow-xl transition-all hover:border-primary/30"
                        >
                            <div className="flex items-center gap-3 mb-3">
                                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                                    <span className="material-symbols-outlined text-xl">{section.icon}</span>
                                </div>
                                <h2 className="font-headline font-bold text-lg md:text-xl text-white">
                                    {section.title}
                                </h2>
                            </div>
                            <p className="text-on-surface-variant text-xs md:text-sm leading-relaxed ps-11">
                                {section.content}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Quick Navigation Footer */}
                <div className="glass-panel border border-white/10 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-xs text-on-surface-variant">
                        <span className="material-symbols-outlined text-primary text-base">verified_user</span>
                        <span>{t('main.privacy.footerGuarantee')}</span>
                    </div>
                    <div className="flex gap-3 w-full sm:w-auto">
                        <button
                            onClick={() => navigate('/terms')}
                            className="flex-1 sm:flex-none glass-panel px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-on-surface-variant hover:text-white transition-colors"
                        >
                            {t('main.privacy.termsOfService')}
                        </button>
                        <button
                            onClick={() => navigate('/')}
                            className="flex-1 sm:flex-none red-action px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1"
                        >
                            <span>{t('main.privacy.backToHome')}</span>
                            <span className="material-symbols-outlined text-sm rtl:rotate-180">arrow_forward</span>
                        </button>
                    </div>
                </div>
            </div>
        </>
    )
}
