import React from "react";
import { useTranslation } from "react-i18next";
import { Game } from "@/types";
import {
  Play,
  Zap,
  Flame,
  ChevronRight,
  Users,
  Grid,
  ListOrdered,
  UserCheck,
  GitBranch,
  LayoutGrid,
  Share2,
} from "lucide-react";

export interface GameCardProps {
  game: Game;
  onPlay?: (game: Game) => void;
  onHostRoom?: (game: Game) => void;
  onSecondary?: (game: Game) => void;
}

export function GameCard({ game, onPlay, onHostRoom, onSecondary }: GameCardProps) {
  const { t } = useTranslation();
  const staminaCost = game.stamina_cost ?? 1;

  // Determine game category, icon, difficulty, rewards, and online players based on slug/name
  const slug = (game.slug || "").toLowerCase();

  let categoryTag = "ARENA MODE";
  let difficulty = "Medium";
  let diffBadgeClass = "bg-amber-500/10 text-amber-500 border-amber-500/25";
  let onlineCount = "1.2k Online";
  let xpReward = game.base_xp ? `+${game.base_xp} XP` : "+200 XP";
  let primaryLabel = t("gamesHub.playNow", "Play Now");
  let secondaryLabel = t("gamesHub.hostRoom", "Host Room");
  let GameIcon = LayoutGrid;
  let accentColorClass = "text-emerald-500";
  let accentBgClass = "bg-emerald-500/15 border-emerald-500/40";

  if (slug.includes("bingo")) {
    categoryTag = "MATCH DAY LIVE";
    difficulty = "Medium";
    diffBadgeClass = "bg-amber-500/10 text-amber-500 border-amber-500/25";
    onlineCount = "2.4k Online";
    xpReward = "+200 XP";
    primaryLabel = "Play Match Bingo";
    secondaryLabel = "Host Room";
    GameIcon = Grid;
    accentColorClass = "text-emerald-400";
    accentBgClass = "bg-emerald-500/20 border-emerald-500/40";
  } else if (slug.includes("top")) {
    categoryTag = "TRIVIA & RANKING";
    difficulty = "Hard";
    diffBadgeClass = "bg-orange-500/10 text-orange-500 border-orange-500/25";
    onlineCount = "1.1k Online";
    xpReward = "+300 XP";
    primaryLabel = t("gamesHub.startRanking", "Start Ranking");
    secondaryLabel = t("gamesHub.soloPractice", "Solo Practice");
    GameIcon = ListOrdered;
    accentColorClass = "text-cyan-400";
    accentBgClass = "bg-cyan-500/20 border-cyan-500/40";
  } else if (slug.includes("guess")) {
    categoryTag = "MYSTERY REVEAL";
    difficulty = "Medium";
    diffBadgeClass = "bg-amber-500/10 text-amber-500 border-amber-500/25";
    onlineCount = "940 Online";
    xpReward = "+180 XP";
    primaryLabel = t("gamesHub.guessMystery", "Guess Mystery Player");
    secondaryLabel = t("gamesHub.duel1v1", "1v1 Duel");
    GameIcon = UserCheck;
    accentColorClass = "text-purple-400";
    accentBgClass = "bg-purple-500/20 border-purple-500/40";
  } else if (slug.includes("career")) {
    categoryTag = "CHRONOLOGICAL PUZZLE";
    difficulty = "Expert";
    diffBadgeClass = "bg-red-500/10 text-red-500 border-red-500/25";
    onlineCount = "780 Online";
    xpReward = "+250 XP";
    primaryLabel = t("gamesHub.solveJourney", "Solve Journey");
    secondaryLabel = t("gamesHub.timeAttack", "Time Attack");
    GameIcon = GitBranch;
    accentColorClass = "text-amber-400";
    accentBgClass = "bg-amber-500/20 border-amber-500/40";
  } else if (slug.includes("grid")) {
    categoryTag = "INTERSECTION TRIVIA";
    difficulty = "Master";
    diffBadgeClass = "bg-purple-500/10 text-purple-400 border-purple-500/25";
    onlineCount = "1.8k Online";
    xpReward = "+350 XP";
    primaryLabel = t("gamesHub.fillGrid", "Fill The Grid");
    secondaryLabel = t("gamesHub.dailyPuzzle", "Daily Puzzle");
    GameIcon = LayoutGrid;
    accentColorClass = "text-emerald-400";
    accentBgClass = "bg-emerald-500/20 border-emerald-500/40";
  }

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPlay?.(game);
  };

  const handleSecondaryClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onHostRoom) {
      onHostRoom(game);
    } else if (onSecondary) {
      onSecondary(game);
    } else {
      onPlay?.(game);
    }
  };

  return (
    <div
      onClick={() => onPlay?.(game)}
      className="group relative bg-white/95 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl p-4 sm:p-5 border border-slate-200/80 dark:border-white/10 hover:border-emerald-500/50 dark:hover:border-emerald-500/50 shadow-xl shadow-slate-900/5 dark:shadow-black/30 hover:shadow-emerald-500/10 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between cursor-pointer overflow-hidden"
    >
      {/* Background Subtle Gradient Glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-2xl pointer-events-none group-hover:bg-emerald-500/15 transition-all" />

      {/* Header Info: Category, Online Counter & Difficulty */}
      <div className="relative z-10 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`font-mono font-bold text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full border flex items-center space-x-1 rtl:space-x-reverse ${accentBgClass} ${accentColorClass}`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
            <span>{categoryTag}</span>
          </span>

          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono flex items-center gap-1">
              <Users className="w-3 h-3" />
              {onlineCount}
            </span>
            <span
              className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border ${diffBadgeClass}`}
            >
              Diff: {difficulty}
            </span>
          </div>
        </div>

        {/* Game Icon & Title */}
        <div className="flex items-start space-x-3.5 rtl:space-x-reverse pt-1">
          <div
            className={`w-12 h-12 rounded-2xl ${accentBgClass} flex items-center justify-center ${accentColorClass} shadow-md shrink-0 transition-transform group-hover:scale-105`}
          >
            <GameIcon className="w-6 h-6 stroke-[2.2]" />
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-black text-lg italic uppercase text-slate-900 dark:text-white tracking-tight leading-snug group-hover:text-emerald-500 transition-colors">
              {game.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-300 mt-1 line-clamp-2 leading-relaxed">
              {game.description ||
                "Test your tactical knowledge, climb the global leaderboards, and unlock epic rewards!"}
            </p>
          </div>
        </div>

        {/* Rewards & Stamina Indicators */}
        <div className="flex items-center space-x-2.5 rtl:space-x-reverse pt-1">
          <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
            {xpReward}
          </span>
          <span className="text-[11px] font-mono text-amber-600 dark:text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20 flex items-center gap-1">
            <Zap className="w-3 h-3 fill-amber-400 text-amber-400" />
            {staminaCost} STA
          </span>
        </div>
      </div>

      {/* Action Buttons: Dual Primary & Secondary */}
      <div className="relative z-10 pt-4 mt-3 border-t border-slate-100 dark:border-white/5 flex items-center space-x-2 rtl:space-x-reverse">
        <button
          onClick={handlePlayClick}
          type="button"
          className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-xs uppercase py-2.5 px-3 rounded-xl transition-all shadow-md shadow-emerald-500/20 flex items-center justify-center space-x-1.5 rtl:space-x-reverse active:scale-95"
        >
          <Play className="w-3.5 h-3.5 fill-slate-950 stroke-[3]" />
          <span className="truncate">{primaryLabel}</span>
        </button>

        <button
          onClick={handleSecondaryClick}
          type="button"
          className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-300 font-bold text-xs uppercase px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 transition-all flex items-center justify-center space-x-1 rtl:space-x-reverse active:scale-95 whitespace-nowrap"
        >
          <span>{secondaryLabel}</span>
        </button>
      </div>
    </div>
  );
}
