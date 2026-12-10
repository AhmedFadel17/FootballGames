import React, { useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";

export type ModalSize = "sm" | "md" | "lg" | "xl" | "2xl" | "4xl" | "full";

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: React.ReactNode;
    subtitle?: string;
    badge?: string;
    badgeVariant?: "cyan" | "purple" | "emerald";
    icon?: React.ReactNode;
    children: React.ReactNode;
    footer?: React.ReactNode;
    size?: ModalSize;
    closeOnOverlayClick?: boolean;
    closeOnEsc?: boolean;
    showCloseButton?: boolean;
    className?: string;
}

const sizeClasses: Record<ModalSize, string> = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
    "2xl": "max-w-2xl",
    "4xl": "max-w-4xl",
    full: "max-w-[95vw] h-[90vh]",
};

const badgeVariantClasses: Record<NonNullable<ModalProps["badgeVariant"]>, string> = {
    cyan: "bg-[#4cd7f6]/15 text-[#4cd7f6] border-[#4cd7f6]/30",
    purple: "bg-purple-500/15 text-[#ddb7ff] border-purple-400/30",
    emerald: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
};

export default function Modal({
    isOpen,
    onClose,
    title,
    subtitle,
    badge,
    badgeVariant = "cyan",
    icon,
    children,
    footer,
    size = "md",
    closeOnOverlayClick = true,
    closeOnEsc = true,
    showCloseButton = true,
    className = "",
}: ModalProps) {
    const { t } = useTranslation();
    const handleKeyDown = useCallback(
        (event: KeyboardEvent) => {
            if (closeOnEsc && event.key === "Escape") {
                onClose();
            }
        },
        [closeOnEsc, onClose]
    );

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = "hidden";
            window.addEventListener("keydown", handleKeyDown);
        } else {
            document.body.style.overflow = "unset";
        }

        return () => {
            document.body.style.overflow = "unset";
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen, handleKeyDown]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            {/* Dimmed Backdrop */}
            <div
                className="fixed inset-0 bg-[#060e20]/80 backdrop-blur-md transition-opacity duration-200"
                onClick={closeOnOverlayClick ? onClose : undefined}
                aria-hidden="true"
            />

            {/* Elevated Glass Modal Container */}
            <div
                className={`relative w-full ${sizeClasses[size]} max-h-[90vh] bg-[#131b2e]/95 border border-white/[0.08] rounded-2xl shadow-[0_32px_80px_rgba(6,14,32,0.85)] backdrop-blur-2xl flex flex-col z-10 overflow-hidden ${className}`}
                role="dialog"
                aria-modal="true"
            >
                {/* Top subtle gradient accent */}
                <div className="h-[2px] w-full bg-gradient-to-r from-[#ddb7ff]/60 via-[#4cd7f6]/70 to-transparent" />

                {/* Modal Header */}
                {(title || showCloseButton) && (
                    <div className="flex items-start justify-between gap-4 px-6 py-5 bg-[#171f33]/60 border-b border-white/[0.06]">
                        <div className="flex items-start gap-3.5 min-w-0">
                            {icon && (
                                <div className="w-10 h-10 rounded-xl bg-[#222a3d] border border-white/[0.08] flex items-center justify-center shrink-0 overflow-hidden">
                                    {icon}
                                </div>
                            )}
                            <div className="min-w-0">
                                <div className="flex items-center gap-2.5 flex-wrap">
                                    {typeof title === "string" ? (
                                        <h3 className="text-base font-bold text-[#dae2fd] tracking-tight truncate">
                                            {title}
                                        </h3>
                                    ) : (
                                        title
                                    )}
                                    {badge && (
                                        <span
                                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${badgeVariantClasses[badgeVariant]}`}
                                        >
                                            {badge}
                                        </span>
                                    )}
                                </div>
                                {subtitle && (
                                    <p className="text-xs text-slate-400 mt-1 truncate">{subtitle}</p>
                                )}
                            </div>
                        </div>

                        {showCloseButton && (
                            <button
                                onClick={onClose}
                                type="button"
                                className="text-slate-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.06] rounded-xl p-1.5 transition-colors focus:outline-none cursor-pointer shrink-0"
                                aria-label={t("common.close")}
                            >
                                <span className="material-symbols-outlined text-[18px] leading-none block">
                                    close
                                </span>
                            </button>
                        )}
                    </div>
                )}

                {/* Modal Body */}
                <div className="px-6 py-5 flex-1 overflow-y-auto custom-scrollbar text-[#dae2fd] text-sm">
                    {children}
                </div>

                {/* Modal Footer */}
                {footer && (
                    <div className="px-6 py-4 border-t border-white/[0.06] bg-[#0b1326]/60 flex items-center justify-end gap-3">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
