import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useCreateSeasonMutation, useUpdateSeasonMutation } from "@/store/apis";
import { showToast } from "@/utils/toast";
import { Season } from "@/types";
import {
    EntityFormModal,
    FormSection,
    formInputClass,
    formLabelClass,
} from "@/components/ui/Modals/EntityFormModal";

interface SeasonFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    mode: "create" | "edit";
    initialData?: Season | null;
    onSuccess?: () => void;
}

export default function SeasonFormModal({
    isOpen,
    onClose,
    mode,
    initialData,
    onSuccess,
}: SeasonFormModalProps) {
    const { t } = useTranslation();
    const currentYear = new Date().getFullYear();
    const [formData, setFormData] = useState({
        name: "",
        start_year: currentYear,
        end_year: currentYear + 1,
    });
    const [validationErrors, setValidationErrors] = useState<Record<string, string[]> | string | null>(null);

    const [createSeason, { isLoading: isCreating }] = useCreateSeasonMutation();
    const [updateSeason, { isLoading: isUpdating }] = useUpdateSeasonMutation();

    const isSubmitting = isCreating || isUpdating;

    useEffect(() => {
        setValidationErrors(null);
        if (mode === "edit" && initialData) {
            setFormData({
                name: initialData.name || "",
                start_year: initialData.start_year ?? currentYear,
                end_year: initialData.end_year ?? currentYear + 1,
            });
        } else {
            setFormData({
                name: "",
                start_year: currentYear,
                end_year: currentYear + 1,
            });
        }
    }, [mode, initialData, isOpen, currentYear]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setValidationErrors(null);

        if (!formData.name.trim()) {
            setValidationErrors(t("admin.seasons.nameRequired"));
            return;
        }
        if (Number(formData.start_year) > Number(formData.end_year)) {
            setValidationErrors(t("admin.seasons.yearRangeError"));
            return;
        }

        const payload = {
            name: formData.name.trim(),
            start_year: Number(formData.start_year),
            end_year: Number(formData.end_year),
        };

        try {
            if (mode === "create") {
                await createSeason(payload).unwrap();
                showToast.success(t("admin.seasons.createdTitle"), t("admin.seasons.createdDesc", { name: payload.name }));
            } else if (initialData) {
                await updateSeason({ id: initialData.id, body: payload }).unwrap();
                showToast.success(t("admin.seasons.updatedTitle"), t("admin.seasons.updatedDesc", { name: payload.name }));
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
            entityLabel={t("admin.seasons.entityLabel")}
            subtitle={
                mode === "edit" && initialData
                    ? t("admin.modals.updatingRecord", { id: initialData.id, name: initialData.name })
                    : t("admin.seasons.formSubtitle")
            }
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
            validationErrors={validationErrors}
            size="md"
        >
            <FormSection title={t("admin.seasons.sectionDetails")} icon="calendar_month">
                <div>
                    <label className={formLabelClass}>
                        {t("admin.seasons.nameLabel")} <span className="text-rose-400">*</span>
                    </label>
                    <input
                        type="text"
                        required
                        placeholder={t("admin.seasons.namePlaceholder")}
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className={formInputClass}
                    />
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className={formLabelClass}>{t("admin.seasons.startYearLabel")}</label>
                        <input
                            type="number"
                            required
                            value={formData.start_year}
                            onChange={(e) => setFormData({ ...formData, start_year: Number(e.target.value) })}
                            className={`${formInputClass} font-mono`}
                        />
                    </div>
                    <div>
                        <label className={formLabelClass}>{t("admin.seasons.endYearLabel")}</label>
                        <input
                            type="number"
                            required
                            value={formData.end_year}
                            onChange={(e) => setFormData({ ...formData, end_year: Number(e.target.value) })}
                            className={`${formInputClass} font-mono`}
                        />
                    </div>
                </div>
            </FormSection>
        </EntityFormModal>
    );
}
