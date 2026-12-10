import React from "react";
import { useTranslation } from "react-i18next";
import { Flame, Users, Award, Clock, Play, BookOpen, Check } from "lucide-react";

interface HeroMatchBannerProps {
  onEnterMatch?: () => void;
  onViewRules?: () => void;
}

export const HeroMatchBanner: React.FC<HeroMatchBannerProps> = ({
  onEnterMatch,
  onViewRules,
}) => {
  const { t } = useTranslation();

  return (
    <section className="relative w-full rounded-3xl overflow-hidden bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950 p-6 sm:p-8 border border-emerald-500/25 shadow-2xl shadow-emerald-950/30">
      {/* Background Floodlight Glows */}
      <div className="absolute -end-16 -top-16 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute end-1/3 -bottom-16 w-64 h-64 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
        {/* Left Banner Info */}
        <div className="space-y-4 max-w-xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-full flex items-center space-x-1.5 rtl:space-x-reverse">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{t("gamesHub.weeklyEvent", "WEEKLY EVENT")}</span>
            </span>

            <span className="text-xs text-cyan-400 font-mono font-semibold uppercase tracking-wider flex items-center space-x-1 rtl:space-x-reverse bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-500/20">
              <Users className="w-3.5 h-3.5" />
              <span>3,840 {t("gamesHub.activePlayers", "Active Players")}</span>
            </span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-4xl font-black italic uppercase text-white tracking-tight leading-tight">
              {t("gamesHub.hero.titlePrefix")}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300">
                {t("gamesHub.hero.titleHighlight")}
              </span>
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-2 font-normal leading-relaxed">
              {t("gamesHub.hero.description")}
            </p>
          </div>

          {/* Reward & Countdown Badges */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="flex items-center space-x-2 rtl:space-x-reverse bg-slate-950/70 border border-white/10 px-3.5 py-1.5 rounded-2xl">
              <Award className="w-4 h-4 text-amber-400" />
              <div className="text-xs">
                <span className="text-slate-400">{t("gamesHub.prizePool", "Prize Pool")}:</span>
                <span className="font-bold text-white font-mono ms-1 rtl:me-1">{t("gamesHub.hero.prizePoolValue")}</span>
              </div>
            </div>

            <div className="flex items-center space-x-2 rtl:space-x-reverse bg-slate-950/70 border border-white/10 px-3.5 py-1.5 rounded-2xl">
              <Clock className="w-4 h-4 text-cyan-400" />
              <div className="text-xs">
                <span className="text-slate-400">{t("gamesHub.timeLeft", "Time Left")}:</span>
                <span dir="ltr" className="font-bold text-cyan-400 font-mono ms-1 rtl:me-1">04h : 22m : 18s</span>
              </div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={onEnterMatch}
              className="bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black uppercase text-xs sm:text-sm px-6 py-3 rounded-2xl shadow-lg shadow-emerald-500/25 transition-all transform hover:-translate-y-0.5 active:scale-95 flex items-center space-x-2 rtl:space-x-reverse"
            >
              <Play className="w-4 h-4 fill-slate-950 stroke-[3] rtl:rotate-180" />
              <span>{t("gamesHub.enterMatchDay", "Enter Match Day Bingo")}</span>
            </button>

            <button
              onClick={onViewRules}
              className="bg-white/10 hover:bg-white/15 text-white text-xs font-bold uppercase px-4 py-3 rounded-2xl border border-white/15 transition-all flex items-center space-x-1.5 rtl:space-x-reverse active:scale-95"
            >
              <BookOpen className="w-4 h-4" />
              <span>{t("gamesHub.viewRulebook", "View Rulebook & Odds")}</span>
            </button>
          </div>
        </div>

        {/* Right Side: Live Match Preview Card (Real Madrid vs Bayern Munich) */}
        <div className="w-full lg:w-96 bg-slate-950/80 backdrop-blur-md rounded-3xl p-5 border border-white/15 shadow-2xl relative">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center space-x-1.5 rtl:space-x-reverse">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              <span className="text-red-400 font-bold">{t("gamesHub.liveStage", "LIVE STAGE")}</span>
            </span>
            <span className="text-xs font-mono text-slate-300 bg-white/5 px-2.5 py-0.5 rounded-full border border-white/10">
              {t("gamesHub.hero.minute", { min: 68 })}
            </span>
          </div>

          {/* Head to Head Teams */}
          <div className="flex items-center justify-between my-4 px-2">
            {/* RMA */}
            <div className="flex flex-col items-center text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 p-2 flex items-center justify-center font-black text-sm text-white shadow-inner">
                RMA
              </div>
              <span className="text-xs font-bold text-white">Real Madrid</span>
              <span className="text-[10px] text-slate-400">{t("gamesHub.hero.home")}</span>
            </div>

            {/* Score */}
            <div className="flex flex-col items-center">
              <div dir="ltr" className="text-2xl font-mono font-black text-white tracking-widest bg-slate-900/90 px-3 py-1 rounded-xl border border-white/10">
                2 <span className="text-emerald-400">:</span> 1
              </div>
              <span className="text-[10px] text-emerald-400 font-mono font-bold mt-1">
                {t("gamesHub.hero.agg", { home: 4, away: 3 })}
              </span>
            </div>

            {/* FCB */}
            <div className="flex flex-col items-center text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-red-950/60 border border-red-500/30 p-2 flex items-center justify-center font-black text-sm text-red-400 shadow-inner">
                FCB
              </div>
              <span className="text-xs font-bold text-white">Bayern Munich</span>
              <span className="text-[10px] text-slate-400">{t("gamesHub.hero.away")}</span>
            </div>
          </div>

          {/* Micro Bingo Mini-Grid (3x3 Preview) */}
          <div className="bg-slate-900/90 rounded-2xl p-2.5 border border-white/10 space-y-1.5">
            <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
              <span>{t("gamesHub.hero.liveBingoMatrix")}</span>
              <span className="text-emerald-400 font-bold">{t("gamesHub.hero.completedCount", { done: 2, total: 3 })}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-[9px] text-center font-bold uppercase">
              <div className="p-1 rounded-lg bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 flex items-center justify-center gap-0.5">
                <span>{t("gamesHub.hero.cells.viniciusGoal")}</span>
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </div>
              <div className="p-1 rounded-lg bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 flex items-center justify-center gap-0.5">
                <span>{t("gamesHub.hero.cells.fiveCorners")}</span>
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </div>
              <div className="p-1 rounded-lg bg-slate-800 border border-white/10 text-slate-300">
                {t("gamesHub.hero.cells.kanePenalty")}
              </div>
              <div className="p-1 rounded-lg bg-slate-800 border border-white/10 text-slate-300">
                {t("gamesHub.hero.cells.yellowCard")}
              </div>
              <div className="p-1 rounded-lg bg-cyan-500/20 border border-cyan-500/50 text-cyan-300">
                {t("gamesHub.hero.cells.bellinghamAst")}
              </div>
              <div className="p-1 rounded-lg bg-slate-800 border border-white/10 text-slate-300">
                {t("gamesHub.hero.cells.over25Goals")}
              </div>
              <div className="p-1 rounded-lg bg-slate-800 border border-white/10 text-slate-300">
                {t("gamesHub.hero.cells.varCheck")}
              </div>
              <div className="p-1 rounded-lg bg-slate-800 border border-white/10 text-slate-300">
                {t("gamesHub.hero.cells.sub70")}
              </div>
              <div className="p-1 rounded-lg bg-slate-800 border border-white/10 text-slate-300">
                {t("gamesHub.hero.cells.cleanSheet")}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

