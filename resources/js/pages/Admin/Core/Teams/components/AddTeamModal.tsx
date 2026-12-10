import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useCreateTeamMutation, useGetCountriesLookupQuery, useGetCompetitionsLookupQuery } from "@/store/apis";
import { showToast } from "@/utils/toast";
import { TeamType } from "@/types";

interface AddTeamModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

export default function AddTeamModal({ isOpen, onClose, onSuccess }: AddTeamModalProps) {
    const { t } = useTranslation();
    const [formData, setFormData] = useState({
        name: "",
        slug: "",
        abbr: "",
        popularity: 0,
        api_id: 0,
        img_src: "",
        country_id: 0,
        current_competition_id: 0,
        type: 0,
    });
    const { data: countries } = useGetCountriesLookupQuery({ query: '', limit: 1000 });
    const { data: competitions } = useGetCompetitionsLookupQuery({ query: '', limit: 1000 });

    const [createTeam, { isLoading }] = useCreateTeamMutation();

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name.trim()) {
            showToast.error(t("admin.modals.validationError"), t("admin.teams.nameRequired"));
            return;
        }

        try {
            await createTeam({
                name: formData.name,
                slug: formData.slug,
                abbr: formData.abbr,
                popularity: Number(formData.popularity),
                api_id: Number(formData.api_id),
                img_src: formData.img_src,
                country_id: Number(formData.country_id),
                current_competition_id: Number(formData.current_competition_id),
                type: Number(formData.type),
            }).unwrap();

            showToast.success(t("admin.teams.createdTitle"), t("admin.teams.createdGenericDesc"));
            setFormData({ name: "", slug: "", abbr: "", popularity: 0, api_id: 0, img_src: "", country_id: 0, current_competition_id: 0, type: 0 });
            onSuccess?.();
            onClose();
        } catch (error: any) {
            showToast.error(t("admin.modals.creationFailed"), error.data?.message || t("admin.modals.systemError"));
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-md bg-gray-900 border border-white/10 rounded-xl shadow-2xl p-6 text-white animate-in fade-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center pb-4 border-b border-white/10">
                    <h3 className="text-lg font-semibold text-white">{t("admin.teams.addTitle")}</h3>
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
                            {t("admin.teams.nameLabel")} <span className="text-red-400">*</span>
                        </label>
                        <input
                            type="text"
                            required
                            placeholder={t("admin.teams.namePlaceholder")}
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none transition-colors"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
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
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.modals.abbreviation")}</label>
                            <input
                                type="text"
                                required
                                placeholder={t("admin.teams.abbrPlaceholder")}
                                value={formData.abbr}
                                onChange={(e) => setFormData({ ...formData, abbr: e.target.value })}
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
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.teams.currentCompetitionLabel")}</label>
                            <select
                                value={formData.current_competition_id}
                                onChange={(e) => setFormData({ ...formData, current_competition_id: Number(e.target.value) })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors [&>option]:bg-gray-900 [&>option]:text-white"
                            >
                                <option value="">{t("admin.modals.selectCompetition")}</option>
                                {competitions?.data.map((competition) => (
                                    <option key={competition.value} value={competition.value}>
                                        {competition.label}
                                    </option>
                                ))}
                            </select>
                        </div>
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

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.modals.popularity")}</label>
                            <input
                                type="number"
                                required
                                placeholder="100"
                                value={formData.popularity}
                                onChange={(e) => setFormData({ ...formData, popularity: Number(e.target.value) })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.modals.apiId")}</label>
                            <input
                                type="number"
                                placeholder="123"
                                value={formData.api_id}
                                onChange={(e) => setFormData({ ...formData, api_id: Number(e.target.value) })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-white/70 mb-1.5">
                            {t("admin.teams.teamTypeLabel")} <span className="text-red-400">*</span>
                        </label>
                        <select
                            required
                            value={formData.type ?? ''}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    type: Number(e.target.value),
                                })
                            }
                            className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors [&>option]:bg-gray-900 [&>option]:text-white"
                        >
                            <option value="" disabled>
                                {t("admin.modals.selectType")}
                            </option>

                            {Object.entries(TeamType)
                                .filter(([key]) => isNaN(Number(key)))
                                .map(([key, value]) => (
                                    <option key={value} value={value}>
                                        {t(`admin.modals.teamTypes.${key.toUpperCase()}`, { defaultValue: key })}
                                    </option>
                                ))}
                        </select>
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
                            {isLoading ? t("common.saving") : t("admin.teams.createBtn")}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
