import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Trophy,
    Coins,
    Zap,
    Star,
    Clock,
    RotateCcw,
    LayoutGrid,
    X,
    CheckCircle2,
    XCircle,
    Sparkles,
    Medal,
    TrendingUp,
    AlertCircle,
} from "lucide-react";
import { GameResultStatus, Player, PlayerPosition } from "@/types";

export interface BingoResultData {
    id?: number;
    game_entry_id?: number;
    status: "won" | "lost" | GameResultStatus | string;
    score: number;
    is_winner?: boolean;
    rank?: number | null;
    duration_seconds?: number | null;
    earned_xp?: number | null;
    earned_coins?: number | null;
    earned_points?: number | null;
    [key: string]: any;
}

interface BingoResultModalProps {
    isOpen: boolean;
    isLoading?: boolean;
    error?: any;
    results?: BingoResultData | null;
    gameTitle?: string;
    player?: Player | null;
    onPlayAgain: () => void;
    onExploreGames?: () => void;
    onClose?: () => void;
}

const formatDuration = (seconds?: number | null): string => {
    if (seconds == null || seconds <= 0) return "--:--";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
};

export default function GameResultModal({
    isOpen,
    isLoading,
    error,
    results,
    gameTitle = "Football Game",
    player,
    onPlayAgain,
    onExploreGames,
    onClose,
}: BingoResultModalProps) {
    const isWon =
        results?.is_winner === true ||
        results?.status === "won" ||
        results?.status === GameResultStatus.WON;

    const coinsEarned = results?.earned_coins ?? 0;
    const pointsEarned = results?.earned_points ?? results?.score ?? 0;
    const xpEarned = results?.earned_xp ?? 0;
    const finalScore = results?.score ?? 0;
    const matchTime = formatDuration(results?.duration_seconds);
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/80 backdrop-blur-md"
                    />

                    {/* Modal Card */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        transition={{ type: "spring", stiffness: 350, damping: 26 }}
                        className={`relative z-10 w-full max-w-lg mx-auto rounded-3xl border bg-surface/95 backdrop-blur-2xl p-5 sm:p-7 shadow-2xl overflow-hidden ${isWon
                            ? "border-amber-500/40 shadow-[0_0_50px_rgba(245,158,11,0.2)]"
                            : "border-outline-variant/60 shadow-[0_0_40px_rgba(0,0,0,0.6)]"
                            }`}
                    >
                        {/* Top Accent Line */}
                        <div
                            className={`absolute top-0 left-0 right-0 h-1 ${isWon
                                ? "bg-gradient-to-r from-yellow-300 via-amber-400 to-primary animate-pulse"
                                : "bg-gradient-to-r from-transparent via-secondary/80 to-transparent"
                                }`}
                        />

                        {/* Ambient Glows */}
                        <div
                            className={`absolute -top-16 left-1/2 -translate-x-1/2 w-72 h-36 rounded-full blur-[70px] pointer-events-none ${isWon ? "bg-amber-400/25" : "bg-secondary/20"
                                }`}
                        />

                        {/* Close button (if onClose provided) */}
                        {onClose && (
                            <button
                                onClick={onClose}
                                className="absolute top-4 right-4 p-2 rounded-xl text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors z-20 cursor-pointer"
                                aria-label="Close"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        )}

                        {/* Loading State */}
                        {isLoading && (
                            <div className="py-14 text-center space-y-4">
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                                    className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto"
                                />
                                <p className="text-on-surface font-semibold text-lg">
                                    Calculating Match Rewards...
                                </p>
                                <p className="text-on-surface-variant text-sm">
                                    Finalizing scores and earnings
                                </p>
                            </div>
                        )}

                        {/* Error State */}
                        {error && (
                            <div className="py-8 text-center space-y-4">
                                <div className="w-14 h-14 mx-auto rounded-2xl bg-secondary/15 border border-secondary/30 flex items-center justify-center text-secondary">
                                    <AlertCircle className="w-8 h-8" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-on-surface">
                                        Unable to Load Results
                                    </h3>
                                    <p className="text-sm text-on-surface-variant mt-1">
                                        There was an issue fetching your match statistics.
                                    </p>
                                </div>
                                <div className="flex justify-center gap-3 pt-2">
                                    <button
                                        onClick={onPlayAgain}
                                        className="px-5 py-2.5 rounded-xl bg-primary text-slate-950 font-bold hover:brightness-110 transition-all cursor-pointer"
                                    >
                                        Try Again
                                    </button>
                                    {onExploreGames && (
                                        <button
                                            onClick={onExploreGames}
                                            className="px-5 py-2.5 rounded-xl border border-outline text-on-surface hover:bg-surface-container-high transition-all cursor-pointer"
                                        >
                                            Explore Games
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Success Result View */}
                        {!isLoading && !error && results && (
                            <div className="flex flex-col items-center text-center space-y-5">
                                {/* Header Icon with Animation */}
                                <div className="relative pt-2">
                                    {isWon ? (
                                        <>
                                            <motion.div
                                                animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.8, 0.4] }}
                                                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                                className="absolute -inset-2 rounded-3xl bg-gradient-to-r from-amber-400 to-yellow-500 blur-lg"
                                            />
                                            <motion.div
                                                initial={{ scale: 0, rotate: -25 }}
                                                animate={{ scale: 1, rotate: 0 }}
                                                transition={{ type: "spring", stiffness: 350, damping: 15 }}
                                                className="relative w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-300 via-amber-500 to-orange-500 flex items-center justify-center shadow-xl border-2 border-yellow-200/60"
                                            >
                                                <Trophy className="w-10 h-10 text-slate-950 stroke-[2.2]" />
                                                <Sparkles className="w-5 h-5 text-yellow-100 absolute -top-2 -right-2 animate-bounce" />
                                            </motion.div>
                                        </>
                                    ) : (
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{ type: "spring", stiffness: 350, damping: 18 }}
                                            className="w-20 h-20 rounded-3xl bg-surface-container-highest/80 border-2 border-secondary/40 flex items-center justify-center text-secondary shadow-lg"
                                        >
                                            <XCircle className="w-10 h-10" />
                                        </motion.div>
                                    )}
                                </div>

                                {/* Title & Game Name */}
                                <div className="space-y-1">
                                    <motion.h2
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.1 }}
                                        className={`text-2xl sm:text-3xl font-black tracking-wide uppercase ${isWon
                                            ? "bg-gradient-to-r from-yellow-300 via-amber-400 to-orange-400 bg-clip-text text-transparent drop-shadow-sm"
                                            : "text-on-surface"
                                            }`}
                                    >
                                        {isWon ? `${gameTitle} Won!` : "Full Time"}
                                    </motion.h2>
                                    <p className="text-xs sm:text-sm text-on-surface-variant font-medium">
                                        {isWon
                                            ? "Incredible match! Challenge completed successfully."
                                            : "No remaining attempts. Better luck next time!"}
                                    </p>
                                </div>

                                {/* Target Player Reveal Card (if provided) */}
                                {player && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 0.12 }}
                                        className="w-full flex items-center gap-3 p-3 rounded-2xl bg-surface-container-high/80 border border-outline/30 text-left shadow-sm"
                                    >
                                        <div className="relative w-14 h-14 rounded-full bg-surface-container-highest border-2 border-primary/50 overflow-hidden flex items-center justify-center shrink-0 shadow-md">
                                            <img
                                                src={player.img_src || "https://via.placeholder.com/150/171f33/00F2FF?text=Player"}
                                                alt={player.name || "Player"}
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src = "https://via.placeholder.com/150/171f33/00F2FF?text=Player";
                                                }}
                                            />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary block">
                                                Target Player
                                            </span>
                                            <h3 className="text-base font-black text-on-surface truncate">
                                                {player.name || player.fullname || "Mystery Player"}
                                            </h3>
                                            {player.position && (
                                                <span className="text-[11px] text-on-surface-variant font-medium">
                                                    Position: {PlayerPosition[player.position]}
                                                </span>
                                            )}
                                        </div>
                                    </motion.div>
                                )}

                                {/* Rewards Strip: Coins, Points, XP */}
                                <motion.div
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.15 }}
                                    className="w-full grid grid-cols-3 gap-2.5 p-3 rounded-2xl bg-surface-container-low border border-outline-variant/40 backdrop-blur-md"
                                >
                                    {/* Coins */}
                                    <div className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 transition-transform hover:scale-[1.02]">
                                        <div className="flex items-center gap-1 text-amber-400 mb-1">
                                            <Coins className="w-4 h-4" />
                                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                                                Coins
                                            </span>
                                        </div>
                                        <span className="text-xl sm:text-2xl font-black text-amber-400">
                                            +{coinsEarned}
                                        </span>
                                    </div>

                                    {/* Points */}
                                    <div className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-primary/10 border border-primary/25 transition-transform hover:scale-[1.02]">
                                        <div className="flex items-center gap-1 text-primary mb-1">
                                            <Zap className="w-4 h-4" />
                                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-on-primary-container">
                                                Points
                                            </span>
                                        </div>
                                        <span className="text-xl sm:text-2xl font-black text-primary">
                                            +{pointsEarned}
                                        </span>
                                    </div>

                                    {/* XP */}
                                    <div className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/25 transition-transform hover:scale-[1.02]">
                                        <div className="flex items-center gap-1 text-purple-400 mb-1">
                                            <Star className="w-4 h-4" />
                                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-300">
                                                XP
                                            </span>
                                        </div>
                                        <span className="text-xl sm:text-2xl font-black text-purple-300">
                                            +{xpEarned}
                                        </span>
                                    </div>
                                </motion.div>

                                {/* Match Details Grid */}
                                <motion.div
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                    className="w-full grid grid-cols-2 sm:grid-cols-4 gap-2 text-center"
                                >
                                    {/* Score */}
                                    <div className="p-3 rounded-xl bg-surface-container-high/60 border border-outline-variant/30 flex flex-col">
                                        <span className="text-[10px] uppercase font-bold text-on-surface-variant flex justify-center items-center gap-1">
                                            <TrendingUp className="w-3 h-3 text-primary" />
                                            Score
                                        </span>
                                        <span className="text-lg font-black text-on-surface mt-0.5">
                                            {finalScore}
                                        </span>
                                    </div>

                                    {/* Duration */}
                                    <div className="p-3 rounded-xl bg-surface-container-high/60 border border-outline-variant/30 flex flex-col">
                                        <span className="text-[10px] uppercase font-bold text-on-surface-variant flex justify-center items-center gap-1">
                                            <Clock className="w-3 h-3 text-on-surface-variant" />
                                            Time
                                        </span>
                                        <span className="text-lg font-black text-on-surface mt-0.5">
                                            {matchTime}
                                        </span>
                                    </div>

                                    {/* Rank */}
                                    <div className="p-3 rounded-xl bg-surface-container-high/60 border border-outline-variant/30 flex flex-col">
                                        <span className="text-[10px] uppercase font-bold text-on-surface-variant flex justify-center items-center gap-1">
                                            <Medal className="w-3 h-3 text-amber-400" />
                                            Rank
                                        </span>
                                        <span className="text-lg font-black text-on-surface mt-0.5">
                                            {results.rank ? `#${results.rank}` : "-"}
                                        </span>
                                    </div>

                                    {/* Outcome */}
                                    <div className="p-3 rounded-xl bg-surface-container-high/60 border border-outline-variant/30 flex flex-col">
                                        <span className="text-[10px] uppercase font-bold text-on-surface-variant flex justify-center items-center gap-1">
                                            {isWon ? (
                                                <CheckCircle2 className="w-3 h-3 text-green-400" />
                                            ) : (
                                                <XCircle className="w-3 h-3 text-secondary" />
                                            )}
                                            Result
                                        </span>
                                        <span
                                            className={`text-lg font-black uppercase mt-0.5 ${isWon ? "text-green-400" : "text-secondary"
                                                }`}
                                        >
                                            {isWon ? "Win" : "Loss"}
                                        </span>
                                    </div>
                                </motion.div>

                                {/* Action Buttons */}
                                <motion.div
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.25 }}
                                    className="flex flex-col sm:flex-row w-full gap-3 pt-2"
                                >
                                    {onExploreGames && (
                                        <button
                                            type="button"
                                            onClick={onExploreGames}
                                            className="flex-1 py-3 px-4 rounded-xl border border-outline-variant/60 hover:border-outline text-on-surface font-bold text-sm uppercase tracking-wider hover:bg-surface-container-high transition-all flex items-center justify-center gap-2 cursor-pointer"
                                        >
                                            <LayoutGrid className="w-4 h-4" />
                                            <span>Explore Games</span>
                                        </button>
                                    )}

                                    <motion.button
                                        type="button"
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={onPlayAgain}
                                        className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-400 via-primary to-orange-500 text-slate-950 font-black text-sm uppercase tracking-wider hover:brightness-110 shadow-lg shadow-primary/25 transition-all flex items-center justify-center gap-2 cursor-pointer border border-amber-200/40"
                                    >
                                        <RotateCcw className="w-4 h-4 stroke-[2.5]" />
                                        <span>Play Again</span>
                                    </motion.button>
                                </motion.div>
                            </div>
                        )}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}

