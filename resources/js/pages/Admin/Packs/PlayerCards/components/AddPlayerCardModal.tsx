import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useCreatePlayerCardMutation, useGetPlayersLookupQuery, useGetEventsLookupQuery } from "@/store/apis";
import { showToast } from "@/utils/toast";
import { CardRarity } from "@/types";

interface AddPlayerCardModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

export default function AddPlayerCardModal({ isOpen, onClose, onSuccess }: AddPlayerCardModalProps) {
    const { t } = useTranslation();
    const [formData, setFormData] = useState({
        player_id: "" as string | number,
        event_id: "" as string | number,
        rating: 75,
        rarity: CardRarity.COMMON,
        position: "",
        img_src: "",
        is_packable: true,
    });

    const [playerQuery, setPlayerQuery] = useState("");
    const [eventQuery, setEventQuery] = useState("");

    const { data: playersData, isLoading: isLoadingPlayers } = useGetPlayersLookupQuery(
        { query: playerQuery, limit: 15 },
        { skip: !isOpen }
    );

    const { data: eventsData, isLoading: isLoadingEvents } = useGetEventsLookupQuery(
        { query: eventQuery, limit: 15 },
        { skip: !isOpen }
    );

    const [createPlayerCard, { isLoading }] = useCreatePlayerCardMutation();

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.player_id) {
            showToast.error(t("admin.packsAdmin.shared.validationErrorTitle"), t("admin.playerCards.playerRequired"));
            return;
        }
        if (!formData.event_id) {
            showToast.error(t("admin.packsAdmin.shared.validationErrorTitle"), t("admin.playerCards.eventRequired"));
            return;
        }

        try {
            await createPlayerCard({
                player_id: Number(formData.player_id),
                event_id: Number(formData.event_id),
                rating: Number(formData.rating) || 75,
                rarity: Number(formData.rarity),
                position: formData.position.trim() || undefined,
                img_src: formData.img_src.trim() || undefined,
                is_packable: formData.is_packable,
            }).unwrap();

            showToast.success(t("admin.playerCards.toastCreatedTitle"), t("admin.playerCards.toastCreatedMsg"));
            setFormData({
                player_id: "",
                event_id: "",
                rating: 75,
                rarity: CardRarity.COMMON,
                position: "",
                img_src: "",
                is_packable: true,
            });
            onSuccess?.();
            onClose();
        } catch (error: any) {
            showToast.error(t("admin.packsAdmin.shared.createFailedTitle"), error.data?.message || t("admin.packsAdmin.shared.systemError"));
        }
    };

    const players = playersData?.data || [];
    const events = eventsData?.data || [];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-lg bg-gray-900 border border-white/10 rounded-xl shadow-2xl p-6 text-white animate-in fade-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center pb-4 border-b border-white/10">
                    <h3 className="text-lg font-semibold text-white">{t("admin.playerCards.modal.title")}</h3>
                    <button
                        onClick={onClose}
                        className="text-white/40 hover:text-white transition-colors p-1"
                    >
                        <span className="material-symbols-outlined text-xl">close</span>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-white/70 mb-1.5">
                            {t("admin.playerCards.modal.selectPlayer")} <span className="text-red-400">*</span>
                        </label>
                        <div className="space-y-1.5">
                            <input
                                type="text"
                                placeholder={t("admin.playerCards.modal.searchPlayerPlaceholder")}
                                value={playerQuery}
                                onChange={(e) => setPlayerQuery(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-cyan-500/50 mb-1"
                            />
                            <select
                                required
                                value={formData.player_id}
                                onChange={(e) => setFormData({ ...formData, player_id: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors [&>option]:bg-gray-900 [&>option]:text-white"
                            >
                                <option value="" disabled>
                                    {isLoadingPlayers ? t("admin.playerCards.modal.searchingPlayers") : t("admin.playerCards.modal.selectPlayerPlaceholder")}
                                </option>
                                {players.map((item: any) => (
                                    <option key={item.id} value={item.id}>
                                        {item.name || item.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-white/70 mb-1.5">
                            {t("admin.playerCards.modal.cardEventTheme")} <span className="text-red-400">*</span>
                        </label>
                        <div className="space-y-1.5">
                            <input
                                type="text"
                                placeholder={t("admin.playerCards.modal.searchEventPlaceholder")}
                                value={eventQuery}
                                onChange={(e) => setEventQuery(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-cyan-500/50 mb-1"
                            />
                            <select
                                required
                                value={formData.event_id}
                                onChange={(e) => setFormData({ ...formData, event_id: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors [&>option]:bg-gray-900 [&>option]:text-white"
                            >
                                <option value="" disabled>
                                    {isLoadingEvents ? t("admin.playerCards.modal.searchingEvents") : t("admin.playerCards.modal.selectEventPlaceholder")}
                                </option>
                                {events.map((evt: any) => (
                                    <option key={evt.id} value={evt.id}>
                                        {evt.name || evt.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">
                                {t("admin.playerCards.modal.ratingOvr")} <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="number"
                                required
                                min="1"
                                max="99"
                                value={formData.rating}
                                onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors font-bold text-cyan-400"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">
                                {t("admin.packsAdmin.shared.rarity")} <span className="text-red-400">*</span>
                            </label>
                            <select
                                value={formData.rarity}
                                onChange={(e) => setFormData({ ...formData, rarity: Number(e.target.value) })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors [&>option]:bg-gray-900 [&>option]:text-white"
                            >
                                {Object.entries(CardRarity)
                                    .filter(([key]) => isNaN(Number(key)))
                                    .map(([key, value]) => (
                                        <option key={value} value={value}>
                                            {t(`admin.packsAdmin.rarities.${key}`, { defaultValue: key })}
                                        </option>
                                    ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">
                                {t("admin.playerCards.modal.position")}
                            </label>
                            <input
                                type="text"
                                dir="ltr"
                                placeholder={t("admin.playerCards.modal.positionPlaceholder")}
                                value={formData.position}
                                onChange={(e) => setFormData({ ...formData, position: e.target.value.toUpperCase() })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors font-mono uppercase"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 items-center">
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">
                                {t("admin.playerCards.modal.cardArtUrl")}
                            </label>
                            <input
                                type="text"
                                dir="ltr"
                                placeholder={t("admin.playerCards.modal.cardArtUrlPlaceholder")}
                                value={formData.img_src}
                                onChange={(e) => setFormData({ ...formData, img_src: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none transition-colors"
                            />
                        </div>
                        <div className="flex items-center gap-2 pt-5">
                            <input
                                type="checkbox"
                                id="is_packable"
                                checked={formData.is_packable}
                                onChange={(e) => setFormData({ ...formData, is_packable: e.target.checked })}
                                className="w-4 h-4 text-cyan-500 bg-white/5 border-white/10 rounded focus:ring-cyan-500"
                            />
                            <label htmlFor="is_packable" className="text-sm font-medium text-white/70 cursor-pointer">
                                {t("admin.playerCards.modal.packableLabel")}
                            </label>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                            className="px-4 py-2 text-xs font-medium text-white/70 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
                        >
                            {t("common.cancel")}
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="px-4 py-2 text-xs font-medium text-black bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50"
                        >
                            {isLoading ? t("common.saving") : t("admin.playerCards.modal.submit")}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
