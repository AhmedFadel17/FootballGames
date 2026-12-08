import { TableColumn, TableAction } from "@/components/ui/Tables/GenericTable";
import HealthScoreBadge from "@/components/ui/Badges/HealthScoreBadge";
import CoverageMetricCell from "@/components/ui/Tables/CoverageMetricCell";
import { Competition, CompetitionType } from "@/types";
import { Link } from "react-router-dom";

const formatCompetitionType = (type?: CompetitionType) => {
    if (type == null || !CompetitionType[type]) return "Unknown";
    return String(CompetitionType[type])
        .replace(/_/g, " ")
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase());
};

export const getCompetitionTableColumns = (): TableColumn<Competition>[] => [
    {
        key: "name",
        header: "Competition",
        label: "Competition",
        align: "left",
        sortable: true,
        locked: true,
        render: (comp) => (
            <div className="flex items-center gap-3 min-w-[210px]">
                <div className="w-10 h-10 rounded-xl bg-[#060e20]/70 border border-white/[0.08] flex items-center justify-center shrink-0 overflow-hidden p-1.5">
                    {comp.img_src ? (
                        <img
                            src={comp.img_src}
                            alt={comp.name}
                            className="w-full h-full object-contain"
                        />
                    ) : (
                        <span className="material-symbols-outlined text-slate-500 text-lg">
                            emoji_events
                        </span>
                    )}
                </div>
                <div className="min-w-0">
                    <Link
                        to={`/dashboard/admin/competitions/${comp.id}`}
                        className="font-bold text-[#dae2fd] hover:text-[#4cd7f6] transition-colors block truncate text-xs"
                    >
                        {comp.name}
                    </Link>
                    <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-slate-400">
                        {comp.country?.img_src && (
                            <img
                                src={comp.country.img_src}
                                alt={comp.country.name}
                                className="w-4 h-2.5 object-cover rounded-[2px] shrink-0"
                            />
                        )}
                        <span className="truncate">
                            {comp.country?.name || "International"}
                        </span>
                        {comp.abbr && (
                            <>
                                <span className="text-slate-600">·</span>
                                <span className="font-mono text-[10px] uppercase text-slate-300">
                                    {comp.abbr}
                                </span>
                            </>
                        )}
                    </div>
                </div>
            </div>
        ),
    },
    {
        key: "type",
        header: "Type & Tier",
        label: "Type & Tier",
        align: "left",
        sortable: true,
        render: (comp) => (
            <div className="flex flex-col items-start gap-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-200 whitespace-nowrap">
                    <span className="material-symbols-outlined text-[14px] text-[#ddb7ff]">
                        emoji_events
                    </span>
                    {formatCompetitionType(comp.type)}
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#222a3d] text-[#4cd7f6] border border-[#4cd7f6]/20">
                    Tier {comp.tier ?? "-"}
                </span>
            </div>
        ),
    },
    {
        key: "coverage",
        header: "Coverage",
        label: "Coverage",
        align: "left",
        render: (comp) => {
            const seasons = comp.seasons_count ?? 0;
            const range =
                seasons > 0 && comp.min_season_year && comp.max_season_year
                    ? ` (${comp.min_season_year}–${comp.max_season_year})`
                    : "";
            return (
                <CoverageMetricCell
                    items={[
                        {
                            icon: "calendar_month",
                            label: seasons > 0 ? `${seasons} yrs${range}` : "No seasons scraped",
                            accent: seasons > 0 ? "cyan" : "muted",
                        },
                        {
                            icon: "shield",
                            label: `${comp.teams_count ?? 0} teams`,
                            accent: (comp.teams_count ?? 0) > 0 ? "purple" : "muted",
                        },
                    ]}
                />
            );
        },
    },
    {
        key: "health",
        header: "Health",
        label: "Health",
        align: "left",
        render: (comp) => (
            <HealthScoreBadge
                score={comp.health_score}
                status={comp.health_status}
                lastSyncedAt={comp.last_synced_at}
            />
        ),
    },
    {
        key: "popularity",
        header: "Popularity",
        label: "Popularity",
        align: "center",
        sortable: true,
        defaultHidden: true,
        render: (comp) => (
            <span className="font-mono text-xs text-slate-300">{comp.popularity ?? 0}</span>
        ),
    },
    {
        key: "founded_year",
        header: "Founded",
        label: "Founded Year",
        align: "center",
        sortable: true,
        defaultHidden: true,
        render: (comp) => (
            <span className="font-mono text-xs text-slate-300">{comp.founded_year || "—"}</span>
        ),
    },
    {
        key: "slug",
        header: "Slug",
        label: "Slug",
        align: "left",
        sortable: true,
        defaultHidden: true,
        render: (comp) => (
            <span className="font-mono text-[11px] text-slate-400">{comp.slug || "—"}</span>
        ),
    },
    {
        key: "api_id",
        header: "API ID",
        label: "API ID",
        align: "center",
        sortable: true,
        defaultHidden: true,
        render: (comp) => (
            <span className="font-mono text-[11px] text-slate-400">{comp.api_id ?? "—"}</span>
        ),
    },
    {
        key: "is_active",
        header: "Status",
        label: "Active Status",
        align: "left",
        sortable: true,
        defaultHidden: true,
        render: (comp) => (
            <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                    comp.is_active
                        ? "bg-cyan-500/15 text-[#4cd7f6] border-cyan-500/30"
                        : "bg-white/5 text-slate-400 border-white/10"
                }`}
            >
                <span
                    className={`h-1.5 w-1.5 rounded-full ${
                        comp.is_active ? "bg-[#4cd7f6]" : "bg-slate-500"
                    }`}
                />
                {comp.is_active ? "Active" : "Inactive"}
            </span>
        ),
    },
];

export const getCompetitionTableActions = (handlers: {
    onScrape: (competition: Competition) => void;
    onEdit: (competition: Competition) => void;
    onView: (competition: Competition) => void;
    onDelete: (competition: Competition) => void;
}): TableAction<Competition>[] => [
    {
        label: "Scrape / Update",
        icon: "sync",
        variant: "accent",
        onClick: handlers.onScrape,
    },
    {
        label: "Edit",
        icon: "edit",
        variant: "primary",
        onClick: handlers.onEdit,
    },
    {
        label: "View Details",
        icon: "visibility",
        variant: "secondary",
        onClick: handlers.onView,
    },
    {
        label: "Delete",
        icon: "delete",
        variant: "danger",
        onClick: handlers.onDelete,
    },
];
