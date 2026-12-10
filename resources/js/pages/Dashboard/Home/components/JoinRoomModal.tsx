import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { X, Hash, Play, PlusCircle, Copy, Check } from "lucide-react";

interface JoinRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPin?: string;
  onJoin: (pin: string) => void;
  onCreate: (gameSlug: string) => void;
}

export const JoinRoomModal: React.FC<JoinRoomModalProps> = ({
  isOpen,
  onClose,
  initialPin = "",
  onJoin,
  onCreate,
}) => {
  const { t } = useTranslation();
  const [pin, setPin] = useState(initialPin);
  const [activeTab, setActiveTab] = useState<"join" | "create">("join");
  const [selectedGame, setSelectedGame] = useState("bingo-football");
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim().length >= 4) {
      onJoin(pin.trim().toUpperCase());
      onClose();
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate(selectedGame);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-white/10 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-3">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            <h3 className="font-black italic uppercase text-lg text-slate-900 dark:text-white">
              {activeTab === "join"
                ? t("gamesHub.joinDuel", "Join Duel")
                : t("gamesHub.createCustomRoom", "Create Custom Room")}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl gap-1">
          <button
            type="button"
            onClick={() => setActiveTab("join")}
            className={`py-2 text-xs font-bold uppercase rounded-xl transition-all ${
              activeTab === "join"
                ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm"
                : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {t("gamesHub.joinDuel", "Join Duel")}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("create")}
            className={`py-2 text-xs font-bold uppercase rounded-xl transition-all ${
              activeTab === "create"
                ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm"
                : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {t("gamesHub.joinModal.createRoomTab", "Create Room")}
          </button>
        </div>

        {activeTab === "join" ? (
          <form onSubmit={handleJoinSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wide">
                {t("gamesHub.roomPinPlaceholder", "6-DIGIT ROOM PIN")}
              </label>
              <div className="relative">
                <input
                  type="text"
                  dir="ltr"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.toUpperCase())}
                  placeholder={t("gamesHub.joinModal.pinExample")}
                  autoFocus
                  className="w-full bg-slate-50 dark:bg-slate-800/90 text-center font-mono font-black text-xl tracking-widest uppercase px-4 py-3 rounded-2xl border border-slate-300 dark:border-white/15 focus:outline-none focus:border-cyan-400 text-slate-900 dark:text-white placeholder-slate-400 transition-colors"
                />
                <Hash className="w-5 h-5 text-slate-400 absolute end-3.5 top-3.5" />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                {t("gamesHub.joinModal.pinHelp")}
              </p>
            </div>

            <button
              type="submit"
              disabled={pin.trim().length < 4}
              className="w-full bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 disabled:opacity-50 text-slate-950 font-black text-sm uppercase py-3 rounded-2xl transition-all shadow-lg shadow-cyan-500/20 flex items-center justify-center space-x-2 rtl:space-x-reverse active:scale-95"
            >
              <Play className="w-4 h-4 fill-slate-950 stroke-[3] rtl:rotate-180" />
              <span>{t("gamesHub.joinDuel", "Join Duel")}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wide">
                {t("gamesHub.joinModal.selectGameMode")}
              </label>
              <select
                value={selectedGame}
                onChange={(e) => setSelectedGame(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800/90 text-sm font-semibold px-4 py-3 rounded-2xl border border-slate-300 dark:border-white/15 focus:outline-none focus:border-emerald-500 text-slate-900 dark:text-white"
              >
                <option value="bingo-football">{t("gamesHub.joinModal.options.bingo")}</option>
                <option value="top-list">{t("gamesHub.joinModal.options.topList")}</option>
                <option value="guess-the-player">{t("gamesHub.joinModal.options.guessPlayer")}</option>
                <option value="player-career">{t("gamesHub.joinModal.options.career")}</option>
                <option value="football-grid">{t("gamesHub.joinModal.options.grid")}</option>
              </select>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-white/5 space-y-1 text-xs">
              <div className="font-bold text-slate-900 dark:text-white">{t("gamesHub.joinModal.roomSettings")}</div>
              <div className="text-slate-500 dark:text-slate-400">
                {t("gamesHub.joinModal.maxPlayersRule")}
                <br />{t("gamesHub.joinModal.entryFeeRule")}
                <br />{t("gamesHub.joinModal.privacyRule")}
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-sm uppercase py-3 rounded-2xl transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center space-x-2 rtl:space-x-reverse active:scale-95"
            >
              <PlusCircle className="w-4 h-4 text-slate-950" />
              <span>{t("gamesHub.createCustomRoom", "Create Room")}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

