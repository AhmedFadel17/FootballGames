import { TableColumn, TableAction } from "@/components/ui/Tables/GenericTable";
import HealthScoreBadge from "@/components/ui/Badges/HealthScoreBadge";
import CoverageMetricCell from "@/components/ui/Tables/CoverageMetricCell";
import { Player, PlayerPosition, PlayerPreferredFoot } from "@/types";
import { Link } from "react-router-dom";

const formatPosition = (pos?: PlayerPosition) => {
    if (pos == null || !PlayerPosition[pos]) return "N/A";
    const raw = String(PlayerPosition[pos]);
    return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
};

const formatMarketValue = (val?: number) => {
    if (!val || val <= 0) return "—";
    if (val >= 1_000_000) return `€${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `€${Math.round(val / 1_000)}K`;
    return `€${val}`;
};

export const getPlayerTableColumns = (): TableColumn<Player>[] => [
    {
        key: "name",
        header: "Player",
        label: "Player",
        align: "left",
        sortable: true,
        locked: true,
        render: (player) => (
            <div className="flex items-center gap-3 min-w-[210px]">
                <div className="w-10 h-10 rounded-full bg-[#060e20]/80 border border-white/[0.08] flex items-center justify-center shrink-0 overflow-hidden">
                    {player.img_src ? (
                        <img
                            src={player.img_src}
                            alt={player.name}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <span className="material-symbols-outlined text-slate-500 text-lg">
                            person
                        </span>
                    )}
                </div>
                <div className="min-w-0">
                    <Link
                        to={`/dashboard/admin/players/${player.id}`}
                        className="font-bold text-[#dae2fd] hover:text-[#4cd7f6] transition-colors block truncate text-xs"
                    >
                        {player.name}
                    </Link>
                    <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-slate-400">
                        {player.country?.img_src && (
                            <img
                                src={player.country.img_src}
                                alt={player.country.name}
                                className="w-4 h-2.5 object-cover rounded-[2px] shrink-0"
                            />
                        )}
                        <span className="px-1.5 py-0.2 rounded bg-purple-500/15 text-[#ddb7ff] text-[10px] font-semibold">
                            {formatPosition(player.position)}
                        </span>
                        {player.is_retired && (
                            <span className="text-[10px] text-amber-400 font-semibold">Retired</span>
                        )}
                    </div>
                </div>
            </div>
        ),
    },
    {
        key: "current_team_id",
        header: "Club",
        label: "Club",
        align: "left",
        render: (player) =>
            player.current_team ? (
                <Link
                    to={`/dashboard/admin/teams/${player.current_team.id}`}
                    className="inline-flex items-center gap-2 hover:text-[#4cd7f6] transition-colors max-w-[170px]"
                >
                    {player.current_team.img_src && (
                        <img
                            src={player.current_team.img_src}
                            alt={player.current_team.name}
                            className="w-6 h-6 object-contain shrink-0"
                        />
                    )}
                    <span className="text-xs font-medium text-slate-200 truncate">
                        {player.current_team.name}
                    </span>
                </Link>
            ) : (
                <span className="text-xs text-slate-500">Free Agent</span>
            ),
    },
    {
        key: "market_value",
        header: "Value & Rating",
        label: "Value & Rating",
        align: "left",
        sortable: true,
        render: (player) => (
            <div className="flex flex-col gap-0.5">
                <span className="inline-flex items-center gap-1 text-xs font-bold font-mono text-emerald-300">
                    <span className="material-symbols-outlined text-[14px] text-emerald-400">
                        payments
                    </span>
                    {formatMarketValue(player.market_value)}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400">
                    <span className="material-symbols-outlined text-[13px] text-amber-400">
                        star
                    </span>
                    ELO {player.rating || "—"}
                </span>
            </div>
        ),
    },
    {
        key: "coverage",
        header: "Career Data",
        label: "Career Data",
        align: "left",
        render: (player) => {
            const seasons = player.career_seasons_count ?? 0;
            const transfers = player.transfers_count ?? 0;
            return (
                <CoverageMetricCell
                    items={[
                        {
                            icon: "monitoring",
                            label: seasons > 0 ? `${seasons} season records` : "No career stats",
                            accent: seasons > 0 ? "cyan" : "muted",
                        },
                        {
                            icon: "swap_horiz",
                            label: `${transfers} transfers`,
                            accent: transfers > 0 ? "purple" : "muted",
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
        render: (player) => (
            <HealthScoreBadge
                score={player.health_score}
                status={player.health_status}
                lastSyncedAt={player.last_synced_at}
            />
        ),
    },
    {
        key: "fullname",
        header: "Fullname",
        label: "Full Name",
        align: "left",
        sortable: true,
        defaultHidden: true,
        render: (player) => <span className="text-xs text-slate-300">{player.fullname || "—"}</span>,
    },
    {
        key: "date_of_birth",
        header: "Birth Date",
        label: "Birth Date",
        align: "left",
        sortable: true,
        defaultHidden: true,
        render: (player) => (
            <span className="font-mono text-xs text-slate-300">{player.date_of_birth || "—"}</span>
        ),
    },
    {
        key: "height_cm",
        header: "Height",
        label: "Height (cm)",
        align: "center",
        sortable: true,
        defaultHidden: true,
        render: (player) => (
            <span className="font-mono text-xs text-slate-300">
                {player.height_cm ? `${player.height_cm} cm` : "—"}
            </span>
        ),
    },
    {
        key: "weight_kg",
        header: "Weight",
        label: "Weight (kg)",
        align: "center",
        sortable: true,
        defaultHidden: true,
        render: (player) => (
            <span className="font-mono text-xs text-slate-300">
                {player.weight_kg ? `${player.weight_kg} kg` : "—"}
            </span>
        ),
    },
    {
        key: "preferred_foot",
        header: "Foot",
        label: "Preferred Foot",
        align: "center",
        sortable: true,
        defaultHidden: true,
        render: (player) => (
            <span className="text-xs text-slate-300">
                {player.preferred_foot != null && PlayerPreferredFoot[player.preferred_foot]
                    ? PlayerPreferredFoot[player.preferred_foot]
                    : "—"}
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
        render: (player) => (
            <span className="font-mono text-xs text-slate-300">{player.popularity ?? 0}</span>
        ),
    },
    {
        key: "slug",
        header: "Slug",
        label: "Slug",
        align: "left",
        sortable: true,
        defaultHidden: true,
        render: (player) => (
            <span className="font-mono text-[11px] text-slate-400">{player.slug || "—"}</span>
        ),
    },
    {
        key: "api_id",
        header: "API ID",
        label: "API ID",
        align: "center",
        sortable: true,
        defaultHidden: true,
        render: (player) => (
            <span className="font-mono text-[11px] text-slate-400">{player.api_id ?? "—"}</span>
        ),
    },
    {
        key: "is_retired",
        header: "Retired",
        label: "Retired Status",
        align: "center",
        defaultHidden: true,
        render: (player) =>
            player.is_retired ? (
                <span className="text-xs font-semibold text-amber-400">Yes</span>
            ) : (
                <span className="text-xs text-slate-400">No</span>
            ),
    },
];

export const getPlayerTableActions = (handlers: {
    onScrape: (player: Player) => void;
    onEdit: (player: Player) => void;
    onView: (player: Player) => void;
    onDelete: (player: Player) => void;
}): TableAction<Player>[] => [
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
