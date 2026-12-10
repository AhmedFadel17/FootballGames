import React from "react";
import { useTranslation } from "react-i18next";
import Modal, { ModalSize } from "./index";

export const formLabelClass =
    "block text-[11px] font-semibold text-slate-300 mb-1.5 tracking-wide";

export const formInputClass =
    "w-full bg-[#060e20]/65 border border-white/[0.08] focus:border-[#4cd7f6]/50 focus:ring-2 focus:ring-[#4cd7f6]/15 rounded-xl px-3.5 py-2.5 text-xs text-[#dae2fd] placeholder-slate-500 focus:outline-none transition-all";

export const formSelectClass =
    "w-full bg-[#060e20]/65 border border-white/[0.08] focus:border-[#4cd7f6]/50 focus:ring-2 focus:ring-[#4cd7f6]/15 rounded-xl px-3.5 py-2.5 text-xs text-[#dae2fd] focus:outline-none transition-all [&>option]:bg-[#131b2e] [&>option]:text-[#dae2fd]";

interface FormSectionProps {
    title: string;
    icon?: string;
    children: React.ReactNode;
}

export const FormSection: React.FC<FormSectionProps> = ({ title, icon, children }) => (
    <div className="rounded-xl bg-[#171f33]/55 border border-white/[0.05] p-4 space-y-3.5">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-slate-400">
            {icon && (
                <span className="material-symbols-outlined text-[15px] text-[#4cd7f6]">
                    {icon}
                </span>
            )}
            <span>{title}</span>
        </div>
        {children}
    </div>
);

interface MediaPreviewFieldProps {
    imageUrl?: string;
    alt?: string;
    shape?: "circle" | "rounded";
    fallbackIcon?: string;
    children: React.ReactNode;
}

export const MediaPreviewField: React.FC<MediaPreviewFieldProps> = ({
    imageUrl,
    alt,
    shape = "rounded",
    fallbackIcon = "image",
    children,
}) => {
    const { t } = useTranslation();
    const [imgError, setImgError] = React.useState(false);

    React.useEffect(() => {
        setImgError(false);
    }, [imageUrl]);

    return (
        <div className="flex items-start gap-4">
            <div
                className={`w-16 h-16 shrink-0 bg-[#060e20]/80 border border-white/[0.08] flex items-center justify-center overflow-hidden ${
                    shape === "circle" ? "rounded-full" : "rounded-2xl"
                }`}
            >
                {imageUrl && !imgError ? (
                    <img
                        src={imageUrl}
                        alt={alt ?? t("common.preview")}
                        onError={() => setImgError(true)}
                        className="w-full h-full object-contain p-1.5"
                    />
                ) : (
                    <span className="material-symbols-outlined text-2xl text-slate-600">
                        {fallbackIcon}
                    </span>
                )}
            </div>
            <div className="flex-1 space-y-3 min-w-0">{children}</div>
        </div>
    );
};

interface EntityFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    mode: "create" | "edit";
    entityLabel: string;
    subtitle?: string;
    isSubmitting?: boolean;
    onSubmit: (e: React.FormEvent) => void;
    validationErrors?: Record<string, string[]> | string | null;
    size?: ModalSize;
    children: React.ReactNode;
}

export const EntityFormModal: React.FC<EntityFormModalProps> = ({
    isOpen,
    onClose,
    mode,
    entityLabel,
    subtitle,
    isSubmitting = false,
    onSubmit,
    validationErrors,
    size = "xl",
    children,
}) => {
    const { t } = useTranslation();
    const formId = `entity-form-${entityLabel.toLowerCase().replace(/\s+/g, "-")}`;

    const errorMessages = React.useMemo(() => {
        if (!validationErrors) return [];
        if (typeof validationErrors === "string") return [validationErrors];
        return Object.values(validationErrors).flat().filter(Boolean);
    }, [validationErrors]);

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            size={size}
            title={
                mode === "create"
                    ? t("common.addNewEntity", { entity: entityLabel })
                    : t("common.editEntity", { entity: entityLabel })
            }
            subtitle={subtitle}
            badge={mode === "create" ? t("common.createMode") : t("common.editMode")}
            badgeVariant={mode === "create" ? "cyan" : "purple"}
            icon={
                <span className="material-symbols-outlined text-[20px] text-[#4cd7f6]">
                    {mode === "create" ? "add_circle" : "edit_square"}
                </span>
            }
            footer={
                <>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] rounded-xl transition-all disabled:opacity-40 cursor-pointer"
                    >
                        {t("common.cancel")}
                    </button>
                    <button
                        type="submit"
                        form={formId}
                        disabled={isSubmitting}
                        className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-[#003640] bg-gradient-to-r from-[#4cd7f6] to-[#38bdf8] hover:brightness-110 rounded-xl shadow-[0_0_24px_rgba(76,215,246,0.28)] transition-all disabled:opacity-50 cursor-pointer"
                    >
                        {isSubmitting && (
                            <span className="material-symbols-outlined text-sm animate-spin">sync</span>
                        )}
                        {isSubmitting
                            ? t("common.saving")
                            : mode === "create"
                            ? t("common.createEntity", { entity: entityLabel })
                            : t("common.saveChanges")}
                    </button>
                </>
            }
        >
            <form id={formId} onSubmit={onSubmit} className="space-y-4">
                {errorMessages.length > 0 && (
                    <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3.5 text-xs text-rose-200 space-y-1">
                        <div className="flex items-center gap-1.5 font-bold text-rose-300">
                            <span className="material-symbols-outlined text-sm">error</span>
                            <span>{t("common.fixErrors")}</span>
                        </div>
                        <ul className="list-disc list-inside space-y-0.5 text-[11px] text-rose-200/90">
                            {errorMessages.map((msg, idx) => (
                                <li key={idx}>{msg}</li>
                            ))}
                        </ul>
                    </div>
                )}
                {children}
            </form>
        </Modal>
    );
};

export default EntityFormModal;
