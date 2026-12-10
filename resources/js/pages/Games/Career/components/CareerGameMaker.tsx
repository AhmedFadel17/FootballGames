import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { useCreateCareerGameMutation } from "@/store/apis";
import { CareerGame, GameDifficulty, GameDifficultyHelper } from "@/types";
import { setCareerGame } from "@/store/slices/games/careerGameSlice";

type ScopeType = "global" | "league";

export default function CareerGameMaker() {
    const { t } = useTranslation();
    const [scope, setScope] = useState<ScopeType>("global");
    const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
    const [gameDifficulty, setGameDifficulty] = useState<GameDifficulty>(2); // Default Pro (2)

    const [createCareerGame, { isLoading }] = useCreateCareerGameMutation();
    const dispatch = useDispatch();

    const handleCareerSubmit = async () => {
        await toast.promise(
            createCareerGame({
                game_id: selectedGameId ? Number(selectedGameId) : 1,
                difficulty: gameDifficulty,
            }).unwrap(),
            {
                loading: t("games.career.startingToast"),
                success: (res) => {
                    if (res?.data) {
                        dispatch(setCareerGame(res.data as CareerGame));
                    }
                    return t("games.career.createdToast");
                },
                error: (err) => err?.data?.message || t("games.career.failedToast"),
            }
        );
    };

    return (


        <div className="bg-card-bg backdrop-blur-xl border border-outline rounded-xl p-6 md:p-8 flex flex-col gap-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 start-0 w-full h-1 bg-gradient-to-r from-primary via-pitch-green to-transparent" />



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
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                    {Object.entries(GameDifficulty)
                        .filter(([key]) => isNaN(Number(key)))
                        .map(([key, value]) => (
                            <div
                                key={key}
                                onClick={() => setGameDifficulty(Number(value))}
                                className={`flex flex-col items-center p-4 rounded-lg bg-surface-container-low border cursor-pointer transition-all ${gameDifficulty === value
                                    ? "border-primary bg-surface-container-high"
                                    : "border-outline hover:border-outline-variant"
                                    }`}
                            >
                                <span className="material-symbols-outlined text-[32px] text-on-surface-variant mb-2">
                                    {GameDifficultyHelper.icon(Number(value))}
                                </span>
                                <span className="text-base font-semibold text-on-surface">
                                    {t(`games.maker.difficulties.${Number(value)}`, GameDifficultyHelper.label(Number(value)))}
                                </span>
                                <span className="text-xs text-on-surface-variant mt-1">
                                    {t("games.maker.multiplierLabel", { value: GameDifficultyHelper.multiplier(Number(value)) })}
                                </span>
                            </div>
                        ))}
                </div>
            </section>

            {/* Action Submit Button */}
            <div className="mt-4 pt-6 border-t border-outline-variant flex justify-center md:justify-end">
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={isLoading}
                    onClick={handleCareerSubmit}
                    className="w-full md:w-auto bg-primary hover:bg-on-primary-container text-on-primary font-bold px-10 py-4 rounded-xl uppercase tracking-widest shadow-[0_0_20px_rgba(0,242,255,0.4)] hover:shadow-[0_0_30px_rgba(0,242,255,0.6)] transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                    <span className="text-lg">
                        {isLoading ? t("games.maker.creating") : t("games.career.startCareer")}
                    </span>
                    <span className="material-symbols-outlined rtl:rotate-180">
                        arrow_forward
                    </span>
                </motion.button>
            </div>
        </div>


    );
}