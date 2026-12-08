import React from "react";

export interface CoverageItem {
    icon: string;
    label: string;
    accent?: "cyan" | "purple" | "emerald" | "amber" | "muted";
    title?: string;
}

interface CoverageMetricCellProps {
    items: CoverageItem[];
}

const ACCENT_MAP: Record<NonNullable<CoverageItem["accent"]>, string> = {
    cyan: "text-[#4cd7f6]",
    purple: "text-[#ddb7ff]",
    emerald: "text-emerald-400",
    amber: "text-amber-400",
    muted: "text-slate-500",
};

export const CoverageMetricCell: React.FC<CoverageMetricCellProps> = ({ items }) => {
    return (
        <div className="flex flex-col gap-1">
            {items.map((item, idx) => (
                <div
                    key={idx}
                    title={item.title || item.label}
                    className="inline-flex items-center gap-1.5 text-[11px] text-slate-300 whitespace-nowrap"
                >
                    <span
                        className={`material-symbols-outlined text-[14px] leading-none ${
                            ACCENT_MAP[item.accent || "cyan"]
                        }`}
                    >
                        {item.icon}
                    </span>
                    <span className={item.accent === "muted" ? "text-slate-500" : "font-medium"}>
                        {item.label}
                    </span>
                </div>
            ))}
        </div>
    );
};

export default CoverageMetricCell;
