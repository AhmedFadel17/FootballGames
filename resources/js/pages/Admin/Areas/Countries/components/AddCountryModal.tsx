import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useCreateCountryMutation } from "@/store/apis";
import { showToast } from "@/utils/toast";

interface AddCountryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

export default function AddCountryModal({ isOpen, onClose, onSuccess }: AddCountryModalProps) {
    const { t } = useTranslation();
    const [formData, setFormData] = useState({
        name: "",
        code: "",
        popularity: 0,
        continent_id: 0,
        is_federation: false,
        img_src: "",
    });

    const [createCountry, { isLoading }] = useCreateCountryMutation();

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name.trim()) {
            showToast.error(t("admin.modals.validationError"), t("admin.countries.nameRequired"));
            return;
        }

        try {
            await createCountry({
                name: formData.name,
                code: formData.code,
                popularity: Number(formData.popularity),
                continent_id: Number(formData.continent_id),
                is_federation: formData.is_federation,
                img_src: formData.img_src,
            }).unwrap();

            showToast.success(t("admin.countries.createdTitle"), t("admin.countries.createdDesc"));
            setFormData({ name: "", code: "", popularity: 0, continent_id: 0, is_federation: false, img_src: "" });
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
                    <h3 className="text-lg font-semibold text-white">{t("admin.countries.addTitle")}</h3>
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
                                {t("admin.countries.nameLabel")} <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                placeholder={t("admin.countries.namePlaceholder")}
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none transition-colors"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">
                                {t("admin.countries.codeLabel")} <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                placeholder={t("admin.countries.codePlaceholder")}
                                value={formData.code}
                                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none transition-colors"
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.columns.popularity")}</label>
                            <input
                                type="number"
                                required
                                min={0}
                                max={100}
                                value={formData.popularity}
                                onChange={(e) => setFormData({ ...formData, popularity: Number(e.target.value) })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.countries.continentLabel")}</label>
                            <select
                                required
                                value={formData.continent_id}
                                onChange={(e) => setFormData({ ...formData, continent_id: Number(e.target.value) })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors [&>option]:bg-gray-900 [&>option]:text-white"
                            >
                                <option value="">{t("admin.modals.selectContinent")}</option>
                                <option value="1">{t("admin.continents.names.asia")}</option>
                                <option value="2">{t("admin.continents.names.africa")}</option>
                                <option value="3">{t("admin.continents.names.europe")}</option>
                                <option value="4">{t("admin.continents.names.northAmerica")}</option>
                                <option value="5">{t("admin.continents.names.southAmerica")}</option>
                                <option value="6">{t("admin.continents.names.oceania")}</option>
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.countries.isFederationLabel")}</label>
                            <input
                                type="checkbox"
                                checked={formData.is_federation}
                                onChange={(e) => setFormData({ ...formData, is_federation: e.target.checked })}
                                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-white/70 mb-1.5">{t("admin.modals.imageSource")}</label>
                            <input
                                type="text"
                                value={formData.img_src}
                                onChange={(e) => setFormData({ ...formData, img_src: e.target.value })}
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
                            {isLoading ? t("common.saving") : t("admin.countries.createBtn")}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
