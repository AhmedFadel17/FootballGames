import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useCreateCompetitionMutation, useGetCountriesLookupQuery } from "@/store/apis";
import { showToast } from "@/utils/toast";
import { CompetitionType } from "@/types";

interface AddCompetitionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

export default function AddCompetitionModal({ isOpen, onClose, onSuccess }: AddCompetitionModalProps) {
    const { t } = useTranslation();
    const [formData, setFormData] = useState({
        name: "",
        abbr: "",
        img_src: "",
        tier: 1,
        popularity: 0,
        type: 1,
        founded_year: 2022,
        is_active: true,
        country_id: 1,
        slug: "",
        api_id: 0,
    });

    const [createCompetition, { isLoading }] = useCreateCompetitionMutation();
    const { data: countries } = useGetCountriesLookupQuery({ query: '', limit: 1000 });

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name.trim()) {
            showToast.error(t("admin.modals.validationError"), t("admin.competitions.nameRequired"));
            return;
        }

        try {
            await createCompetition({
                name: formData.name,
                abbr: formData.abbr,
                img_src: formData.img_src,
                tier: Number(formData.tier),
                popularity: Number(formData.popularity),
                type: Number(formData.type),
                founded_year: Number(formData.founded_year),
                is_active: Boolean(formData.is_active),
                country_id: Number(formData.country_id),
                slug: formData.slug,
                api_id: Number(formData.api_id),
            }).unwrap();

            showToast.success(t("admin.competitions.createdTitle"), t("admin.competitions.createdGenericDesc"));
            setFormData({ name: "", abbr: "", img_src: "", tier: 1, popularity: 0, type: 1, founded_year: 2022, is_active: true, country_id: 1, slug: "", api_id: 0 });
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
                    <h3 className="text-lg font-semibold text-white">{t("admin.competitions.addTitle")}</h3>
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
                            {t("admin.competitions.nameLabel")} <span className="text-red-400">*</span>
                        </label>
                        <input
                            type="text"
                            required
                            placeholder={t("admin.competitions.namePlaceholder")}
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none transition-colors"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.modals.abbreviation")}</label>
                            <input
                                type="text"
                                required
                                value={formData.abbr}
                                onChange={(e) => setFormData({ ...formData, abbr: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">
                                {t("admin.competitions.typeLabel")} <span className="text-red-400">*</span>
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

                                {Object.entries(CompetitionType)
                                    .filter(([key]) => isNaN(Number(key)))
                                    .map(([key, value]) => (
                                        <option key={value} value={value}>
                                            {t(`admin.modals.competitionTypes.${key}`, { defaultValue: key })}
                                        </option>
                                    ))}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.modals.imageUrl")}</label>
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
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.competitions.tierLabel")}</label>
                            <input
                                type="number"
                                required
                                value={formData.tier}
                                onChange={(e) => setFormData({ ...formData, tier: Number(e.target.value) })}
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
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.competitions.foundedYearLabel")}</label>
                            <input
                                type="number"
                                required
                                value={formData.founded_year}
                                onChange={(e) => setFormData({ ...formData, founded_year: Number(e.target.value) })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors"
                            />
                        </div>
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
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.modals.apiId")}</label>
                            <input
                                type="number"
                                required
                                value={formData.api_id}
                                onChange={(e) => setFormData({ ...formData, api_id: Number(e.target.value) })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors"
                            />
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
                            {isLoading ? t("common.saving") : t("admin.competitions.createBtn")}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
