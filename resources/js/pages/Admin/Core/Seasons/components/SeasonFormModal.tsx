import React, { useState, useEffect } from "react";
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
            setValidationErrors("Season name is required.");
            return;
        }
        if (Number(formData.start_year) > Number(formData.end_year)) {
            setValidationErrors("Start year cannot be greater than end year.");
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
                showToast.success("Season Created", `${payload.name} has been added.`);
            } else if (initialData) {
                await updateSeason({ id: initialData.id, body: payload }).unwrap();
                showToast.success("Season Updated", `${payload.name} has been updated.`);
            }
            onSuccess?.();
            onClose();
        } catch (error: any) {
            setValidationErrors(error?.data?.errors || error?.data?.message || "A system error occurred.");
            showToast.error(
                mode === "create" ? "Creation Failed" : "Update Failed",
                error?.data?.message || "Please check the form fields."
            );
        }
    };

    return (
        <EntityFormModal
            isOpen={isOpen}
            onClose={onClose}
            mode={mode}
            entityLabel="Season"
            subtitle={
                mode === "edit" && initialData
                    ? `Updating #${initialData.id} · ${initialData.name}`
                    : "Define a football season span"
            }
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
            validationErrors={validationErrors}
            size="md"
        >
            <FormSection title="Season Details" icon="calendar_month">
                <div>
                    <label className={formLabelClass}>
                        Season Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                        type="text"
                        required
                        placeholder="e.g. 2025/2026"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className={formInputClass}
                    />
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className={formLabelClass}>Start Year</label>
                        <input
                            type="number"
                            required
                            value={formData.start_year}
                            onChange={(e) => setFormData({ ...formData, start_year: Number(e.target.value) })}
                            className={`${formInputClass} font-mono`}
                        />
                    </div>
                    <div>
                        <label className={formLabelClass}>End Year</label>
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
