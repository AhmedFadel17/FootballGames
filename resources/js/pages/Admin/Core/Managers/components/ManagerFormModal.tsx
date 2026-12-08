import React, { useState, useEffect } from "react";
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
            setValidationErrors("Manager name is required.");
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
                showToast.success("Manager Created", `${payload.name} has been added.`);
            } else if (initialData) {
                await updateManager({ id: initialData.id, body: payload }).unwrap();
                showToast.success("Manager Updated", `${payload.name} has been updated.`);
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
            entityLabel="Manager"
            subtitle={
                mode === "edit" && initialData
                    ? `Updating #${initialData.id} · ${initialData.name}`
                    : "Register a football head coach or manager"
            }
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
            validationErrors={validationErrors}
            size="lg"
        >
            <FormSection title="Identity & Portrait" icon="person">
                <MediaPreviewField
                    imageUrl={formData.img_src}
                    alt={formData.name}
                    shape="circle"
                    fallbackIcon="person"
                >
                    <div>
                        <label className={formLabelClass}>
                            Manager Name <span className="text-rose-400">*</span>
                        </label>
                        <input
                            type="text"
                            required
                            placeholder="e.g. Pep Guardiola"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className={formInputClass}
                        />
                    </div>
                    <div>
                        <label className={formLabelClass}>Portrait Image URL</label>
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

            <FormSection title="Club & Nationality" icon="public">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label className={formLabelClass}>Country</label>
                        <select
                            value={formData.country_id || ""}
                            onChange={(e) => setFormData({ ...formData, country_id: Number(e.target.value) })}
                            className={formSelectClass}
                        >
                            <option value="">Select Country</option>
                            {countries?.data.map((country) => (
                                <option key={country.value} value={country.value}>
                                    {country.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className={formLabelClass}>Current Club</label>
                        <select
                            value={formData.current_team_id || ""}
                            onChange={(e) =>
                                setFormData({ ...formData, current_team_id: Number(e.target.value) })
                            }
                            className={formSelectClass}
                        >
                            <option value="">Select Current Club</option>
                            {teams?.data.map((team) => (
                                <option key={team.value} value={team.value}>
                                    {team.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </FormSection>

            <FormSection title="External Identifiers & Status" icon="link">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                        <label className={formLabelClass}>Popularity</label>
                        <input
                            type="number"
                            value={formData.popularity}
                            onChange={(e) => setFormData({ ...formData, popularity: Number(e.target.value) })}
                            className={formInputClass}
                        />
                    </div>
                    <div>
                        <label className={formLabelClass}>Scraper Slug</label>
                        <input
                            type="text"
                            value={formData.slug}
                            onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                            className={`${formInputClass} font-mono`}
                        />
                    </div>
                    <div>
                        <label className={formLabelClass}>API ID</label>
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
                        <span className="text-xs font-semibold text-[#dae2fd]">Retired Manager</span>
                        <p className="text-[11px] text-slate-400">Mark as no longer actively coaching</p>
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
                                formData.is_retired ? "translate-x-5" : "translate-x-0"
                            }`}
                        />
                    </button>
                </div>
            </FormSection>
        </EntityFormModal>
    );
}
