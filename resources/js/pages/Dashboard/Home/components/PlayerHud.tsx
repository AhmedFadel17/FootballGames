import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Star, Zap, Coins, Trophy, Flame, Hash, ArrowRight, PlusCircle, Wifi } from "lucide-react";
import { UserProgress } from "@/types";

interface PlayerHudProps {
  userProgress?: UserProgress;
  onJoinRoom?: (roomCode: string) => void;
  onCreateRoom?: () => void;
}

export const PlayerHud: React.FC<PlayerHudProps> = ({
  userProgress,
  onJoinRoom,
  onCreateRoom,
}) => {
  const { t } = useTranslation();
  const [roomPin, setRoomPin] = useState("");

  const currentXp = userProgress?.xp ?? 4250;
  const targetXp = userProgress?.next_level_xp ?? 6000;
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round((currentXp / targetXp) * 100))
  );

  const stamina = userProgress?.stamina ?? 85;
  const maxStamina = userProgress?.max_stamina ?? 100;
  const coins = userProgress?.coins ?? 14850;
  const points = userProgress?.points ?? 1420;
  const level = userProgress?.level ?? 18;

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomPin.trim().length >= 4) {
      onJoinRoom?.(roomPin.trim().toUpperCase());
    }
  };

  return (
    <header className="w-full bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl p-4 sm:p-5 border border-slate-200/80 dark:border-white/10 shadow-xl shadow-slate-900/5 dark:shadow-black/40 flex flex-col gap-4">
      {/* Upper Status Row: Identity, Level, Progression & Economy Meters */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-white/5 pb-3.5">
        
        {/* Brand & Identity */}
        <div className="flex items-center space-x-3 rtl:space-x-reverse">
          <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-400 p-0.5 shadow-lg shadow-emerald-500/20 flex items-center justify-center shrink-0">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-emerald-400 font-black text-xl">
              ⚽
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <span className="font-black italic tracking-tighter text-xl text-slate-900 dark:text-white">
                {t("gamesHub.arenaFc")}
              </span>
              <span className="text-[10px] font-mono font-bold tracking-widest uppercase bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30">
                {t("gamesHub.hud.proBadge")}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {t("gamesHub.grandTactician", "Grand Tactician")}
            </p>
          </div>
        </div>

        {/* Player Profile & XP Bar */}
        <div className="flex items-center space-x-3 rtl:space-x-reverse bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2 rounded-2xl border border-slate-200/60 dark:border-white/5">
          <div className="relative shrink-0">
            <div className="w-10 h-10 rounded-xl border-2 border-emerald-500 bg-gradient-to-b from-slate-800 to-slate-950 flex items-center justify-center font-bold text-xs text-emerald-400 shadow-md">
              {t("gamesHub.hud.lvShort")}
            </div>
            <span className="absolute -bottom-1 -end-1 bg-emerald-500 text-slate-950 text-[10px] font-black px-1.5 rounded-full shadow-sm">
              {level}
            </span>
          </div>

          <div className="flex flex-col min-w-[130px] sm:min-w-[170px]">
            <div className="flex justify-between items-center text-xs font-bold mb-1">
              <span className="text-slate-700 dark:text-slate-200 flex items-center gap-1 text-[11px]">
                <Star className="w-3 h-3 text-emerald-500 fill-emerald-500" />
                {t("gamesHub.levelProgress", "Level Progress")}
              </span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-semibold">
                {progressPercent}%
              </span>
            </div>
            <div className="w-full h-2 bg-slate-200 dark:bg-slate-700/60 rounded-full overflow-hidden p-0.5 border border-slate-300/40 dark:border-slate-600/40">
              <div
                className="bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 h-full rounded-full transition-all duration-500 shadow-sm"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
              {currentXp.toLocaleString()} / {targetXp.toLocaleString()} <span className="text-emerald-500 font-bold">{t("common.xp")}</span>
            </span>
          </div>
        </div>

        {/* HUD Economy Meters: Stamina, Coins, Points & Win Streak */}
        <div className="flex items-center space-x-2.5 rtl:space-x-reverse overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {/* Stamina Meter */}
          <div className="flex items-center space-x-2 rtl:space-x-reverse bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 px-3 py-1.5 rounded-2xl text-xs font-bold whitespace-nowrap">
            <Zap className="w-4 h-4 fill-amber-500 text-amber-500 animate-pulse" />
            <div className="flex flex-col">
              <span className="font-mono text-xs font-bold leading-tight">
                <span dir="ltr">{stamina}/{maxStamina}</span> <span className="text-[9px] uppercase">{t("gamesHub.stamina", "STA")}</span>
              </span>
              <span dir="ltr" className="text-[9px] text-amber-700/80 dark:text-amber-400/80 font-mono">
                {t("gamesHub.hud.regenTimer", { time: "03:15" })}
              </span>
            </div>
          </div>

          {/* Coins Counter */}
          <div className="flex items-center space-x-2 rtl:space-x-reverse bg-yellow-500/10 border border-yellow-500/20 text-yellow-600 dark:text-yellow-400 px-3 py-1.5 rounded-2xl text-xs font-bold whitespace-nowrap">
            <Coins className="w-4 h-4 fill-yellow-500 text-yellow-500" />
            <div className="flex flex-col">
              <span className="font-mono text-xs font-bold leading-tight">
                {coins.toLocaleString()}
              </span>
              <span className="text-[9px] text-yellow-700/80 dark:text-yellow-400/80 uppercase font-semibold">
                {t("gamesHub.coins", "Coins")}
              </span>
            </div>
          </div>

          {/* Trophy Points */}
          <div className="flex items-center space-x-2 rtl:space-x-reverse bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 px-3 py-1.5 rounded-2xl text-xs font-bold whitespace-nowrap">
            <Trophy className="w-4 h-4 text-purple-500" />
            <div className="flex flex-col">
              <span className="font-mono text-xs font-bold leading-tight">
                {points.toLocaleString()}
              </span>
              <span className="text-[9px] text-purple-700/80 dark:text-purple-400/80 uppercase font-semibold">
                {t("gamesHub.trophyPts", "PTS")}
              </span>
            </div>
          </div>

          {/* Flame Streak */}
          <div className="flex items-center space-x-2 rtl:space-x-reverse bg-orange-500/10 border border-orange-500/25 text-orange-600 dark:text-orange-400 px-3 py-1.5 rounded-2xl text-xs font-bold whitespace-nowrap">
            <Flame className="w-4 h-4 fill-orange-500 text-orange-500 animate-pulse" />
            <div className="flex flex-col">
              <span className="font-mono text-xs font-black leading-tight">
                {t("gamesHub.hud.streakDays", { count: 7 })}
              </span>
              <span className="text-[9px] text-orange-700/80 dark:text-orange-400/80 uppercase font-semibold">
                {t("gamesHub.streak", "Streak")}
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Lower Quick Lobby Bar: Room PIN & Create Custom Match */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <form onSubmit={handleJoin} className="flex flex-wrap items-center gap-2 sm:gap-3">
          <span className="flex items-center space-x-1.5 rtl:space-x-reverse text-xs font-mono font-bold tracking-wide uppercase text-slate-500 dark:text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
            <span>{t("gamesHub.multiplayerLobby", "Multiplayer Lobby")}:</span>
          </span>

          <div className="flex items-center gap-2">
            <div className="relative">
              <input
                type="text"
                dir="ltr"
                maxLength={6}
                value={roomPin}
                onChange={(e) => setRoomPin(e.target.value)}
                placeholder={t("gamesHub.roomPinPlaceholder", "6-DIGIT ROOM PIN")}
                className="bg-slate-100 dark:bg-slate-800/90 text-sm font-mono tracking-widest text-center uppercase px-3 py-1.5 w-40 sm:w-44 rounded-xl border border-slate-300 dark:border-white/15 focus:outline-none focus:border-cyan-400 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-bold transition-colors"
              />
              <Hash className="w-3.5 h-3.5 text-slate-400 absolute end-2.5 top-2.5" />
            </div>

            <button
              type="submit"
              className="bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-bold text-xs uppercase px-4 py-2 rounded-xl transition-all shadow-md shadow-cyan-500/20 flex items-center space-x-1 rtl:space-x-reverse active:scale-95"
            >
              <span>{t("gamesHub.joinDuel", "Join Duel")}</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[3] rtl:rotate-180" />
            </button>
          </div>
        </form>

        {/* Action Buttons: Host / Create & Server Status */}
        <div className="flex items-center space-x-2.5 rtl:space-x-reverse">
          <button
            onClick={onCreateRoom}
            type="button"
            className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700/90 text-slate-700 dark:text-slate-200 text-xs font-bold uppercase px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 transition-all flex items-center space-x-1.5 rtl:space-x-reverse active:scale-95"
          >
            <PlusCircle className="w-3.5 h-3.5 text-emerald-500" />
            <span>{t("gamesHub.createCustomRoom", "Create Custom Room")}</span>
          </button>

          <div className="hidden sm:flex items-center space-x-1 rtl:space-x-reverse bg-slate-100/70 dark:bg-white/5 text-slate-500 dark:text-slate-400 text-[11px] font-mono px-3 py-2 rounded-xl border border-slate-200 dark:border-white/5">
            <Wifi className="w-3 h-3 text-emerald-500" />
            <span>{t("gamesHub.hud.serverRegion")}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

