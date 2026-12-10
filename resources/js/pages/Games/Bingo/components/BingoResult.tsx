import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Trophy, Sparkles, XCircle, ArrowRight, Loader2, Award } from "lucide-react";

interface BingoResultProps {
    isWinner: boolean;
    setShowResultModal: (value: boolean) => void;
    isResultsLoading: boolean;
}

export default function BingoResult({
    isWinner,
    setShowResultModal,
    isResultsLoading,
}: BingoResultProps) {
    const { t } = useTranslation();
    return (
        <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            className={`relative w-full mx-auto my-3 sm:my-4 rounded-2xl p-3 sm:p-4 backdrop-blur-xl border overflow-hidden shadow-xl transition-all duration-300 ${isWinner
                ? "bg-gradient-to-r from-amber-500/10 via-surface-container/90 to-primary/10 border-amber-500/40 shadow-[0_0_30px_rgba(245,158,11,0.15)]"
                : "bg-surface-container/90 border-outline-variant/60 shadow-[0_0_25px_rgba(0,0,0,0.4)]"
                }`}
        >
            {/* Top Accent Gradient Bar */}
            <div
                className={`absolute top-0 start-0 end-0 h-[2px] ${isWinner
                    ? "bg-gradient-to-r from-transparent via-amber-400 to-transparent animate-pulse"
                    : "bg-gradient-to-r from-transparent via-secondary/70 to-transparent"
                    }`}
            />

            {/* Subtle Ambient Shimmer Glow */}
            <div
                className={`absolute -top-12 -start-12 w-36 h-36 rounded-full blur-3xl pointer-events-none ${isWinner ? "bg-amber-400/20" : "bg-secondary/15"
                    }`}
            />

            <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
                {/* Left: Icon & Result Status */}
                <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto text-start">
                    {/* Glowing Animated Badge */}
                    <div className="relative shrink-0">
                        {isWinner ? (
                            <>
                                <motion.div
                                    className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-amber-400 to-primary opacity-60 blur-md"
                                    animate={{
                                        opacity: [0.4, 0.8, 0.4],
                                        scale: [0.95, 1.05, 0.95],
                                    }}
                                    transition={{
                                        duration: 2,
                                        repeat: Infinity,
                                        ease: "easeInOut",
                                    }}
                                />
                                <motion.div
                                    initial={{ scale: 0, rotate: -20 }}
                                    animate={{ scale: 1, rotate: 0 }}
                                    transition={{ type: "spring", stiffness: 400, damping: 15 }}
                                    className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-amber-300 via-amber-500 to-primary flex items-center justify-center shadow-lg border border-amber-200/50"
                                >
                                    <motion.div
                                        animate={{ rotate: [-4, 4, -4] }}
                                        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                                    >
                                        <Trophy className="w-6 h-6 sm:w-7 sm:h-7 text-slate-950 stroke-[2.2]" />
                                    </motion.div>
                                    <Sparkles className="w-3.5 h-3.5 text-yellow-100 absolute -top-1 -end-1 animate-ping" />
                                </motion.div>
                            </>
                        ) : (
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", stiffness: 380, damping: 18 }}
                                className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-surface-container-highest/80 border border-secondary/40 flex items-center justify-center text-secondary shadow-md"
                            >
                                <XCircle className="w-6 h-6 sm:w-7 sm:h-7" />
                            </motion.div>
                        )}
                    </div>

                    {/* Headline & Description */}
                    <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            <h2
                                className={`text-xl sm:text-2xl font-black tracking-wide ${isWinner
                                    ? "bg-gradient-to-r from-yellow-300 via-amber-400 to-orange-400 bg-clip-text text-transparent drop-shadow-sm"
                                    : "text-on-surface"
                                    }`}
                            >
                                {isWinner ? t("games.bingo.victoryTitle") : t("games.gameOver")}
                            </h2>

                            {isWinner && (
                                <motion.span
                                    initial={{ opacity: 0, scale: 0.6 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: 0.2 }}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-400/20 text-amber-300 border border-amber-400/40 uppercase tracking-wider"
                                >
                                    <Award className="w-3 h-3" />
                                    {t("games.bingo.clearBadge")}
                                </motion.span>
                            )}
                        </div>

                        <p className="text-xs sm:text-sm text-on-surface-variant truncate font-medium mt-0.5">
                            {isWinner
                                ? t("games.bingo.victoryDesc")
                                : t("games.bingo.defeatDesc")}
                        </p>
                    </div>
                </div>

                {/* Right: Creative Action Button */}
                <div className="w-full sm:w-auto flex justify-end shrink-0">
                    <motion.button
                        type="button"
                        onClick={() => setShowResultModal(true)}
                        disabled={isResultsLoading}
                        whileHover={!isResultsLoading ? { scale: 1.03, y: -1 } : {}}
                        whileTap={!isResultsLoading ? { scale: 0.97 } : {}}
                        className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl font-bold text-sm sm:text-base shadow-lg transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${isWinner
                            ? "bg-gradient-to-r from-amber-400 via-amber-500 to-primary text-slate-950 font-black shadow-amber-500/25 hover:shadow-amber-500/40 hover:brightness-105 border border-amber-300/40"
                            : "bg-surface-container-high hover:bg-surface-container-highest text-on-surface border border-outline/30 hover:border-outline shadow-black/20"
                            }`}
                    >
                        {isResultsLoading ? (
                            <>
                                <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                                <span>{t("games.maker.loadingResult")}</span>
                            </>
                        ) : (
                            <>
                                <Trophy className={`w-4 h-4 sm:w-5 sm:h-5 ${isWinner ? "text-slate-950" : "text-amber-400"}`} />
                                <span>{t("games.maker.viewResults")}</span>
                                <ArrowRight className="w-4 h-4 opacity-70 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 rtl:rotate-180 transition-transform" />
                            </>
                        )}
                    </motion.button>
                </div>
            </div>
        </motion.div>
    );
}
