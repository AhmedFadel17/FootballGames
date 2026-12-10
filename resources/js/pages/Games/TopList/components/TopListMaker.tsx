import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { useCreateTopListGameMutation } from "@/store/apis";
import { GameDifficulty } from "@/types";

type ScopeType = "global" | "league";

export default function TopListMaker() {
  const { t } = useTranslation();
  const [scope, setScope] = useState<ScopeType>("global");
  const [gameDifficulty, setGameDifficulty] = useState<GameDifficulty>(2);

  const [createTopListGame, { isLoading }] = useCreateTopListGameMutation();

  const handleStartGame = async () => {
    await toast.promise(
      createTopListGame({
        difficulty: gameDifficulty,
      }).unwrap(),
      {
        loading: t("games.topList.startingToast"),
        success: t("games.topList.createdToast"),
        error: (err) => err?.data?.message || t("games.topList.failedToast"),
      }
    );
  };

  return (
    <div className="bg-card-bg backdrop-blur-xl border border-outline rounded-xl p-6 md:p-8 flex flex-col gap-10 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 start-0 w-full h-1 bg-gradient-to-r from-primary via-pitch-green to-transparent" />

      {/* 1. Game Scope */}
      <section className="flex flex-col gap-4">
        <h3 className="text-xl font-semibold text-on-surface border-b border-outline-variant pb-2">
          {t("games.maker.gameScopeTitle")}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setScope("global")}
            className={`group relative flex flex-col items-center justify-center gap-3 p-6 rounded-xl transition-all cursor-pointer text-center ${
              scope === "global"
                ? "bg-surface-container-high/80 border-2 border-primary shadow-[0_0_15px_rgba(0,242,255,0.2)]"
                : "bg-surface-container-low border-2 border-outline opacity-80 hover:opacity-100"
            }`}
          >
            <span className="material-symbols-outlined text-[48px] text-primary icon-fill">
              public
            </span>
            <div className="z-10 flex flex-col gap-1">
              <span className="text-lg font-bold text-on-surface">
                {t("games.maker.globalArena")}
              </span>
              <span className="text-sm text-on-surface-variant">
                {t("games.topList.globalArenaDesc")}
              </span>
            </div>
            {scope === "global" && (
              <div className="absolute top-3 end-3 w-6 h-6 rounded-full bg-primary flex items-center justify-center shadow-[0_0_10px_rgba(0,242,255,0.8)]">
                <span className="material-symbols-outlined text-on-primary text-[16px] font-bold">
                  check
                </span>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={() => setScope("league")}
            className={`group relative flex flex-col items-center justify-center gap-3 p-6 rounded-xl transition-all cursor-pointer text-center ${
              scope === "league"
                ? "bg-surface-container-high/80 border-2 border-primary shadow-[0_0_15px_rgba(0,242,255,0.2)]"
                : "bg-surface-container-low border-2 border-outline opacity-80 hover:opacity-100"
            }`}
          >
            <span className="material-symbols-outlined text-[48px] text-on-surface-variant group-hover:text-on-surface">
              format_list_numbered
            </span>
            <div className="z-10 flex flex-col gap-1">
              <span className="text-lg font-bold text-on-surface">
                {t("games.topList.featuredChallenge")}
              </span>
              <span className="text-sm text-on-surface-variant">
                {t("games.topList.featuredChallengeDesc")}
              </span>
            </div>
            {scope === "league" && (
              <div className="absolute top-3 end-3 w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-on-primary text-[16px] font-bold">
                  check
                </span>
              </div>
            )}
          </button>
        </div>
      </section>

      {/* 2. Difficulty Level */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-outline-variant pb-2">
          <h3 className="text-xl font-semibold text-on-surface">
            {t("games.maker.difficultyTitle")}
          </h3>
          <span className="text-[10px] text-[#ffaea8] bg-error-container/40 px-2 py-1 rounded uppercase tracking-wider border border-error/40 font-bold">
            {t("games.maker.multiplierNotice")}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Amateur (1) */}
          <div
            onClick={() => setGameDifficulty(1)}
            className={`flex flex-col items-center p-4 rounded-lg bg-surface-container-low border cursor-pointer transition-all ${
              gameDifficulty === 1
                ? "border-primary bg-surface-container-high"
                : "border-outline hover:border-outline-variant"
            }`}
          >
            <span className="material-symbols-outlined text-[32px] text-on-surface-variant mb-2">
              star
            </span>
            <span className="text-base font-semibold text-on-surface">
              {t("games.maker.difficulties.amateur")}
            </span>
            <span className="text-xs text-on-surface-variant mt-1">
              {t("games.maker.multiplierLabel", { value: "1.0" })}
            </span>
          </div>

          {/* Pro (2) */}
          <div
            onClick={() => setGameDifficulty(2)}
            className={`flex flex-col items-center p-4 rounded-lg bg-surface-container-high border cursor-pointer transition-all relative overflow-hidden ${
              gameDifficulty === 2
                ? "border-primary shadow-[0_0_10px_rgba(0,242,255,0.2)]"
                : "border-outline"
            }`}
          >
            <span className="material-symbols-outlined text-[32px] text-primary icon-fill mb-2">
              military_tech
            </span>
            <span className="text-base font-bold text-primary">
              {t("games.maker.difficulties.pro")}
            </span>
            <span className="text-xs text-primary/80 mt-1">
              {t("games.maker.multiplierLabel", { value: "1.5" })}
            </span>
          </div>

          {/* Legendary (3) */}
          <div
            onClick={() => setGameDifficulty(3)}
            className={`flex flex-col items-center p-4 rounded-lg bg-surface-container-low border cursor-pointer transition-all ${
              gameDifficulty === 3
                ? "border-tertiary bg-surface-container-high"
                : "border-outline hover:border-tertiary/50"
            }`}
          >
            <span className="material-symbols-outlined text-[32px] text-tertiary mb-2">
              local_fire_department
            </span>
            <span className="text-base font-semibold text-tertiary">
              {t("games.maker.difficulties.legendary")}
            </span>
            <span className="text-xs text-tertiary/80 mt-1">
              {t("games.maker.multiplierLabel", { value: "2.5" })}
            </span>
          </div>
        </div>
      </section>

      {/* 3. Challenge Rules */}
      <section className="flex flex-col gap-4">
        <h3 className="text-xl font-semibold text-on-surface border-b border-outline-variant pb-2">
          {t("games.topList.howToPlayTitle")}
        </h3>
        <div className="bg-surface-container-low p-4 rounded-xl border border-outline/30 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-[32px]">
              quiz
            </span>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-on-surface">
                {t("games.topList.ruleHeadline")}
              </span>
              <span className="text-xs text-on-surface-variant">
                {t("games.topList.ruleSubtext")}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-lg bg-surface-variant text-xs font-bold text-on-surface border border-outline/20">
              {t("games.topList.tenItemsBadge")}
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-error-container/30 text-xs font-bold text-[#ffaea8] border border-error/30">
              {t("games.topList.threeLivesBadge")}
            </span>
          </div>
        </div>
      </section>

      {/* Action Submit Button */}
      <div className="mt-4 pt-6 border-t border-outline-variant flex justify-center md:justify-end">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={isLoading}
          onClick={handleStartGame}
          className="w-full md:w-auto bg-primary hover:bg-on-primary-container text-on-primary font-bold px-10 py-4 rounded-xl uppercase tracking-widest shadow-[0_0_20px_rgba(0,242,255,0.4)] hover:shadow-[0_0_30px_rgba(0,242,255,0.6)] transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-50 cursor-pointer"
        >
          <span className="text-lg">
            {isLoading ? t("games.maker.creating") : t("games.topList.startTopList")}
          </span>
          <span className="material-symbols-outlined rtl:rotate-180">
            arrow_forward
          </span>
        </motion.button>
      </div>
    </div>
  );
}