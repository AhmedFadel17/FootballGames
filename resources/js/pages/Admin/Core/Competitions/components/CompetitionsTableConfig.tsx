import i18n from "@/i18n";
import { TableColumn, TableAction } from "@/components/ui/Tables/GenericTable";
import HealthScoreBadge from "@/components/ui/Badges/HealthScoreBadge";
import CoverageMetricCell from "@/components/ui/Tables/CoverageMetricCell";
import { Competition, CompetitionType } from "@/types";
import { Link } from "react-router-dom";

const formatCompetitionType = (type?: CompetitionType) => {
    if (type == null) return i18n.t("common.unknown");
    const key = typeof type === "number" ? CompetitionType[type] : String(type);
    if (!key) return i18n.t("common.unknown");
    return i18n.t(`admin.modals.competitionTypes.${key}`, {
        defaultValue: String(key)
            .replace(/_/g, " ")
            .toLowerCase()
            .replace(/\b\w/g, (c) => c.toUpperCase()),
    });
};

export const getCompetitionTableColumns = (): TableColumn<Competition>[] => [
    {
        key: "name",
        header: i18n.t("admin.columns.competition"),
        label: i18n.t("admin.columns.competition"),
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
                            {comp.country?.name || i18n.t("common.international")}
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
        header: i18n.t("admin.columns.typeTier"),
        label: i18n.t("admin.columns.typeTier"),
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
                    {i18n.t("admin.columns.tierValue", { tier: comp.tier ?? "-" })}
                </span>
            </div>
        ),
    },
    {
        key: "coverage",
        header: i18n.t("admin.columns.coverage"),
        label: i18n.t("admin.columns.coverage"),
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
                            label:
                                seasons > 0
                                    ? i18n.t("admin.competitions.yrsCoverage", { count: seasons, range })
                                    : i18n.t("admin.competitions.noSeasonsScraped"),
                            accent: seasons > 0 ? "cyan" : "muted",
                        },
                        {
                            icon: "shield",
                            label: i18n.t("admin.competitions.teamsCount", { count: comp.teams_count ?? 0 }),
                            accent: (comp.teams_count ?? 0) > 0 ? "purple" : "muted",
                        },
                    ]}
                />
            );
        },
    },
    {
        key: "health",
        header: i18n.t("admin.columns.health"),
        label: i18n.t("admin.columns.health"),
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
        header: i18n.t("admin.columns.popularity"),
        label: i18n.t("admin.columns.popularity"),
        align: "center",
        sortable: true,
        defaultHidden: true,
        render: (comp) => (
            <span className="font-mono text-xs text-slate-300">{comp.popularity ?? 0}</span>
        ),
    },
    {
        key: "founded_year",
        header: i18n.t("admin.columns.founded"),
        label: i18n.t("admin.columns.foundedYear"),
        align: "center",
        sortable: true,
        defaultHidden: true,
        render: (comp) => (
            <span className="font-mono text-xs text-slate-300">{comp.founded_year || "—"}</span>
        ),
    },
    {
        key: "slug",
        header: i18n.t("admin.columns.slug"),
        label: i18n.t("admin.columns.slug"),
        align: "left",
        sortable: true,
        defaultHidden: true,
        render: (comp) => (
            <span className="font-mono text-[11px] text-slate-400">{comp.slug || "—"}</span>
        ),
    },
    {
        key: "api_id",
        header: i18n.t("admin.columns.apiId"),
        label: i18n.t("admin.columns.apiId"),
        align: "center",
        sortable: true,
        defaultHidden: true,
        render: (comp) => (
            <span className="font-mono text-[11px] text-slate-400">{comp.api_id ?? "—"}</span>
        ),
    },
    {
        key: "is_active",
        header: i18n.t("admin.columns.status"),
        label: i18n.t("admin.columns.activeStatus"),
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
                {comp.is_active ? i18n.t("common.active") : i18n.t("common.inactive")}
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
        label: i18n.t("admin.actions.scrapeUpdate"),
        icon: "sync",
        variant: "accent",
        onClick: handlers.onScrape,
    },
    {
        label: i18n.t("admin.actions.edit"),
        icon: "edit",
        variant: "primary",
        onClick: handlers.onEdit,
    },
    {
        label: i18n.t("admin.actions.viewDetails"),
        icon: "visibility",
        variant: "secondary",
        onClick: handlers.onView,
    },
    {
        label: i18n.t("admin.actions.delete"),
        icon: "delete",
        variant: "danger",
        onClick: handlers.onDelete,
    },
];
