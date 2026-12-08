import React, { useState, useEffect } from "react";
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
            setValidationErrors("Team name is required.");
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
                showToast.success("Team Created", `${payload.name} has been added.`);
            } else if (initialData) {
                await updateTeam({ id: initialData.id, body: payload }).unwrap();
                showToast.success("Team Updated", `${payload.name} has been updated.`);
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
            entityLabel="Team"
            subtitle={
                mode === "edit" && initialData
                    ? `Updating #${initialData.id} · ${initialData.name}`
                    : "Register a football club or national team"
            }
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
            validationErrors={validationErrors}
            size="xl"
        >
            <FormSection title="Identity & Crest" icon="shield">
                <MediaPreviewField imageUrl={formData.img_src} alt={formData.name} fallbackIcon="shield">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                            <label className={formLabelClass}>
                                Team Name <span className="text-rose-400">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. Manchester City"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className={formInputClass}
                            />
                        </div>
                        <div>
                            <label className={formLabelClass}>Abbreviation</label>
                            <input
                                type="text"
                                placeholder="e.g. MCI"
                                value={formData.abbr}
                                onChange={(e) => setFormData({ ...formData, abbr: e.target.value })}
                                className={formInputClass}
                            />
                        </div>
                    </div>
                    <div>
                        <label className={formLabelClass}>Crest Image URL</label>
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

            <FormSection title="League & Classification" icon="emoji_events">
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
                        <label className={formLabelClass}>Current Competition</label>
                        <select
                            value={formData.current_competition_id || ""}
                            onChange={(e) =>
                                setFormData({ ...formData, current_competition_id: Number(e.target.value) })
                            }
                            className={formSelectClass}
                        >
                            <option value="">Select Competition</option>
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
                            Team Type <span className="text-rose-400">*</span>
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
                                        {key}
                                    </option>
                                ))}
                        </select>
                    </div>
                    <div>
                        <label className={formLabelClass}>Popularity</label>
                        <input
                            type="number"
                            value={formData.popularity}
                            onChange={(e) => setFormData({ ...formData, popularity: Number(e.target.value) })}
                            className={formInputClass}
                        />
                    </div>
                </div>
            </FormSection>

            <FormSection title="External Identifiers" icon="link">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label className={formLabelClass}>Scraper Slug</label>
                        <input
                            type="text"
                            placeholder="e.g. manchester-city-fc"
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
            </FormSection>
        </EntityFormModal>
    );
}
