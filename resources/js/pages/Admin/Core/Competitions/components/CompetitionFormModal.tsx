import React, { useState, useEffect } from "react";
import {
    useCreateCompetitionMutation,
    useUpdateCompetitionMutation,
    useGetCountriesLookupQuery,
} from "@/store/apis";
import { showToast } from "@/utils/toast";
import { Competition, CompetitionType } from "@/types";
import {
    EntityFormModal,
    FormSection,
    MediaPreviewField,
    formInputClass,
    formLabelClass,
    formSelectClass,
} from "@/components/ui/Modals/EntityFormModal";

interface CompetitionFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    mode: "create" | "edit";
    initialData?: Competition | null;
    onSuccess?: () => void;
}

const EMPTY_FORM = {
    name: "",
    abbr: "",
    img_src: "",
    tier: 1,
    popularity: 0,
    type: 1,
    founded_year: new Date().getFullYear(),
    is_active: true,
    country_id: 1,
    slug: "",
    api_id: 0,
};

export default function CompetitionFormModal({
    isOpen,
    onClose,
    mode,
    initialData,
    onSuccess,
}: CompetitionFormModalProps) {
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [validationErrors, setValidationErrors] = useState<Record<string, string[]> | string | null>(null);

    const [createCompetition, { isLoading: isCreating }] = useCreateCompetitionMutation();
    const [updateCompetition, { isLoading: isUpdating }] = useUpdateCompetitionMutation();
    const { data: countries } = useGetCountriesLookupQuery({ query: "", limit: 1000 });

    const isSubmitting = isCreating || isUpdating;

    useEffect(() => {
        setValidationErrors(null);
        if (mode === "edit" && initialData) {
            setFormData({
                name: initialData.name || "",
                abbr: initialData.abbr || "",
                img_src: initialData.img_src || "",
                tier: initialData.tier ?? 1,
                popularity: initialData.popularity ?? 0,
                type: Number(initialData.type ?? 1),
                founded_year: initialData.founded_year ?? new Date().getFullYear(),
                is_active: Boolean(initialData.is_active),
                country_id: initialData.country_id ?? 1,
                slug: initialData.slug || "",
                api_id: initialData.api_id ?? 0,
            });
        } else {
            setFormData(EMPTY_FORM);
        }
    }, [mode, initialData, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setValidationErrors(null);

        if (!formData.name.trim()) {
            setValidationErrors("Competition name is required.");
            return;
        }

        const payload = {
            name: formData.name.trim(),
            abbr: formData.abbr.trim(),
            img_src: formData.img_src.trim(),
            tier: Number(formData.tier),
            popularity: Number(formData.popularity),
            type: Number(formData.type),
            founded_year: Number(formData.founded_year),
            is_active: Boolean(formData.is_active),
            country_id: Number(formData.country_id),
            slug: formData.slug.trim(),
            api_id: Number(formData.api_id),
        };

        try {
            if (mode === "create") {
                await createCompetition(payload).unwrap();
                showToast.success("Competition Created", `${payload.name} has been added.`);
            } else if (initialData) {
                await updateCompetition({ id: initialData.id, body: payload }).unwrap();
                showToast.success("Competition Updated", `${payload.name} has been updated.`);
            }
            onSuccess?.();
            onClose();
        } catch (error: any) {
            const apiErrors = error?.data?.errors || error?.data?.message || "A system error occurred.";
            setValidationErrors(apiErrors);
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
            entityLabel="Competition"
            subtitle={
                mode === "edit" && initialData
                    ? `Updating #${initialData.id} · ${initialData.name}`
                    : "Add a league, cup, or tournament to the catalog"
            }
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
            validationErrors={validationErrors}
            size="xl"
        >
            <FormSection title="Identity & Media" icon="badge">
                <MediaPreviewField
                    imageUrl={formData.img_src}
                    alt={formData.name}
                    fallbackIcon="emoji_events"
                >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                            <label className={formLabelClass}>
                                Competition Name <span className="text-rose-400">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. Premier League"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className={formInputClass}
                            />
                        </div>
                        <div>
                            <label className={formLabelClass}>Abbreviation</label>
                            <input
                                type="text"
                                placeholder="e.g. EPL"
                                value={formData.abbr}
                                onChange={(e) => setFormData({ ...formData, abbr: e.target.value })}
                                className={formInputClass}
                            />
                        </div>
                    </div>
                    <div>
                        <label className={formLabelClass}>Logo Image URL</label>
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

            <FormSection title="Classification" icon="category">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label className={formLabelClass}>Country</label>
                        <select
                            value={formData.country_id}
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
                        <label className={formLabelClass}>
                            Type <span className="text-rose-400">*</span>
                        </label>
                        <select
                            required
                            value={formData.type ?? ""}
                            onChange={(e) => setFormData({ ...formData, type: Number(e.target.value) })}
                            className={formSelectClass}
                        >
                            {Object.entries(CompetitionType)
                                .filter(([key]) => isNaN(Number(key)))
                                .map(([key, value]) => (
                                    <option key={value} value={value}>
                                        {key}
                                    </option>
                                ))}
                        </select>
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                    <div>
                        <label className={formLabelClass}>Tier</label>
                        <input
                            type="number"
                            value={formData.tier}
                            onChange={(e) => setFormData({ ...formData, tier: Number(e.target.value) })}
                            className={formInputClass}
                        />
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
                    <div>
                        <label className={formLabelClass}>Founded Year</label>
                        <input
                            type="number"
                            value={formData.founded_year}
                            onChange={(e) => setFormData({ ...formData, founded_year: Number(e.target.value) })}
                            className={formInputClass}
                        />
                    </div>
                </div>
            </FormSection>

            <FormSection title="External Identifiers & Status" icon="link">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label className={formLabelClass}>Scraper Slug</label>
                        <input
                            type="text"
                            placeholder="e.g. premier_league"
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
                        <span className="text-xs font-semibold text-[#dae2fd]">Active Competition</span>
                        <p className="text-[11px] text-slate-400">Include in games and active scraping schedules</p>
                    </div>
                    <button
                        type="button"
                        role="switch"
                        aria-checked={formData.is_active}
                        onClick={() => setFormData({ ...formData, is_active: !formData.is_active })}
                        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${
                            formData.is_active ? "bg-[#4cd7f6]" : "bg-white/10"
                        }`}
                    >
                        <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                                formData.is_active ? "translate-x-5" : "translate-x-0"
                            }`}
                        />
                    </button>
                </div>
            </FormSection>
        </EntityFormModal>
    );
}
