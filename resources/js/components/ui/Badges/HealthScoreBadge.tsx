import React from "react";
import { EntityHealthStatus } from "@/types";

interface HealthScoreBadgeProps {
    score?: number;
    status?: EntityHealthStatus;
    lastSyncedAt?: string | null;
    compact?: boolean;
}

const STATUS_META: Record<
    EntityHealthStatus,
    { label: string; ring: string; pill: string; icon: string }
> = {
    up_to_date: {
        label: "Up to Date",
        ring: "#34d399",
        pill: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
        icon: "check_circle",
    },
    needs_refresh: {
        label: "Needs Refresh",
        ring: "#fbbf24",
        pill: "bg-amber-500/15 text-amber-300 border-amber-500/30",
        icon: "schedule",
    },
    stale: {
        label: "Stale",
        ring: "#fb7185",
        pill: "bg-rose-500/15 text-rose-300 border-rose-500/30",
        icon: "warning",
    },
    missing: {
        label: "Missing",
        ring: "#64748b",
        pill: "bg-slate-500/15 text-slate-400 border-slate-500/25",
        icon: "help_outline",
    },
};

export const HEALTH_STATUS_FILTER_OPTIONS = [
    { label: "All Health States", value: "all" },
    { label: "Up to Date", value: "up_to_date" },
    { label: "Needs Refresh", value: "needs_refresh" },
    { label: "Stale (>30d)", value: "stale" },
    { label: "Missing Data", value: "missing" },
];

export const HealthScoreBadge: React.FC<HealthScoreBadgeProps> = ({
    score = 0,
    status = "missing",
    lastSyncedAt,
    compact = false,
}) => {
    const clamped = Math.max(0, Math.min(100, Math.round(score)));
    const meta = STATUS_META[status] ?? STATUS_META.missing;

    const radius = 14;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference - (clamped / 100) * circumference;

    const syncHint = lastSyncedAt
        ? `Last updated: ${new Date(lastSyncedAt).toLocaleDateString()}`
        : "Never synced";

    return (
        <div
            className="inline-flex items-center gap-2.5"
            title={`${clamped}% complete · ${meta.label} · ${syncHint}`}
        >
            {/* Circular Progress Ring */}
            <div className="relative w-9 h-9 flex items-center justify-center shrink-0">
                <svg className="w-9 h-9 -rotate-90" viewBox="0 0 36 36">
                    <circle
                        cx="18"
                        cy="18"
                        r={radius}
                        fill="none"
                        stroke="rgba(255,255,255,0.08)"
                        strokeWidth="3"
                    />
                    <circle
                        cx="18"
                        cy="18"
                        r={radius}
                        fill="none"
                        stroke={meta.ring}
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={dashOffset}
                        className="transition-all duration-500"
                    />
                </svg>
                <span className="absolute text-[10px] font-bold font-mono text-[#dae2fd]">
                    {clamped}%
                </span>
            </div>

            {!compact && (
                <div className="flex flex-col items-start gap-0.5">
                    <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border whitespace-nowrap ${meta.pill}`}
                    >
                        <span className="material-symbols-outlined text-[12px] leading-none">
                            {meta.icon}
                        </span>
                        {meta.label}
                    </span>
                    {lastSyncedAt && (
                        <span className="text-[10px] text-slate-500 pl-0.5 whitespace-nowrap">
                            {new Date(lastSyncedAt).toLocaleDateString()}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
};

export default HealthScoreBadge;
