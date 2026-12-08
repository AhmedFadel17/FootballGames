import React from "react";
import { useTranslation } from "react-i18next";
import { CheckCircle2, Circle, BatteryCharging, Trophy, Medal, History, Sparkles } from "lucide-react";

interface ArenaSidebarProps {
  onRechargeStamina?: () => void;
  onViewLeaderboard?: () => void;
}

export const ArenaSidebar: React.FC<ArenaSidebarProps> = ({
  onRechargeStamina,
  onViewLeaderboard,
}) => {
  const { t } = useTranslation();

  return (
    <aside className="w-full space-y-6">
      {/* WIDGET 1: DAILY QUESTS TRACKER */}
      <div className="bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl p-5 border border-slate-200/80 dark:border-white/10 shadow-xl shadow-slate-900/5 dark:shadow-black/40 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-3">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <h3 className="font-black italic uppercase text-lg text-slate-900 dark:text-white">
              {t("gamesHub.dailyQuests", "Daily Quests")}
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            {t("gamesHub.resetsIn", "Resets in")} 05:42:10
          </span>
        </div>

        <div className="space-y-3">
          {/* Quest 1 (Completed) */}
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3.5 border border-emerald-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-white flex items-center space-x-1.5 rtl:space-x-reverse">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Win 1 Bingo Match</span>
              </span>
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-black px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30">
                {t("gamesHub.claimed", "CLAIMED")}
              </span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full w-full" />
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 font-mono">
              <span>Progress: 1/1 Done</span>
              <span className="text-amber-500 font-bold">+150 Coins & 100 XP</span>
            </div>
          </div>

          {/* Quest 2 (In Progress) */}
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3.5 border border-slate-200/60 dark:border-white/5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-white flex items-center space-x-1.5 rtl:space-x-reverse">
                <Circle className="w-4 h-4 text-cyan-400" />
                <span>Score 90% in Top List</span>
              </span>
              <span className="text-[10px] font-mono text-cyan-600 dark:text-cyan-400 font-bold">
                0/1
              </span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
              <div className="bg-cyan-400 h-full w-[25%]" />
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 font-mono">
              <span>Best: 72%</span>
              <span className="text-amber-500 font-bold">+250 Coins & 200 XP</span>
            </div>
          </div>

          {/* Quest 3 (Actionable Stamina Recharge) */}
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-3.5 border border-slate-200/60 dark:border-white/5 flex items-center justify-between gap-2">
            <div className="flex items-center space-x-2.5 rtl:space-x-reverse">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-500 shrink-0">
                <BatteryCharging className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {t("gamesHub.rechargeStamina", "Recharge Stamina")}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                  {t("gamesHub.rechargeHint", "Exchange 50 Coins or watch ad")}
                </div>
              </div>
            </div>

            <button
              onClick={onRechargeStamina}
              type="button"
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-bold px-3 py-1.5 rounded-xl shadow-md shadow-emerald-500/20 active:scale-95 transition-all whitespace-nowrap"
            >
              +50 STA
            </button>
          </div>
        </div>
      </div>

      {/* WIDGET 2: LIVE ARENA LEADERBOARD */}
      <div className="bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl p-5 border border-slate-200/80 dark:border-white/10 shadow-xl shadow-slate-900/5 dark:shadow-black/40 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-3">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Trophy className="w-5 h-5 text-emerald-500" />
            <h3 className="font-black italic uppercase text-lg text-slate-900 dark:text-white">
              {t("gamesHub.arenaLeaderboard", "Arena Leaderboard")}
            </h3>
          </div>
          <button
            onClick={onViewLeaderboard}
            type="button"
            className="text-[11px] font-bold text-emerald-500 hover:text-emerald-400 transition-colors"
          >
            {t("common.viewAll", "View All")}
          </button>
        </div>

        {/* Podium Rows */}
        <div className="space-y-2">
          {/* Rank 1 - Gold */}
          <div className="flex items-center justify-between bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5 rounded-2xl">
            <div className="flex items-center space-x-3 rtl:space-x-reverse">
              <span className="w-6 h-6 rounded-full bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center shadow-md">
                1
              </span>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1">
                  <span>ApexStriker</span>
                  <Medal className="w-3.5 h-3.5 text-amber-500" />
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                  LVL 42 • Master
                </div>
              </div>
            </div>
            <span className="font-mono text-xs font-black text-amber-500">
              18,450 PTS
            </span>
          </div>

          {/* Rank 2 - Silver */}
          <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800/60 border border-slate-300/40 dark:border-white/10 px-3.5 py-2 rounded-2xl">
            <div className="flex items-center space-x-3 rtl:space-x-reverse">
              <span className="w-6 h-6 rounded-full bg-slate-300 dark:bg-slate-600 text-slate-900 dark:text-white font-black text-xs flex items-center justify-center">
                2
              </span>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Kaiser_Franz
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                  LVL 39 • Elite
                </div>
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
              15,920 PTS
            </span>
          </div>

          {/* Rank 3 - Bronze */}
          <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800/60 border border-slate-300/40 dark:border-white/10 px-3.5 py-2 rounded-2xl">
            <div className="flex items-center space-x-3 rtl:space-x-reverse">
              <span className="w-6 h-6 rounded-full bg-amber-700 text-white font-black text-xs flex items-center justify-center">
                3
              </span>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  TikiTaka_99
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                  LVL 35 • Veteran
                </div>
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
              14,180 PTS
            </span>
          </div>

          {/* Current User Standing */}
          <div className="mt-3 pt-2 border-t border-slate-200 dark:border-white/5 flex items-center justify-between bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2 rounded-2xl">
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <span className="text-xs font-mono font-black text-emerald-500">
                #42
              </span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-300">
                You (Grand Tactician)
              </span>
            </div>
            <span className="font-mono text-xs font-black text-emerald-500">
              1,420 PTS
            </span>
          </div>
        </div>
      </div>

      {/* WIDGET 3: RECENT MATCH HISTORY */}
      <div className="bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl p-5 border border-slate-200/80 dark:border-white/10 shadow-xl shadow-slate-900/5 dark:shadow-black/40 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-3">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <History className="w-5 h-5 text-cyan-500" />
            <h3 className="font-black italic uppercase text-lg text-slate-900 dark:text-white">
              {t("gamesHub.recentMatches", "Recent Matches")}
            </h3>
          </div>
          <span className="text-[10px] text-slate-400 font-mono">Last 3</span>
        </div>

        <div className="space-y-2">
          <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-white/5 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Football Bingo vs Alex_07
              </div>
              <div className="text-[10px] text-emerald-500 font-mono font-bold">
                VICTORY • 3 Lines (Full House)
              </div>
            </div>
            <div className="text-right rtl:text-left">
              <div className="text-xs font-black font-mono text-emerald-500">+200 XP</div>
              <div className="text-[10px] text-amber-500 font-mono">+50 Coins</div>
            </div>
          </div>

          <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-white/5 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Top List EPL Scorers
              </div>
              <div className="text-[10px] text-cyan-500 font-mono font-bold">
                RANK 9/10 • Time: 01:14
              </div>
            </div>
            <div className="text-right rtl:text-left">
              <div className="text-xs font-black font-mono text-emerald-500">+150 XP</div>
              <div className="text-[10px] text-amber-500 font-mono">+30 Coins</div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

