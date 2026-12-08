import React, { useState, useEffect } from "react";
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
            setValidationErrors("Player name is required.");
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
                showToast.success("Player Created", `${payload.name} has been added.`);
            } else if (initialData) {
                await updatePlayer({ id: initialData.id, body: payload as any }).unwrap();
                showToast.success("Player Updated", `${payload.name} has been updated.`);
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
            entityLabel="Player"
            subtitle={
                mode === "edit" && initialData
                    ? `Updating #${initialData.id} · ${initialData.name}`
                    : "Create a player profile with biographical and valuation metadata"
            }
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
            validationErrors={validationErrors}
            size="2xl"
        >
            <FormSection title="Identity & Photo" icon="person">
                <MediaPreviewField
                    imageUrl={formData.img_src}
                    alt={formData.name}
                    shape="circle"
                    fallbackIcon="person"
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className={formLabelClass}>
                                Display Name <span className="text-rose-400">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. Erling Haaland"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className={formInputClass}
                            />
                        </div>
                        <div>
                            <label className={formLabelClass}>Full Name</label>
                            <input
                                type="text"
                                placeholder="e.g. Erling Braut Haaland"
                                value={formData.fullname}
                                onChange={(e) => setFormData({ ...formData, fullname: e.target.value })}
                                className={formInputClass}
                            />
                        </div>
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

            <FormSection title="Position & Physical" icon="directions_run">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                        <label className={formLabelClass}>Position</label>
                        <select
                            value={formData.position ?? ""}
                            onChange={(e) => setFormData({ ...formData, position: Number(e.target.value) })}
                            className={formSelectClass}
                        >
                            {Object.entries(PlayerPosition)
                                .filter(([key]) => isNaN(Number(key)))
                                .map(([key, value]) => (
                                    <option key={value} value={value}>
                                        {key}
                                    </option>
                                ))}
                        </select>
                    </div>
                    <div>
                        <label className={formLabelClass}>Sub Position</label>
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
                                        {key}
                                    </option>
                                ))}
                        </select>
                    </div>
                    <div>
                        <label className={formLabelClass}>Preferred Foot</label>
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
                                        {key}
                                    </option>
                                ))}
                        </select>
                    </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                        <label className={formLabelClass}>Date of Birth</label>
                        <input
                            type="date"
                            value={formData.date_of_birth}
                            onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                            className={`${formInputClass} scheme-dark`}
                        />
                    </div>
                    <div>
                        <label className={formLabelClass}>Height (cm)</label>
                        <input
                            type="number"
                            value={formData.height_cm}
                            onChange={(e) => setFormData({ ...formData, height_cm: Number(e.target.value) })}
                            className={formInputClass}
                        />
                    </div>
                    <div>
                        <label className={formLabelClass}>Weight (kg)</label>
                        <input
                            type="number"
                            value={formData.weight_kg}
                            onChange={(e) => setFormData({ ...formData, weight_kg: Number(e.target.value) })}
                            className={formInputClass}
                        />
                    </div>
                </div>
            </FormSection>

            <FormSection title="Valuation & External Identifiers" icon="monitoring">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                        <label className={formLabelClass}>Market Value (€)</label>
                        <input
                            type="number"
                            value={formData.market_value}
                            onChange={(e) => setFormData({ ...formData, market_value: Number(e.target.value) })}
                            className={`${formInputClass} font-mono`}
                        />
                    </div>
                    <div>
                        <label className={formLabelClass}>ELO Rating</label>
                        <input
                            type="number"
                            value={formData.rating}
                            onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })}
                            className={`${formInputClass} font-mono`}
                        />
                    </div>
                    <div>
                        <label className={formLabelClass}>Popularity</label>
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
                        <label className={formLabelClass}>Scraper Slug</label>
                        <input
                            type="text"
                            placeholder="e.g. e-haaland-326208"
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
                        <span className="text-xs font-semibold text-[#dae2fd]">Retired Player</span>
                        <p className="text-[11px] text-slate-400">Exclude from active squad filters</p>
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
