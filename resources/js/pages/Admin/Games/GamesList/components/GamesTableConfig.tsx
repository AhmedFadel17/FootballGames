import i18n from "@/i18n";
import { TableColumn, TableAction } from "@/components/ui/Tables/GenericTable";
import { Game } from "@/types";

export const getGamesTableColumns = (): TableColumn<Game>[] => [
    {
        key: "name",
        header: i18n.t("common.name"),
        align: "left",
        sortable: true,
        render: (game) => <span className="font-medium text-white/80">{game.name}</span>,
        editRender: (game, onChange) => (
            <input
                type="text"
                value={game.name || ''}
                onChange={(e) => onChange({ name: e.target.value })}
                placeholder={i18n.t("admin.gamesAdmin.columns.gameNamePlaceholder")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
    {
        key: "slug",
        header: i18n.t("admin.packsAdmin.shared.slug"),
        align: "left",
        sortable: true,
        render: (game) => <span dir="ltr" className="font-medium text-white/80 font-mono">{game.slug}</span>,
        editRender: (game, onChange) => (
            <input
                type="text"
                dir="ltr"
                value={game.slug || ''}
                onChange={(e) => onChange({ slug: e.target.value })}
                placeholder={i18n.t("admin.packsAdmin.shared.slug")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors font-mono"
            />
        ),
    },
    {
        key: "img_src",
        header: i18n.t("common.image"),
        align: "left",
        sortable: true,
        render: (game) => game.img_src
            ? <img src={game.img_src} alt={game.name} className="w-16 h-16 object-cover rounded" />
            : <span className="text-gray-500">{i18n.t("common.noImage")}</span>,
        editRender: (game, onChange) => (
            <input
                type="text"
                dir="ltr"
                value={game.img_src || ''}
                onChange={(e) => onChange({ img_src: e.target.value })}
                placeholder={i18n.t("admin.packsAdmin.shared.imageUrl")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
    {
        key: "description",
        header: i18n.t("common.description"),
        align: "left",
        sortable: true,
        render: (game) => <span className="font-medium text-white/80">{game.description}</span>,
        editRender: (game, onChange) => (
            <input
                type="text"
                value={game.description || ''}
                onChange={(e) => onChange({ description: e.target.value })}
                placeholder={i18n.t("common.description")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
    {
        key: "min_players",
        header: i18n.t("admin.gamesAdmin.columns.minPlayers"),
        align: "left",
        sortable: true,
        render: (game) => <span className="font-medium text-white/80">{game.min_players}</span>,
        editRender: (game, onChange) => (
            <input
                type="number"
                value={game.min_players || ''}
                onChange={(e) => onChange({ min_players: Number(e.target.value) })}
                placeholder={i18n.t("admin.gamesAdmin.columns.minPlayers")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
    {
        key: "max_players",
        header: i18n.t("admin.gamesAdmin.columns.maxPlayers"),
        align: "left",
        sortable: true,
        render: (game) => <span className="font-medium text-white/80">{game.max_players}</span>,
        editRender: (game, onChange) => (
            <input
                type="number"
                value={game.max_players || ''}
                onChange={(e) => onChange({ max_players: Number(e.target.value) })}
                placeholder={i18n.t("admin.gamesAdmin.columns.maxPlayers")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
    {
        key: "is_active",
        header: i18n.t("admin.gamesAdmin.columns.active"),
        align: "left",
        sortable: true,
        render: (game) => (
            <span className="font-medium text-white/80">
                {game.is_active ? i18n.t("common.yes") : i18n.t("common.no")}
            </span>
        ),
        editRender: (game, onChange) => (
            <input
                type="checkbox"
                checked={game.is_active || false}
                onChange={(e) => onChange({ is_active: e.target.checked })}
                className="w-4 h-4 bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
];

export const getGamesTableActions = (
    onView: (game: Game) => void,
    onDelete: (game: Game) => void
): TableAction<Game>[] => [
    {
        label: i18n.t("common.view"),
        icon: "visibility",
        onClick: onView,
        className: "text-accent-cyan",
    },
    {
        label: i18n.t("common.edit"),
        icon: "edit",
        isEditAction: true,
        className: "text-primary-600 dark:text-primary-300",
    },
    {
        label: i18n.t("common.delete"),
        icon: "delete",
        onClick: onDelete,
        className: "text-red-500",
    },
];
