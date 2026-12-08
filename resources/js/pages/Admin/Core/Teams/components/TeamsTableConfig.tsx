import { TableColumn, TableAction } from "@/components/ui/Tables/GenericTable";
import HealthScoreBadge from "@/components/ui/Badges/HealthScoreBadge";
import CoverageMetricCell from "@/components/ui/Tables/CoverageMetricCell";
import { Team, TeamType } from "@/types";
import { Link } from "react-router-dom";

const formatTeamType = (type?: TeamType) => {
    if (type == null || !TeamType[type]) return "Club";
    return String(TeamType[type])
        .replace(/_/g, " ")
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase());
};

export const getTeamTableColumns = (): TableColumn<Team>[] => [
    {
        key: "name",
        header: "Team",
        label: "Team",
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
                        <span className="truncate">{team.country?.name || "Unknown"}</span>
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
        header: "Competition",
        label: "Competition",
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
                <span className="text-xs text-slate-500">Unassigned</span>
            ),
    },
    {
        key: "coverage",
        header: "Squad & Staff",
        label: "Squad & Staff",
        align: "left",
        render: (team) => {
            const squadCount = team.squad_count ?? 0;
            const seasonsCount = team.standings_seasons_count ?? 0;
            return (
                <CoverageMetricCell
                    items={[
                        {
                            icon: "groups",
                            label: `${squadCount} players`,
                            accent: squadCount >= 15 ? "cyan" : squadCount > 0 ? "amber" : "muted",
                        },
                        {
                            icon: team.has_manager ? "person_check" : "person_off",
                            label: team.has_manager ? "Manager assigned" : "No manager",
                            accent: team.has_manager ? "emerald" : "muted",
                        },
                        ...(seasonsCount > 0
                            ? [
                                  {
                                      icon: "leaderboard",
                                      label: `${seasonsCount} season tables`,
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
        header: "Health",
        label: "Health",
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
        header: "Type",
        label: "Team Type",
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
        header: "Popularity",
        label: "Popularity",
        align: "center",
        sortable: true,
        defaultHidden: true,
        render: (team) => (
            <span className="font-mono text-xs text-slate-300">{team.popularity ?? 0}</span>
        ),
    },
    {
        key: "slug",
        header: "Slug",
        label: "Slug",
        align: "left",
        sortable: true,
        defaultHidden: true,
        render: (team) => (
            <span className="font-mono text-[11px] text-slate-400">{team.slug || "—"}</span>
        ),
    },
    {
        key: "api_id",
        header: "API ID",
        label: "API ID",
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
