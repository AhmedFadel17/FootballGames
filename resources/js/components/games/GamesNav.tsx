import { motion } from "framer-motion";
import { LayoutGrid, RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";

interface GamesNavProps {
    onPlayAgain: () => void;
    onExploreGames: () => void;
}
export default function GamesNav({ onPlayAgain, onExploreGames }: GamesNavProps) {
    const { t } = useTranslation();

    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="flex flex-col sm:flex-row w-full gap-3 pt-2"
        >
            <button
                type="button"
                onClick={() => onExploreGames()}
                className="flex-1 py-3 px-4 rounded-xl border border-outline-variant/60 hover:border-outline text-on-surface font-bold text-sm uppercase tracking-wider hover:bg-surface-container-high transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
                <LayoutGrid className="w-4 h-4" />
                <span>{t("common.resultModal.exploreGames")}</span>
            </button>

            <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                    onPlayAgain();
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-400 via-primary to-orange-500 text-slate-950 font-black text-sm uppercase tracking-wider hover:brightness-110 shadow-lg shadow-primary/25 transition-all flex items-center justify-center gap-2 cursor-pointer border border-amber-200/40"
            >
                <RotateCcw className="w-4 h-4 stroke-[2.5]" />
                <span>{t("common.resultModal.playAgain")}</span>
            </motion.button>
        </motion.div>
    );
}
