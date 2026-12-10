import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, User, HelpCircle, ArrowRight } from "lucide-react";

interface CareerHeaderProps {
  attemptsLeft: number;
  maxAttempts?: number;
  onCancelGame: () => void;
}

export default function CareerHeader({
  attemptsLeft,
  maxAttempts = 3,
  onCancelGame,
}: CareerHeaderProps) {
  const { t } = useTranslation();
  const [deltaEffect, setDeltaEffect] = useState<{ id: number; diff: number } | null>(null);
  const prevAttemptsRef = useRef(attemptsLeft);

  useEffect(() => {
    const diff = prevAttemptsRef.current - attemptsLeft;

    if (diff > 0) {
      setDeltaEffect({ id: Date.now(), diff });
      const timer = setTimeout(() => setDeltaEffect(null), 850);
      prevAttemptsRef.current = attemptsLeft;
      return () => clearTimeout(timer);
    }

    prevAttemptsRef.current = attemptsLeft;
  }, [attemptsLeft]);

  return (
    <div className="w-full">
      {/* Top action bar: End Game button (like Bingo) */}
      <div className="flex justify-end mb-2">
        <button
          type="button"
          onClick={onCancelGame}
          className="btn btn-error btn-sm underline text-xs font-bold text-red-400 hover:text-red-300 transition-colors cursor-pointer bg-transparent border-none p-0"
        >
          {t("games.maker.endGame")}
        </button>
      </div>

      {/* Main Card Header (styled like BingoSelector) */}
      <div className="relative w-full mx-auto my-2 sm:my-3 bg-surface-container/90 backdrop-blur-xl border border-outline/50 rounded-2xl p-3 sm:p-4 shadow-[0_0_25px_rgba(0,0,0,0.5)] overflow-hidden">
        {/* Decorative Top Accent Line */}
        <div className="absolute top-0 start-0 end-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
          {/* Left Section: Mystery Player Frame & Header Info */}
          <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
            <div className="relative group shrink-0">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary to-pitch-green rounded-full blur opacity-40 group-hover:opacity-75 transition duration-300 animate-pulse" />
              <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-surface-container-high border-2 border-primary/50 overflow-hidden flex items-center justify-center shadow-lg">
                <div className="flex items-center justify-center text-primary/80">
                  <User className="w-6 h-6 sm:w-7 sm:h-7 opacity-75" />
                  <HelpCircle className="w-3.5 h-3.5 absolute top-1 end-1 text-pitch-green animate-bounce" />
                </div>
              </div>
            </div>

            <div className="flex flex-col min-w-0">
              <h3 className="text-lg sm:text-xl font-black text-on-surface tracking-wide drop-shadow-sm truncate">
                {t("games.career.headerTitle")}
              </h3>
              <div className="flex items-center gap-1.5 text-xs text-on-surface-variant font-medium mt-0.5">
                <span className="text-primary font-bold">{t("games.career.chronological")}</span>
                <span className="text-outline/60">•</span>
                <span className="flex items-center gap-1">
                  {t("games.career.oldest")} <ArrowRight className="w-3 h-3 text-primary/80 rtl:rotate-180" /> {t("games.career.newest")}
                </span>
              </div>
            </div>
          </div>

          {/* Right Section: Lives / Attempts with Heart Animations & Delta effect */}
          <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
            <div className="relative flex flex-col items-end">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                {t("games.maker.lives")}
              </span>

              {/* Visual Hearts */}
              <div className="flex items-center gap-1.5">
                {Array.from({ length: maxAttempts }).map((_, index) => {
                  const isAlive = index < attemptsLeft;
                  const isLastLost = index === attemptsLeft;

                  return (
                    <motion.div
                      key={index}
                      initial={false}
                      animate={
                        isLastLost
                          ? {
                              scale: [1, 1.4, 0.7, 1],
                              rotate: [0, -15, 15, 0],
                            }
                          : { scale: 1 }
                      }
                      transition={{ duration: 0.45 }}
                    >
                      <Heart
                        className={`w-5 h-5 sm:w-6 sm:h-6 transition-all duration-300 ${
                          isAlive
                            ? "fill-red-500 text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.7)] scale-100"
                            : "fill-transparent text-outline/30 scale-90"
                        }`}
                      />
                    </motion.div>
                  );
                })}
              </div>

              {/* Floating Delta Badge (-1) */}
              <AnimatePresence>
                {deltaEffect && (
                  <motion.span
                    key={deltaEffect.id}
                    initial={{ opacity: 1, y: 0, scale: 0.8 }}
                    animate={{ opacity: 0, y: -25, scale: 1.5 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="absolute -top-3 end-0 text-error font-extrabold text-xl pointer-events-none drop-shadow-[0_0_8px_rgba(255,77,77,0.9)]"
                  >
                    -{deltaEffect.diff}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
