import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
    useCreateTeamMutation,
    useUpdateTeamMutation,
    useGetCountriesLookupQuery,
    useGetCompetitionsLookupQuery,
} from "@/store/apis";
import { showToast } from "@/utils/toast";
import { Team, TeamType } from "@/types";
import {
    EntityFormModal,
    FormSection,
    MediaPreviewField,
    formInputClass,
    formLabelClass,
    formSelectClass,
} from "@/components/ui/Modals/EntityFormModal";

interface TeamFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    mode: "create" | "edit";
    initialData?: Team | null;
    onSuccess?: () => void;
}

const EMPTY_FORM = {
    name: "",
    slug: "",
    abbr: "",
    popularity: 0,
    api_id: 0,
    img_src: "",
    country_id: 0,
    current_competition_id: 0,
    type: 0,
};

export default function TeamFormModal({
    isOpen,
    onClose,
    mode,
    initialData,
    onSuccess,
}: TeamFormModalProps) {
    const { t } = useTranslation();
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [validationErrors, setValidationErrors] = useState<Record<string, string[]> | string | null>(null);

    const { data: countries } = useGetCountriesLookupQuery({ query: "", limit: 1000 });
    const { data: competitions } = useGetCompetitionsLookupQuery({ query: "", limit: 1000 });

    const [createTeam, { isLoading: isCreating }] = useCreateTeamMutation();
    const [updateTeam, { isLoading: isUpdating }] = useUpdateTeamMutation();

    const isSubmitting = isCreating || isUpdating;

    useEffect(() => {
        setValidationErrors(null);
        if (mode === "edit" && initialData) {
            setFormData({
                name: initialData.name || "",
                slug: initialData.slug || "",
                abbr: initialData.abbr || "",
                popularity: initialData.popularity ?? 0,
                api_id: initialData.api_id ?? 0,
                img_src: initialData.img_src || "",
                country_id: initialData.country_id ?? 0,
                current_competition_id: initialData.current_competition_id ?? 0,
                type: Number(initialData.type ?? 0),
            });
        } else {
            setFormData(EMPTY_FORM);
        }
    }, [mode, initialData, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setValidationErrors(null);

        if (!formData.name.trim()) {
            setValidationErrors(t("admin.teams.nameRequired"));
            return;
        }

        const payload = {
            name: formData.name.trim(),
            slug: formData.slug.trim(),
            abbr: formData.abbr.trim(),
            popularity: Number(formData.popularity),
            api_id: Number(formData.api_id),
            img_src: formData.img_src.trim(),
            country_id: formData.country_id ? Number(formData.country_id) : undefined,
            current_competition_id: formData.current_competition_id
                ? Number(formData.current_competition_id)
                : undefined,
            type: Number(formData.type),
        };

        try {
            if (mode === "create") {
                await createTeam(payload as any).unwrap();
                showToast.success(t("admin.teams.createdTitle"), t("admin.teams.createdDesc", { name: payload.name }));
            } else if (initialData) {
                await updateTeam({ id: initialData.id, body: payload }).unwrap();
                showToast.success(t("admin.teams.updatedTitle"), t("admin.teams.updatedDesc", { name: payload.name }));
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
            entityLabel={t("admin.teams.entityLabel")}
            subtitle={
                mode === "edit" && initialData
                    ? t("admin.modals.updatingRecord", { id: initialData.id, name: initialData.name })
                    : t("admin.teams.formSubtitle")
            }
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
            validationErrors={validationErrors}
            size="xl"
        >
            <FormSection title={t("admin.modals.identityCrest")} icon="shield">
                <MediaPreviewField imageUrl={formData.img_src} alt={formData.name} fallbackIcon="shield">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                            <label className={formLabelClass}>
                                {t("admin.teams.nameLabel")} <span className="text-rose-400">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                placeholder={t("admin.teams.namePlaceholder")}
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className={formInputClass}
                            />
                        </div>
                        <div>
                            <label className={formLabelClass}>{t("admin.modals.abbreviation")}</label>
                            <input
                                type="text"
                                placeholder={t("admin.teams.abbrPlaceholder")}
                                value={formData.abbr}
                                onChange={(e) => setFormData({ ...formData, abbr: e.target.value })}
                                className={formInputClass}
                            />
                        </div>
                    </div>
                    <div>
                        <label className={formLabelClass}>{t("admin.modals.crestImageUrl")}</label>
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

            <FormSection title={t("admin.modals.leagueClassification")} icon="emoji_events">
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
                        <label className={formLabelClass}>{t("admin.teams.currentCompetitionLabel")}</label>
                        <select
                            value={formData.current_competition_id || ""}
                            onChange={(e) =>
                                setFormData({ ...formData, current_competition_id: Number(e.target.value) })
                            }
                            className={formSelectClass}
                        >
                            <option value="">{t("admin.modals.selectCompetition")}</option>
                            {competitions?.data.map((comp) => (
                                <option key={comp.value} value={comp.value}>
                                    {comp.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className={formLabelClass}>
                            {t("admin.teams.teamTypeLabel")} <span className="text-rose-400">*</span>
                        </label>
                        <select
                            required
                            value={formData.type ?? ""}
                            onChange={(e) => setFormData({ ...formData, type: Number(e.target.value) })}
                            className={formSelectClass}
                        >
                            {Object.entries(TeamType)
                                .filter(([key]) => isNaN(Number(key)))
                                .map(([key, value]) => (
                                    <option key={value} value={value}>
                                        {t(`admin.modals.teamTypes.${key.toUpperCase()}`, { defaultValue: key })}
                                    </option>
                                ))}
                        </select>
                    </div>
                    <div>
                        <label className={formLabelClass}>{t("admin.modals.popularity")}</label>
                        <input
                            type="number"
                            value={formData.popularity}
                            onChange={(e) => setFormData({ ...formData, popularity: Number(e.target.value) })}
                            className={formInputClass}
                        />
                    </div>
                </div>
            </FormSection>

            <FormSection title={t("admin.modals.externalIdentifiers")} icon="link">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label className={formLabelClass}>{t("admin.modals.scraperSlug")}</label>
                        <input
                            type="text"
                            placeholder={t("admin.teams.slugPlaceholder")}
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
            </FormSection>
        </EntityFormModal>
    );
}
