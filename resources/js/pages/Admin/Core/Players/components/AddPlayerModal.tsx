import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useCreatePlayerMutation, useGetCountriesLookupQuery, useGetTeamsLookupQuery } from "@/store/apis";
import { showToast } from "@/utils/toast";
import { PlayerPosition, PlayerPreferredFoot, PlayerSubPosition } from "@/types";

interface AddPlayerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

export default function AddPlayerModal({ isOpen, onClose, onSuccess }: AddPlayerModalProps) {
    const { t } = useTranslation();
    const [formData, setFormData] = useState({
        name: "",
        fullname: "",
        position: 0,
        sub_position: 0,
        date_of_birth: "",
        height_cm: 0,
        weight_kg: 0,
        popularity: 0,
        rating: 0,
        market_value: 0,
        preferred_foot: 0,
        slug: "",
        api_id: 0,
        img_src: "",
        country_id: 0,
        current_team_id: 0,
        is_retired: false,
    });

    const { data: countries } = useGetCountriesLookupQuery({ query: "", limit: 100 });
    const { data: teams } = useGetTeamsLookupQuery({ query: "", limit: 100 });

    const [createPlayer, { isLoading }] = useCreatePlayerMutation();

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name.trim()) {
            showToast.error(t("admin.modals.validationError"), t("admin.players.nameRequired"));
            return;
        }

        try {
            await createPlayer({
                name: formData.name,
                fullname: formData.fullname,
                position: Number(formData.position),
                sub_position: Number(formData.sub_position),
                date_of_birth: formData.date_of_birth,
                height_cm: Number(formData.height_cm),
                weight_kg: Number(formData.weight_kg),
                popularity: Number(formData.popularity),
                rating: Number(formData.rating),
                market_value: Number(formData.market_value),
                preferred_foot: Number(formData.preferred_foot),
                slug: formData.slug,
                api_id: Number(formData.api_id),
                img_src: formData.img_src,
                country_id: Number(formData.country_id),
                current_team_id: Number(formData.current_team_id),
                is_retired: formData.is_retired,
            }).unwrap();

            showToast.success(t("admin.players.createdTitle"), t("admin.players.createdGenericDesc"));
            setFormData({ name: "", fullname: "", position: 0, sub_position: 0, date_of_birth: "", height_cm: 0, weight_kg: 0, popularity: 0, rating: 0, market_value: 0, preferred_foot: 0, slug: "", api_id: 0, img_src: "", country_id: 0, current_team_id: 0, is_retired: false });
            onSuccess?.();
            onClose();
        } catch (error: any) {
            showToast.error(t("admin.modals.creationFailed"), error.data?.message || t("admin.modals.systemError"));
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-md bg-gray-900 border border-white/10 rounded-xl shadow-2xl p-6 text-white animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center pb-4 border-b border-white/10">
                    <h3 className="text-lg font-semibold text-white">{t("admin.players.addTitle")}</h3>
                    <button
                        onClick={onClose}
                        className="text-white/40 hover:text-white transition-colors p-1"
                    >
                        <span className="material-symbols-outlined text-xl">close</span>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">
                                {t("admin.players.playerNameLabel")} <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                placeholder={t("admin.players.namePlaceholder")}
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none transition-colors"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.players.fullNameLabel")}</label>
                            <input
                                type="text"
                                required
                                value={formData.fullname}
                                onChange={(e) => setFormData({ ...formData, fullname: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">
                                {t("admin.players.positionLabel")} <span className="text-red-400">*</span>
                            </label>
                            <select
                                required
                                value={formData.position ?? ''}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        position: Number(e.target.value),
                                    })
                                }
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors [&>option]:bg-gray-900 [&>option]:text-white"
                            >
                                <option value="" disabled>
                                    {t("admin.players.selectPosition")}
                                </option>

                                {Object.entries(PlayerPosition)
                                    .filter(([key]) => isNaN(Number(key)))
                                    .map(([key, value]) => (
                                        <option key={value} value={value}>
                                            {t(`admin.modals.positions.${key}`, { defaultValue: key })}
                                        </option>
                                    ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">
                                {t("admin.players.subPositionLabel")} <span className="text-red-400">*</span>
                            </label>
                            <select
                                required
                                value={formData.sub_position ?? ''}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        sub_position: Number(e.target.value),
                                    })
                                }
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors [&>option]:bg-gray-900 [&>option]:text-white"
                            >
                                <option value="" disabled>
                                    {t("admin.players.selectSubPosition")}
                                </option>

                                {Object.entries(PlayerSubPosition)
                                    .filter(([key]) => isNaN(Number(key)))
                                    .map(([key, value]) => (
                                        <option key={value} value={value}>
                                            {t(`admin.modals.subPositions.${key}`, { defaultValue: key })}
                                        </option>
                                    ))}
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.players.dobLabel")}</label>
                            <input
                                type="date"
                                required
                                value={formData.date_of_birth}
                                onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.players.heightLabel")}</label>
                            <input
                                type="number"
                                required
                                value={formData.height_cm}
                                onChange={(e) => setFormData({ ...formData, height_cm: Number(e.target.value) })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors"
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.players.weightLabel")}</label>
                            <input
                                type="number"
                                required
                                value={formData.weight_kg}
                                onChange={(e) => setFormData({ ...formData, weight_kg: Number(e.target.value) })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.modals.popularity")}</label>
                            <input
                                type="number"
                                required
                                value={formData.popularity}
                                onChange={(e) => setFormData({ ...formData, popularity: Number(e.target.value) })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors"
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.players.ratingLabel")}</label>
                            <input
                                type="number"
                                required
                                value={formData.rating}
                                onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.players.marketValueLabel")}</label>
                            <input
                                type="number"
                                required
                                value={formData.market_value}
                                onChange={(e) => setFormData({ ...formData, market_value: Number(e.target.value) })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors"
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">
                                {t("admin.players.preferredFootLabel")} <span className="text-red-400">*</span>
                            </label>
                            <select
                                required
                                value={formData.preferred_foot ?? ''}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        preferred_foot: Number(e.target.value),
                                    })
                                }
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors [&>option]:bg-gray-900 [&>option]:text-white"
                            >
                                <option value="" disabled>
                                    {t("admin.players.selectPreferredFoot")}
                                </option>

                                {Object.entries(PlayerPreferredFoot)
                                    .filter(([key]) => isNaN(Number(key)))
                                    .map(([key, value]) => (
                                        <option key={value} value={value}>
                                            {t(`admin.modals.feet.${key}`, { defaultValue: key })}
                                        </option>
                                    ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.columns.slug")}</label>
                            <input
                                type="text"
                                required
                                value={formData.slug}
                                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors"
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.modals.apiId")}</label>
                            <input
                                type="number"
                                required
                                value={formData.api_id}
                                onChange={(e) => setFormData({ ...formData, api_id: Number(e.target.value) })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.modals.imageSource")}</label>
                            <input
                                type="text"
                                required
                                value={formData.img_src}
                                onChange={(e) => setFormData({ ...formData, img_src: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors"
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.modals.country")}</label>
                            <select
                                value={formData.country_id}
                                onChange={(e) => setFormData({ ...formData, country_id: Number(e.target.value) })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors [&>option]:bg-gray-900 [&>option]:text-white"
                            >
                                <option value="">{t("admin.modals.selectCountry")}</option>
                                {countries?.data.map((country) => (
                                    <option key={country.value} value={country.value}>
                                        {country.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.columns.currentClub")}</label>
                            <select
                                value={formData.current_team_id}
                                onChange={(e) => setFormData({ ...formData, current_team_id: Number(e.target.value) })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors [&>option]:bg-gray-900 [&>option]:text-white"
                            >
                                <option value="">{t("admin.modals.selectCurrentTeam")}</option>
                                {teams?.data.map((team) => (
                                    <option key={team.value} value={team.value}>
                                        {team.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                        <input
                            type="checkbox"
                            id="is_retired"
                            checked={formData.is_retired}
                            onChange={(e) => setFormData({ ...formData, is_retired: e.target.checked })}
                            className="w-4 h-4 text-cyan-500 bg-white/5 border-white/10 rounded focus:ring-cyan-500"
                        />
                        <label htmlFor="is_retired" className="text-sm font-medium text-white/70">
                            {t("admin.players.isRetiredLabel")}
                        </label>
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
                            {isLoading ? t("common.saving") : t("admin.players.createBtn")}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
