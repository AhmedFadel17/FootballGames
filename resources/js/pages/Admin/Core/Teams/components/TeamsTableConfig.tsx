import i18n from "@/i18n";
import { TableColumn, TableAction } from "@/components/ui/Tables/GenericTable";
import HealthScoreBadge from "@/components/ui/Badges/HealthScoreBadge";
import CoverageMetricCell from "@/components/ui/Tables/CoverageMetricCell";
import { Team, TeamType } from "@/types";
import { Link } from "react-router-dom";

const formatTeamType = (type?: TeamType) => {
    if (type == null) return i18n.t("admin.teams.details.clubFallback");
    const key = typeof type === "number" ? TeamType[type] : String(type);
    if (!key) return i18n.t("admin.teams.details.clubFallback");
    return i18n.t(`admin.modals.teamTypes.${String(key).toUpperCase()}`, {
        defaultValue: String(key)
            .replace(/_/g, " ")
            .toLowerCase()
            .replace(/\b\w/g, (c) => c.toUpperCase()),
    });
};

export const getTeamTableColumns = (): TableColumn<Team>[] => [
    {
        key: "name",
        header: i18n.t("admin.columns.team"),
        label: i18n.t("admin.columns.team"),
        align: "left",
        sortable: true,
        locked: true,
        render: (team) => (
            <div className="flex items-center gap-3 min-w-[200px]">
                <div className="w-10 h-10 rounded-xl bg-[#060e20]/70 border border-white/[0.08] flex items-center justify-center shrink-0 overflow-hidden p-1.5">
                    {team.img_src ? (
                        <img
                            src={team.img_src}
                            alt={team.name}
                            className="w-full h-full object-contain"
                        />
                    ) : (
                        <span className="material-symbols-outlined text-slate-500 text-lg">
                            shield
                        </span>
                    )}
                </div>
                <div className="min-w-0">
                    <Link
                        to={`/dashboard/admin/teams/${team.id}`}
                        className="font-bold text-[#dae2fd] hover:text-[#4cd7f6] transition-colors block truncate text-xs"
                    >
                        {team.name}
                    </Link>
                    <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-slate-400">
                        {team.country?.img_src && (
                            <img
                                src={team.country.img_src}
                                alt={team.country.name}
                                className="w-4 h-2.5 object-cover rounded-[2px] shrink-0"
                            />
                        )}
                        <span className="truncate">{team.country?.name || i18n.t("common.unknown")}</span>
                        {team.abbr && (
                            <>
                                <span className="text-slate-600">·</span>
                                <span className="font-mono text-[10px] uppercase text-slate-300">
                                    {team.abbr}
                                </span>
                            </>
                        )}
                    </div>
                </div>
            </div>
        ),
    },
    {
        key: "current_competition_id",
        header: i18n.t("admin.columns.competition"),
        label: i18n.t("admin.columns.competition"),
        align: "left",
        sortable: true,
        render: (team) =>
            team.current_competition ? (
                <Link
                    to={`/dashboard/admin/competitions/${team.current_competition.id}`}
                    className="inline-flex items-center gap-2 hover:text-[#4cd7f6] transition-colors max-w-[180px]"
                >
                    {team.current_competition.img_src && (
                        <img
                            src={team.current_competition.img_src}
                            alt={team.current_competition.name}
                            className="w-6 h-6 object-contain shrink-0"
                        />
                    )}
                    <span className="text-xs font-medium text-slate-200 truncate">
                        {team.current_competition.name}
                    </span>
                </Link>
            ) : (
                <span className="text-xs text-slate-500">{i18n.t("admin.columns.unassigned")}</span>
            ),
    },
    {
        key: "coverage",
        header: i18n.t("admin.columns.squadStaff"),
        label: i18n.t("admin.columns.squadStaff"),
        align: "left",
        render: (team) => {
            const squadCount = team.squad_count ?? 0;
            const seasonsCount = team.standings_seasons_count ?? 0;
            return (
                <CoverageMetricCell
                    items={[
                        {
                            icon: "groups",
                            label: i18n.t("admin.teams.playersCount", { count: squadCount }),
                            accent: squadCount >= 15 ? "cyan" : squadCount > 0 ? "amber" : "muted",
                        },
                        {
                            icon: team.has_manager ? "person_check" : "person_off",
                            label: team.has_manager ? i18n.t("admin.teams.managerAssigned") : i18n.t("admin.teams.noManager"),
                            accent: team.has_manager ? "emerald" : "muted",
                        },
                        ...(seasonsCount > 0
                            ? [
                                  {
                                      icon: "leaderboard",
                                      label: i18n.t("admin.teams.seasonTablesCount", { count: seasonsCount }),
                                      accent: "purple" as const,
                                  },
                              ]
                            : []),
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
        render: (team) => (
            <HealthScoreBadge
                score={team.health_score}
                status={team.health_status}
                lastSyncedAt={team.last_synced_at}
            />
        ),
    },
    {
        key: "type",
        header: i18n.t("admin.columns.type"),
        label: i18n.t("admin.columns.teamType"),
        align: "left",
        defaultHidden: true,
        render: (team) => (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#222a3d] text-slate-300 border border-white/[0.08]">
                {formatTeamType(team.type)}
            </span>
        ),
    },
    {
        key: "popularity",
        header: i18n.t("admin.columns.popularity"),
        label: i18n.t("admin.columns.popularity"),
        align: "center",
        sortable: true,
        defaultHidden: true,
        render: (team) => (
            <span className="font-mono text-xs text-slate-300">{team.popularity ?? 0}</span>
        ),
    },
    {
        key: "slug",
        header: i18n.t("admin.columns.slug"),
        label: i18n.t("admin.columns.slug"),
        align: "left",
        sortable: true,
        defaultHidden: true,
        render: (team) => (
            <span className="font-mono text-[11px] text-slate-400">{team.slug || "—"}</span>
        ),
    },
    {
        key: "api_id",
        header: i18n.t("admin.columns.apiId"),
        label: i18n.t("admin.columns.apiId"),
        align: "center",
        sortable: true,
        defaultHidden: true,
        render: (team) => (
            <span className="font-mono text-[11px] text-slate-400">{team.api_id ?? "—"}</span>
        ),
    },
];

export const getTeamTableActions = (handlers: {
    onScrape: (team: Team) => void;
    onEdit: (team: Team) => void;
    onView: (team: Team) => void;
    onDelete: (team: Team) => void;
}): TableAction<Team>[] => [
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
