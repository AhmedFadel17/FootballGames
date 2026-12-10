import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import PageMeta from '@/components/common/PageMeta'

interface Question {
    id: number
    category: string
    question: string
    options: string[]
    correctAnswer: number
    explanation: string
}

export default function DailyChallenge() {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const [currentIndex, setCurrentIndex] = useState(0)
    const [selectedOption, setSelectedOption] = useState<number | null>(null)
    const [isAnswered, setIsAnswered] = useState(false)
    const [score, setScore] = useState(0)
    const [streak, setStreak] = useState(5) // Example current streak
    const [isCompleted, setIsCompleted] = useState(false)

    const dailyQuestions: Question[] = [
        {
            id: 1,
            category: t('main.dailyChallenge.questions.q1.category'),
            question: t('main.dailyChallenge.questions.q1.question'),
            options: [
                t('main.dailyChallenge.questions.q1.options.0'),
                t('main.dailyChallenge.questions.q1.options.1'),
                t('main.dailyChallenge.questions.q1.options.2'),
                t('main.dailyChallenge.questions.q1.options.3'),
            ],
            correctAnswer: 0,
            explanation: t('main.dailyChallenge.questions.q1.explanation'),
        },
        {
            id: 2,
            category: t('main.dailyChallenge.questions.q2.category'),
            question: t('main.dailyChallenge.questions.q2.question'),
            options: [
                t('main.dailyChallenge.questions.q2.options.0'),
                t('main.dailyChallenge.questions.q2.options.1'),
                t('main.dailyChallenge.questions.q2.options.2'),
                t('main.dailyChallenge.questions.q2.options.3'),
            ],
            correctAnswer: 2,
            explanation: t('main.dailyChallenge.questions.q2.explanation'),
        },
        {
            id: 3,
            category: t('main.dailyChallenge.questions.q3.category'),
            question: t('main.dailyChallenge.questions.q3.question'),
            options: [
                t('main.dailyChallenge.questions.q3.options.0'),
                t('main.dailyChallenge.questions.q3.options.1'),
                t('main.dailyChallenge.questions.q3.options.2'),
                t('main.dailyChallenge.questions.q3.options.3'),
            ],
            correctAnswer: 1,
            explanation: t('main.dailyChallenge.questions.q3.explanation'),
        },
    ]

    const currentQ = dailyQuestions[currentIndex]

    const handleSelectOption = (index: number) => {
        if (isAnswered) return
        setSelectedOption(index)
        setIsAnswered(true)

        if (index === currentQ.correctAnswer) {
            setScore((prev) => prev + 100)
        }
    }

    const handleNext = () => {
        if (currentIndex + 1 < dailyQuestions.length) {
            setCurrentIndex((prev) => prev + 1)
            setSelectedOption(null)
            setIsAnswered(false)
        } else {
            setIsCompleted(true)
            setStreak((prev) => prev + 1)
        }
    }

    return (
        <>
            <PageMeta
                title={t('main.dailyChallenge.metaTitle')}
                description={t('main.dailyChallenge.metaDescription')}
            />
            <div className="min-h-screen pt-28 pb-16 px-4 md:px-8 max-w-4xl mx-auto text-white">
                {/* Top Banner Stats */}
                <div className="flex items-center justify-between mb-8 glass-panel p-4 rounded-2xl border border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                            <span className="material-symbols-outlined text-2xl">auto_awesome</span>
                        </div>
                        <div>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant block">
                                {t('main.dailyChallenge.badge')}
                            </span>
                            <h1 className="font-headline font-black italic text-lg md:text-xl text-white">
                                {t('main.dailyChallenge.title')}
                            </h1>
                        </div>
                    </div>

                    {/* Streak & Score Widget */}
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 bg-amber-400/10 border border-amber-400/30 px-3 py-1.5 rounded-xl">
                            <span className="material-symbols-outlined text-amber-400 text-lg">local_fire_department</span>
                            <span className="text-xs font-black text-amber-400">
                                {t('main.dailyChallenge.dayStreak', { count: streak })}
                            </span>
                        </div>
                        <div className="hidden sm:flex items-center gap-1.5 bg-primary/10 border border-primary/30 px-3 py-1.5 rounded-xl">
                            <span className="material-symbols-outlined text-primary text-lg">bolt</span>
                            <span className="text-xs font-black text-primary">
                                {t('main.dailyChallenge.pts', { count: score })}
                            </span>
                        </div>
                    </div>
                </div>

                {!isCompleted ? (
                    /* Quiz Active State */
                    <div className="glass-panel border border-white/10 rounded-2xl p-6 md:p-10 backdrop-blur-xl shadow-2xl relative">
                        {/* Progress Bar */}
                        <div className="mb-8">
                            <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-2">
                                <span>
                                    {t('main.dailyChallenge.questionProgress', {
                                        current: currentIndex + 1,
                                        total: dailyQuestions.length,
                                    })}
                                </span>
                                <span className="text-primary">{currentQ.category}</span>
                            </div>
                            <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                                <div
                                    className="bg-primary h-full transition-all duration-300"
                                    style={{ width: `${((currentIndex + 1) / dailyQuestions.length) * 100}%` }}
                                />
                            </div>
                        </div>

                        {/* Question Title */}
                        <h2 className="font-headline font-black text-xl md:text-2xl text-white mb-8 leading-snug">
                            {currentQ.question}
                        </h2>

                        {/* Option Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                            {currentQ.options.map((option, idx) => {
                                let btnStyle = 'glass-panel text-on-surface-variant hover:text-white hover:bg-white/10 border-white/10'

                                if (isAnswered) {
                                    if (idx === currentQ.correctAnswer) {
                                        btnStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-400 font-bold'
                                    } else if (idx === selectedOption) {
                                        btnStyle = 'bg-red-500/20 border-red-500 text-red-400 font-bold'
                                    } else {
                                        btnStyle = 'opacity-40 glass-panel border-white/5'
                                    }
                                }

                                return (
                                    <button
                                        key={idx}
                                        disabled={isAnswered}
                                        onClick={() => handleSelectOption(idx)}
                                        className={`p-4 rounded-xl border text-start text-sm font-semibold transition-all duration-200 flex items-center justify-between cursor-pointer ${btnStyle}`}
                                    >
                                        <span>{option}</span>
                                        {isAnswered && idx === currentQ.correctAnswer && (
                                            <span className="material-symbols-outlined text-emerald-400">check_circle</span>
                                        )}
                                        {isAnswered && idx === selectedOption && idx !== currentQ.correctAnswer && (
                                            <span className="material-symbols-outlined text-red-400">cancel</span>
                                        )}
                                    </button>
                                )
                            })}
                        </div>

                        {/* Explanation Banner */}
                        {isAnswered && (
                            <div className="p-4 rounded-xl bg-white/5 border border-white/10 mb-8 flex items-start gap-3 animate-in fade-in duration-200">
                                <span className="material-symbols-outlined text-primary text-xl shrink-0 mt-0.5">
                                    info
                                </span>
                                <p className="text-xs text-on-surface-variant leading-relaxed">
                                    {currentQ.explanation}
                                </p>
                            </div>
                        )}

                        {/* Action Button */}
                        {isAnswered && (
                            <div className="flex justify-end">
                                <button
                                    onClick={handleNext}
                                    className="red-action px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg hover:scale-105 transition-transform"
                                >
                                    <span>
                                        {currentIndex + 1 === dailyQuestions.length
                                            ? t('main.dailyChallenge.seeResults')
                                            : t('main.dailyChallenge.nextQuestion')}
                                    </span>
                                    <span className="material-symbols-outlined text-sm rtl:rotate-180">arrow_forward</span>
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    /* Quiz Completion Screen */
                    <div className="glass-panel border border-white/10 rounded-2xl p-8 md:p-12 text-center backdrop-blur-xl shadow-2xl relative">
                        <div className="w-20 h-20 rounded-full bg-primary/20 text-primary flex items-center justify-center mx-auto mb-6 border-2 border-primary shadow-[0_0_30px_rgba(77,142,255,0.4)]">
                            <span className="material-symbols-outlined text-4xl">emoji_events</span>
                        </div>

                        <h2 className="font-headline font-black italic text-3xl md:text-4xl text-white mb-2">
                            {t('main.dailyChallenge.completeTitlePrefix')}{' '}
                            <span className="text-primary">{t('main.dailyChallenge.completeTitleHighlight')}</span>
                        </h2>
                        <p className="text-on-surface-variant text-sm mb-8">
                            {t('main.dailyChallenge.completeSubtitle')}
                        </p>

                        {/* Score Cards */}
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8 max-w-lg mx-auto">
                            <div className="glass-panel p-4 rounded-xl border border-white/10">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block mb-1">
                                    {t('main.dailyChallenge.finalScore')}
                                </span>
                                <span className="font-headline font-black italic text-2xl text-primary">
                                    {t('main.dailyChallenge.pts', { count: score })}
                                </span>
                            </div>

                            <div className="glass-panel p-4 rounded-xl border border-white/10">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block mb-1">
                                    {t('main.dailyChallenge.currentStreak')}
                                </span>
                                <span className="font-headline font-black italic text-2xl text-amber-400">
                                    {t('main.dailyChallenge.daysCount', { count: streak })}
                                </span>
                            </div>

                            <div className="col-span-2 md:col-span-1 glass-panel p-4 rounded-xl border border-white/10">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block mb-1">
                                    {t('main.dailyChallenge.globalBonus')}
                                </span>
                                <span dir="ltr" className="font-headline font-black italic text-2xl text-emerald-400">
                                    {t('main.dailyChallenge.bonusXp')}
                                </span>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <button
                                onClick={() => navigate('/leaderboard')}
                                className="w-full sm:w-auto glass-panel px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-primary border border-primary/30 hover:bg-primary/10 transition-all"
                            >
                                {t('main.dailyChallenge.checkLeaderboard')}
                            </button>
                            <button
                                onClick={() => navigate('/games')}
                                className="w-full sm:w-auto red-action px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
                            >
                                <span>{t('main.dailyChallenge.playMoreGames')}</span>
                                <span className="material-symbols-outlined text-sm">sports_esports</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </>
    )
}
