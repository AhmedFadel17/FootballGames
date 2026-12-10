import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import PageMeta from '@/components/common/PageMeta'

interface GameGuide {
    id: string
    title: string
    icon: string
    badge?: string
    route: string
    tagline: string
    rules: { title: string; desc: string; icon: string }[]
    winningCondition: string
    proTip: string
}

export default function HowToPlay() {
    const { t } = useTranslation()
    const navigate = useNavigate()

    const gameGuides: GameGuide[] = [
        {
            id: 'top-list',
            title: t('main.howToPlay.guides.topList.title'),
            icon: 'format_list_numbered',
            badge: t('main.howToPlay.guides.topList.badge'),
            route: '/games/top-list',
            tagline: t('main.howToPlay.guides.topList.tagline'),
            rules: [
                {
                    title: t('main.howToPlay.guides.topList.rules.0.title'),
                    desc: t('main.howToPlay.guides.topList.rules.0.desc'),
                    icon: 'quiz',
                },
                {
                    title: t('main.howToPlay.guides.topList.rules.1.title'),
                    desc: t('main.howToPlay.guides.topList.rules.1.desc'),
                    icon: 'drag_indicator',
                },
                {
                    title: t('main.howToPlay.guides.topList.rules.2.title'),
                    desc: t('main.howToPlay.guides.topList.rules.2.desc'),
                    icon: 'timer',
                },
            ],
            winningCondition: t('main.howToPlay.guides.topList.winningCondition'),
            proTip: t('main.howToPlay.guides.topList.proTip'),
        },
        {
            id: 'guess-the-player',
            title: t('main.howToPlay.guides.guessPlayer.title'),
            icon: 'person_search',
            route: '/games/guess-the-player',
            tagline: t('main.howToPlay.guides.guessPlayer.tagline'),
            rules: [
                {
                    title: t('main.howToPlay.guides.guessPlayer.rules.0.title'),
                    desc: t('main.howToPlay.guides.guessPlayer.rules.0.desc'),
                    icon: 'search',
                },
                {
                    title: t('main.howToPlay.guides.guessPlayer.rules.1.title'),
                    desc: t('main.howToPlay.guides.guessPlayer.rules.1.desc'),
                    icon: 'edit',
                },
                {
                    title: t('main.howToPlay.guides.guessPlayer.rules.2.title'),
                    desc: t('main.howToPlay.guides.guessPlayer.rules.2.desc'),
                    icon: 'lightbulb',
                },
            ],
            winningCondition: t('main.howToPlay.guides.guessPlayer.winningCondition'),
            proTip: t('main.howToPlay.guides.guessPlayer.proTip'),
        },
        {
            id: 'football-grid',
            title: t('main.howToPlay.guides.footballGrid.title'),
            icon: 'grid_view',
            route: '/games/football-grid',
            tagline: t('main.howToPlay.guides.footballGrid.tagline'),
            rules: [
                {
                    title: t('main.howToPlay.guides.footballGrid.rules.0.title'),
                    desc: t('main.howToPlay.guides.footballGrid.rules.0.desc'),
                    icon: 'grid_3x3',
                },
                {
                    title: t('main.howToPlay.guides.footballGrid.rules.1.title'),
                    desc: t('main.howToPlay.guides.footballGrid.rules.1.desc'),
                    icon: 'check_circle',
                },
                {
                    title: t('main.howToPlay.guides.footballGrid.rules.2.title'),
                    desc: t('main.howToPlay.guides.footballGrid.rules.2.desc'),
                    icon: 'warning',
                },
            ],
            winningCondition: t('main.howToPlay.guides.footballGrid.winningCondition'),
            proTip: t('main.howToPlay.guides.footballGrid.proTip'),
        },
        {
            id: 'bingo-football',
            title: t('main.howToPlay.guides.bingoFootball.title'),
            icon: 'casino',
            route: '/games/bingo-football',
            tagline: t('main.howToPlay.guides.bingoFootball.tagline'),
            rules: [
                {
                    title: t('main.howToPlay.guides.bingoFootball.rules.0.title'),
                    desc: t('main.howToPlay.guides.bingoFootball.rules.0.desc'),
                    icon: 'style',
                },
                {
                    title: t('main.howToPlay.guides.bingoFootball.rules.1.title'),
                    desc: t('main.howToPlay.guides.bingoFootball.rules.1.desc'),
                    icon: 'fact_check',
                },
                {
                    title: t('main.howToPlay.guides.bingoFootball.rules.2.title'),
                    desc: t('main.howToPlay.guides.bingoFootball.rules.2.desc'),
                    icon: 'stars',
                },
            ],
            winningCondition: t('main.howToPlay.guides.bingoFootball.winningCondition'),
            proTip: t('main.howToPlay.guides.bingoFootball.proTip'),
        },
    ]

    const [activeTab, setActiveTab] = useState<string>(gameGuides[0].id)

    const activeGame = gameGuides.find((g) => g.id === activeTab) || gameGuides[0]

    const faqs = [
        {
            question: t('main.howToPlay.faqs.0.question'),
            answer: t('main.howToPlay.faqs.0.answer'),
        },
        {
            question: t('main.howToPlay.faqs.1.question'),
            answer: t('main.howToPlay.faqs.1.answer'),
        },
        {
            question: t('main.howToPlay.faqs.2.question'),
            answer: t('main.howToPlay.faqs.2.answer'),
        },
        {
            question: t('main.howToPlay.faqs.3.question'),
            answer: t('main.howToPlay.faqs.3.answer'),
        },
    ]

    return (
        <>
            <PageMeta
                title={t('main.howToPlay.metaTitle')}
                description={t('main.howToPlay.metaDescription')}
            />
            <div className="min-h-screen pt-28 pb-16 px-4 md:px-8 max-w-7xl mx-auto text-white">
                {/* Header Banner */}
                <div className="text-center max-w-3xl mx-auto mb-12">
                    <div className="inline-flex items-center gap-2 glass-panel px-4 py-1.5 rounded-full text-primary text-xs font-bold uppercase tracking-widest mb-4">
                        <span className="material-symbols-outlined text-sm">help</span>
                        <span>{t('main.howToPlay.badge')}</span>
                    </div>
                    <h1 className="font-headline font-black italic tracking-tight text-3xl md:text-5xl text-white mb-4">
                        {t('main.howToPlay.titlePrefix')}{' '}
                        <span className="text-primary">{t('main.howToPlay.titleHighlight')}</span>
                    </h1>
                    <p className="text-on-surface-variant text-sm md:text-base leading-relaxed">
                        {t('main.howToPlay.subtitle')}
                    </p>
                </div>

                {/* Game Selector Tabs */}
                <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
                    {gameGuides.map((game) => {
                        const isActive = game.id === activeTab
                        return (
                            <button
                                key={game.id}
                                onClick={() => setActiveTab(game.id)}
                                className={`flex items-center gap-2.5 px-5 py-3 rounded-xl font-bold text-xs md:text-sm uppercase tracking-wider transition-all duration-200 cursor-pointer ${isActive
                                        ? 'bg-primary text-slate-950 shadow-[0_0_20px_rgba(77,142,255,0.4)] scale-105'
                                        : 'glass-panel text-on-surface-variant hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                <span className="material-symbols-outlined text-lg">{game.icon}</span>
                                <span>{game.title}</span>
                                {game.badge && (
                                    <span
                                        className={`px-1.5 py-0.5 rounded text-[9px] font-black ${isActive ? 'bg-slate-950 text-primary' : 'bg-primary/20 text-primary'
                                            }`}
                                    >
                                        {game.badge}
                                    </span>
                                )}
                            </button>
                        )
                    })}
                </div>

                {/* Selected Game Details Panel */}
                <div className="glass-panel border border-white/10 rounded-2xl p-6 md:p-10 backdrop-blur-xl shadow-2xl relative overflow-hidden">
                    {/* Glow accent */}
                    <div className="absolute -top-24 -end-24 w-60 h-60 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

                    {/* Top Info Header */}
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-white/10 mb-8">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <span className="material-symbols-outlined text-primary text-3xl">
                                    {activeGame.icon}
                                </span>
                                <h2 className="font-headline font-black italic text-2xl md:text-3xl text-white">
                                    {activeGame.title}
                                </h2>
                            </div>
                            <p className="text-on-surface-variant text-sm md:text-base">
                                {activeGame.tagline}
                            </p>
                        </div>

                        <button
                            onClick={() => navigate(activeGame.route)}
                            className="red-action px-6 py-3 rounded-xl text-xs md:text-sm font-bold uppercase tracking-wider flex items-center gap-2 shrink-0 shadow-lg hover:scale-105 transition-transform"
                        >
                            <span>{t('main.howToPlay.playNow')}</span>
                            <span className="material-symbols-outlined text-sm">sports_esports</span>
                        </button>
                    </div>

                    {/* Step-by-Step Rules Grid */}
                    <div className="mb-10">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-primary mb-6 flex items-center gap-2">
                            <span className="material-symbols-outlined text-base">alt_route</span>
                            <span>{t('main.howToPlay.stepByStepRules')}</span>
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {activeGame.rules.map((rule, idx) => (
                                <div
                                    key={idx}
                                    className="glass-panel p-6 rounded-xl border border-white/5 relative flex flex-col justify-between hover:border-primary/30 transition-colors group"
                                >
                                    <div>
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                                                0{idx + 1}
                                            </div>
                                            <span className="material-symbols-outlined text-on-surface-variant/40 group-hover:text-primary transition-colors text-2xl">
                                                {rule.icon}
                                            </span>
                                        </div>
                                        <h4 className="font-bold text-base text-white mb-2">{rule.title}</h4>
                                        <p className="text-on-surface-variant text-xs leading-relaxed">
                                            {rule.desc}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Victory Condition & Pro Tip */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Winning Condition */}
                        <div className="glass-panel p-6 rounded-xl border border-emerald-500/20 bg-emerald-500/5 flex items-start gap-4">
                            <div className="p-2.5 rounded-lg bg-emerald-500/20 text-emerald-400 shrink-0">
                                <span className="material-symbols-outlined text-2xl">emoji_events</span>
                            </div>
                            <div>
                                <h4 className="font-bold text-sm uppercase tracking-wider text-emerald-400 mb-1">
                                    {t('main.howToPlay.howToWin')}
                                </h4>
                                <p className="text-on-surface-variant text-xs md:text-sm leading-relaxed">
                                    {activeGame.winningCondition}
                                </p>
                            </div>
                        </div>

                        {/* Pro Tip */}
                        <div className="glass-panel p-6 rounded-xl border border-amber-500/20 bg-amber-500/5 flex items-start gap-4">
                            <div className="p-2.5 rounded-lg bg-amber-500/20 text-amber-400 shrink-0">
                                <span className="material-symbols-outlined text-2xl">tips_and_updates</span>
                            </div>
                            <div>
                                <h4 className="font-bold text-sm uppercase tracking-wider text-amber-400 mb-1">
                                    {t('main.howToPlay.proStrategy')}
                                </h4>
                                <p className="text-on-surface-variant text-xs md:text-sm leading-relaxed">
                                    {activeGame.proTip}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* FAQ Section */}
                <div className="mt-16">
                    <h3 className="font-headline font-black italic text-xl md:text-2xl text-center text-white mb-8">
                        {t('main.howToPlay.faqTitlePrefix')}{' '}
                        <span className="text-primary">{t('main.howToPlay.faqTitleHighlight')}</span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-5xl mx-auto">
                        {faqs.map((faq, idx) => (
                            <div key={idx} className="glass-panel p-5 rounded-xl border border-white/5">
                                <h4 className="font-bold text-sm text-white mb-1">{faq.question}</h4>
                                <p className="text-on-surface-variant text-xs leading-relaxed">
                                    {faq.answer}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    )
}
