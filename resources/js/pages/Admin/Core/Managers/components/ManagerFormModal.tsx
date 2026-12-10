import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
    useCreateManagerMutation,
    useUpdateManagerMutation,
    useGetCountriesLookupQuery,
    useGetTeamsLookupQuery,
} from "@/store/apis";
import { showToast } from "@/utils/toast";
import { Manager } from "@/types";
import {
    EntityFormModal,
    FormSection,
    MediaPreviewField,
    formInputClass,
    formLabelClass,
    formSelectClass,
} from "@/components/ui/Modals/EntityFormModal";

interface ManagerFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    mode: "create" | "edit";
    initialData?: Manager | null;
    onSuccess?: () => void;
}

const EMPTY_FORM = {
    name: "",
    popularity: 0,
    img_src: "",
    slug: "",
    api_id: 0,
    country_id: 0,
    current_team_id: 0,
    is_retired: false,
};

export default function ManagerFormModal({
    isOpen,
    onClose,
    mode,
    initialData,
    onSuccess,
}: ManagerFormModalProps) {
    const { t } = useTranslation();
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [validationErrors, setValidationErrors] = useState<Record<string, string[]> | string | null>(null);

    const { data: countries } = useGetCountriesLookupQuery({ query: "", limit: 1000 });
    const { data: teams } = useGetTeamsLookupQuery({ query: "", limit: 1000 });

    const [createManager, { isLoading: isCreating }] = useCreateManagerMutation();
    const [updateManager, { isLoading: isUpdating }] = useUpdateManagerMutation();

    const isSubmitting = isCreating || isUpdating;

    useEffect(() => {
        setValidationErrors(null);
        if (mode === "edit" && initialData) {
            setFormData({
                name: initialData.name || "",
                popularity: initialData.popularity ?? 0,
                img_src: initialData.img_src || "",
                slug: initialData.slug || "",
                api_id: initialData.api_id ?? 0,
                country_id: initialData.country_id ?? 0,
                current_team_id: initialData.current_team_id ?? 0,
                is_retired: Boolean(initialData.is_retired),
            });
        } else {
            setFormData(EMPTY_FORM);
        }
    }, [mode, initialData, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setValidationErrors(null);

        if (!formData.name.trim()) {
            setValidationErrors(t("admin.managers.nameRequired"));
            return;
        }

        const payload = {
            name: formData.name.trim(),
            popularity: Number(formData.popularity),
            img_src: formData.img_src.trim(),
            slug: formData.slug.trim(),
            api_id: Number(formData.api_id),
            country_id: formData.country_id ? Number(formData.country_id) : undefined,
            current_team_id: formData.current_team_id ? Number(formData.current_team_id) : undefined,
            is_retired: Boolean(formData.is_retired),
        };

        try {
            if (mode === "create") {
                await createManager(payload as any).unwrap();
                showToast.success(t("admin.managers.createdTitle"), t("admin.managers.createdDesc", { name: payload.name }));
            } else if (initialData) {
                await updateManager({ id: initialData.id, body: payload }).unwrap();
                showToast.success(t("admin.managers.updatedTitle"), t("admin.managers.updatedDesc", { name: payload.name }));
            }
            onSuccess?.();
            onClose();
        } catch (error: any) {
            setValidationErrors(error?.data?.errors || error?.data?.message || t("admin.modals.systemError"));
            showToast.error(
                mode === "create" ? t("admin.modals.creationFailed") : t("admin.modals.updateFailed"),
                error?.data?.message || t("admin.modals.checkFormFields")
            );
        }
    };

    return (
        <EntityFormModal
            isOpen={isOpen}
            onClose={onClose}
            mode={mode}
            entityLabel={t("admin.managers.entityLabel")}
            subtitle={
                mode === "edit" && initialData
                    ? t("admin.modals.updatingRecord", { id: initialData.id, name: initialData.name })
                    : t("admin.managers.formSubtitle")
            }
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
            validationErrors={validationErrors}
            size="lg"
        >
            <FormSection title={t("admin.modals.identityPortrait")} icon="person">
                <MediaPreviewField
                    imageUrl={formData.img_src}
                    alt={formData.name}
                    shape="circle"
                    fallbackIcon="person"
                >
                    <div>
                        <label className={formLabelClass}>
                            {t("admin.managers.nameLabel")} <span className="text-rose-400">*</span>
                        </label>
                        <input
                            type="text"
                            required
                            placeholder={t("admin.managers.namePlaceholder")}
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className={formInputClass}
                        />
                    </div>
                    <div>
                        <label className={formLabelClass}>{t("admin.modals.portraitImageUrl")}</label>
                        <input
                            type="text"
                            placeholder="https://..."
                            value={formData.img_src}
                            onChange={(e) => setFormData({ ...formData, img_src: e.target.value })}
                            className={formInputClass}
                        />
                    </div>
                </MediaPreviewField>
            </FormSection>

            <FormSection title={t("admin.modals.clubNationality")} icon="public">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label className={formLabelClass}>{t("admin.modals.country")}</label>
                        <select
                            value={formData.country_id || ""}
                            onChange={(e) => setFormData({ ...formData, country_id: Number(e.target.value) })}
                            className={formSelectClass}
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
                        <label className={formLabelClass}>{t("admin.columns.currentClub")}</label>
                        <select
                            value={formData.current_team_id || ""}
                            onChange={(e) =>
                                setFormData({ ...formData, current_team_id: Number(e.target.value) })
                            }
                            className={formSelectClass}
                        >
                            <option value="">{t("admin.modals.selectCurrentClub")}</option>
                            {teams?.data.map((team) => (
                                <option key={team.value} value={team.value}>
                                    {team.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </FormSection>

            <FormSection title={t("admin.modals.externalIdentifiersStatus")} icon="link">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                        <label className={formLabelClass}>{t("admin.modals.popularity")}</label>
                        <input
                            type="number"
                            value={formData.popularity}
                            onChange={(e) => setFormData({ ...formData, popularity: Number(e.target.value) })}
                            className={formInputClass}
                        />
                    </div>
                    <div>
                        <label className={formLabelClass}>{t("admin.modals.scraperSlug")}</label>
                        <input
                            type="text"
                            value={formData.slug}
                            onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                            className={`${formInputClass} font-mono`}
                        />
                    </div>
                    <div>
                        <label className={formLabelClass}>{t("admin.modals.apiId")}</label>
                        <input
                            type="number"
                            value={formData.api_id}
                            onChange={(e) => setFormData({ ...formData, api_id: Number(e.target.value) })}
                            className={`${formInputClass} font-mono`}
                        />
                    </div>
                </div>
                <div className="flex items-center justify-between pt-1">
                    <div>
                        <span className="text-xs font-semibold text-[#dae2fd]">{t("admin.managers.retiredTitle")}</span>
                        <p className="text-[11px] text-slate-400">{t("admin.managers.retiredDesc")}</p>
                    </div>
                    <button
                        type="button"
                        role="switch"
                        aria-checked={formData.is_retired}
                        onClick={() => setFormData({ ...formData, is_retired: !formData.is_retired })}
                        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${
                            formData.is_retired ? "bg-amber-500" : "bg-white/10"
                        }`}
                    >
                        <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                                formData.is_retired ? "translate-x-5 rtl:-translate-x-5" : "translate-x-0"
                            }`}
                        />
                    </button>
                </div>
            </FormSection>
        </EntityFormModal>
    );
}
