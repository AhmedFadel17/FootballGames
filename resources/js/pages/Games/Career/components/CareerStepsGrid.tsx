import React from "react";
import { useTranslation } from "react-i18next";
import { Lock, Sparkles, ChevronRight, Loader2, Shield } from "lucide-react";
import { CareerStep } from "@/types";

interface CareerStepsGridProps {
  steps: CareerStep[];
  revealedCount: number;
  totalSteps: number;
  onReveal: () => void;
  isRevealing: boolean;
  isFinished: boolean;
}

const TEAM_PLACEHOLDER = "https://via.placeholder.com/40/171f33/00F2FF?text=Team";

export default function CareerStepsGrid({
  steps = [],
  revealedCount,
  totalSteps,
  onReveal,
  isRevealing,
  isFinished,
}: CareerStepsGridProps) {
  const { t } = useTranslation();
  const isAllRevealed = revealedCount >= totalSteps;
  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Compact Cards Grid for Mobile & Desktop */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-3">
        {steps.map((step, index) => {
          // When game is finished, reveal ALL steps!
          const isRevealed = isFinished || step.is_revealed || index < revealedCount;

          return (
            <div
              key={step.step_number || index}
              className={`relative min-h-[95px] sm:min-h-[110px] rounded-xl sm:rounded-2xl p-2 sm:p-3 border flex flex-col items-center justify-between transition-all duration-200 overflow-hidden ${isRevealed
                ? "bg-surface-container/90 border-emerald-500/40 shadow-sm hover:border-emerald-400"
                : "bg-surface-container-low/40 border-outline/30 border-dashed opacity-60"
                }`}
            >
              {/* Step Number Badge */}
              <div className="w-full flex items-center justify-between">
                <span dir="ltr" className="text-[9px] sm:text-[10px] font-bold text-on-surface-variant bg-surface/80 px-1.5 py-0.5 rounded-md border border-outline/20">
                  #{index + 1}
                </span>
                {step.is_loan && step.is_revealed && (
                  <span className="text-[8px] sm:text-[9px] font-extrabold uppercase text-amber-400">
                    {t("games.career.loanBadge")}
                  </span>
                )}

                {isFinished && !step.is_revealed && index >= revealedCount && (
                  <span className="text-[8px] sm:text-[9px] font-extrabold uppercase text-amber-400">
                    {t("games.career.revealedBadge")}
                  </span>
                )}
              </div>

              {isRevealed && step.team ? (
                <div className="flex flex-col items-center text-center w-full my-auto py-1">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-surface-container-highest p-1 border border-outline/30 flex items-center justify-center shrink-0 mb-1">
                    <img
                      src={step.team.img_src || TEAM_PLACEHOLDER}
                      alt={step.team.name}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = TEAM_PLACEHOLDER;
                      }}
                    />
                  </div>
                  <span className="text-[10px] sm:text-xs font-black text-on-surface truncate w-full leading-tight">
                    {step.team.name}
                  </span>
                  <span className="text-[9px] sm:text-[10px] text-on-surface-variant font-mono mt-0.5">
                    {step.start_year || "—"} - {step.end_year || t("games.career.present")}
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-on-surface-variant/50 space-y-1 my-auto py-1">
                  <Lock className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.8]" />
                  <span className="text-[9px] sm:text-[10px] font-bold tracking-wider uppercase">
                    {t("games.career.locked")}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Reveal Next Club Action Button */}
      {!isFinished && !isAllRevealed && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={onReveal}
            disabled={isRevealing}
            className="flex items-center gap-2 bg-gradient-to-r from-primary to-orange-500 hover:brightness-110 disabled:opacity-50 text-slate-950 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all shadow-md cursor-pointer disabled:cursor-not-allowed border border-primary-fixed/40"
          >
            {isRevealing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t("games.career.revealing")}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{t("games.career.revealNextClub")}</span>
                <ChevronRight className="w-4 h-4 rtl:rotate-180" />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}