import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
    useCreatePlayerMutation,
    useUpdatePlayerMutation,
    useGetCountriesLookupQuery,
    useGetTeamsLookupQuery,
} from "@/store/apis";
import { showToast } from "@/utils/toast";
import { Player, PlayerPosition, PlayerPreferredFoot, PlayerSubPosition } from "@/types";
import {
    EntityFormModal,
    FormSection,
    MediaPreviewField,
    formInputClass,
    formLabelClass,
    formSelectClass,
} from "@/components/ui/Modals/EntityFormModal";

interface PlayerFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    mode: "create" | "edit";
    initialData?: Player | null;
    onSuccess?: () => void;
}

const EMPTY_FORM = {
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
};

export default function PlayerFormModal({
    isOpen,
    onClose,
    mode,
    initialData,
    onSuccess,
}: PlayerFormModalProps) {
    const { t } = useTranslation();
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [validationErrors, setValidationErrors] = useState<Record<string, string[]> | string | null>(null);

    const { data: countries } = useGetCountriesLookupQuery({ query: "", limit: 1000 });
    const { data: teams } = useGetTeamsLookupQuery({ query: "", limit: 1000 });

    const [createPlayer, { isLoading: isCreating }] = useCreatePlayerMutation();
    const [updatePlayer, { isLoading: isUpdating }] = useUpdatePlayerMutation();

    const isSubmitting = isCreating || isUpdating;

    useEffect(() => {
        setValidationErrors(null);
        if (mode === "edit" && initialData) {
            setFormData({
                name: initialData.name || "",
                fullname: initialData.fullname || "",
                position: Number(initialData.position ?? 0),
                sub_position: Number(initialData.sub_position ?? 0),
                date_of_birth: initialData.date_of_birth
                    ? String(initialData.date_of_birth).slice(0, 10)
                    : "",
                height_cm: initialData.height_cm ?? 0,
                weight_kg: initialData.weight_kg ?? 0,
                popularity: initialData.popularity ?? 0,
                rating: initialData.rating ?? 0,
                market_value: initialData.market_value ?? 0,
                preferred_foot: Number(initialData.preferred_foot ?? 0),
                slug: initialData.slug || "",
                api_id: initialData.api_id ?? 0,
                img_src: initialData.img_src || "",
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
            setValidationErrors(t("admin.players.nameRequired"));
            return;
        }

        const payload = {
            name: formData.name.trim(),
            fullname: formData.fullname.trim(),
            position: Number(formData.position),
            sub_position: Number(formData.sub_position),
            date_of_birth: formData.date_of_birth || undefined,
            height_cm: Number(formData.height_cm),
            weight_kg: Number(formData.weight_kg),
            popularity: Number(formData.popularity),
            rating: Number(formData.rating),
            market_value: Number(formData.market_value),
            preferred_foot: Number(formData.preferred_foot),
            slug: formData.slug.trim(),
            api_id: Number(formData.api_id),
            img_src: formData.img_src.trim(),
            country_id: formData.country_id ? Number(formData.country_id) : undefined,
            current_team_id: formData.current_team_id ? Number(formData.current_team_id) : undefined,
            is_retired: Boolean(formData.is_retired),
        };

        try {
            if (mode === "create") {
                await createPlayer(payload as any).unwrap();
                showToast.success(t("admin.players.createdTitle"), t("admin.players.createdDesc", { name: payload.name }));
            } else if (initialData) {
                await updatePlayer({ id: initialData.id, body: payload as any }).unwrap();
                showToast.success(t("admin.players.updatedTitle"), t("admin.players.updatedDesc", { name: payload.name }));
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
            entityLabel={t("admin.players.entityLabel")}
            subtitle={
                mode === "edit" && initialData
                    ? t("admin.modals.updatingRecord", { id: initialData.id, name: initialData.name })
                    : t("admin.players.formSubtitle")
            }
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
            validationErrors={validationErrors}
            size="2xl"
        >
            <FormSection title={t("admin.modals.identityPhoto")} icon="person">
                <MediaPreviewField
                    imageUrl={formData.img_src}
                    alt={formData.name}
                    shape="circle"
                    fallbackIcon="person"
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className={formLabelClass}>
                                {t("admin.players.displayNameLabel")} <span className="text-rose-400">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                placeholder={t("admin.players.namePlaceholder")}
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className={formInputClass}
                            />
                        </div>
                        <div>
                            <label className={formLabelClass}>{t("admin.players.fullNameLabel")}</label>
                            <input
                                type="text"
                                placeholder={t("admin.players.fullNamePlaceholder")}
                                value={formData.fullname}
                                onChange={(e) => setFormData({ ...formData, fullname: e.target.value })}
                                className={formInputClass}
                            />
                        </div>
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

            <FormSection title={t("admin.modals.positionPhysical")} icon="directions_run">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                        <label className={formLabelClass}>{t("admin.players.positionLabel")}</label>
                        <select
                            value={formData.position ?? ""}
                            onChange={(e) => setFormData({ ...formData, position: Number(e.target.value) })}
                            className={formSelectClass}
                        >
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
                        <label className={formLabelClass}>{t("admin.players.subPositionLabel")}</label>
                        <select
                            value={formData.sub_position ?? ""}
                            onChange={(e) =>
                                setFormData({ ...formData, sub_position: Number(e.target.value) })
                            }
                            className={formSelectClass}
                        >
                            {Object.entries(PlayerSubPosition)
                                .filter(([key]) => isNaN(Number(key)))
                                .map(([key, value]) => (
                                    <option key={value} value={value}>
                                        {t(`admin.modals.subPositions.${key}`, { defaultValue: key })}
                                    </option>
                                ))}
                        </select>
                    </div>
                    <div>
                        <label className={formLabelClass}>{t("admin.players.preferredFootLabel")}</label>
                        <select
                            value={formData.preferred_foot ?? ""}
                            onChange={(e) =>
                                setFormData({ ...formData, preferred_foot: Number(e.target.value) })
                            }
                            className={formSelectClass}
                        >
                            {Object.entries(PlayerPreferredFoot)
                                .filter(([key]) => isNaN(Number(key)))
                                .map(([key, value]) => (
                                    <option key={value} value={value}>
                                        {t(`admin.modals.feet.${key}`, { defaultValue: key })}
                                    </option>
                                ))}
                        </select>
                    </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                        <label className={formLabelClass}>{t("admin.players.dobLabel")}</label>
                        <input
                            type="date"
                            value={formData.date_of_birth}
                            onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                            className={`${formInputClass} scheme-dark`}
                        />
                    </div>
                    <div>
                        <label className={formLabelClass}>{t("admin.players.heightLabel")}</label>
                        <input
                            type="number"
                            value={formData.height_cm}
                            onChange={(e) => setFormData({ ...formData, height_cm: Number(e.target.value) })}
                            className={formInputClass}
                        />
                    </div>
                    <div>
                        <label className={formLabelClass}>{t("admin.players.weightLabel")}</label>
                        <input
                            type="number"
                            value={formData.weight_kg}
                            onChange={(e) => setFormData({ ...formData, weight_kg: Number(e.target.value) })}
                            className={formInputClass}
                        />
                    </div>
                </div>
            </FormSection>

            <FormSection title={t("admin.modals.valuationIdentifiers")} icon="monitoring">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                        <label className={formLabelClass}>{t("admin.players.marketValueEurLabel")}</label>
                        <input
                            type="number"
                            value={formData.market_value}
                            onChange={(e) => setFormData({ ...formData, market_value: Number(e.target.value) })}
                            className={`${formInputClass} font-mono`}
                        />
                    </div>
                    <div>
                        <label className={formLabelClass}>{t("admin.players.eloRatingLabel")}</label>
                        <input
                            type="number"
                            value={formData.rating}
                            onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })}
                            className={`${formInputClass} font-mono`}
                        />
                    </div>
                    <div>
                        <label className={formLabelClass}>{t("admin.modals.popularity")}</label>
                        <input
                            type="number"
                            value={formData.popularity}
                            onChange={(e) => setFormData({ ...formData, popularity: Number(e.target.value) })}
                            className={`${formInputClass} font-mono`}
                        />
                    </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label className={formLabelClass}>{t("admin.modals.scraperSlug")}</label>
                        <input
                            type="text"
                            placeholder={t("admin.players.slugPlaceholder")}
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
                        <span className="text-xs font-semibold text-[#dae2fd]">{t("admin.players.retiredTitle")}</span>
                        <p className="text-[11px] text-slate-400">{t("admin.players.retiredDesc")}</p>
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
