import i18n from "@/i18n";
import { TableColumn, TableAction } from "@/components/ui/Tables/GenericTable";
import { PlayerCard, CardRarity, PlayerSubPosition } from "@/types";

const rarityColors: Record<number, string> = {
    [CardRarity.BASE]: "bg-slate-500/10 text-slate-300 border-slate-500/20",
    [CardRarity.ICONIC]: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    [CardRarity.HERO]: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    [CardRarity.SPECIAL]: "bg-blue-500/10 text-blue-400 border-blue-500/20",
};

export const getPlayerCardTableColumns = (): TableColumn<PlayerCard>[] => [
    {
        key: "player",
        header: i18n.t("admin.playerCards.columns.player"),
        align: "left",
        render: (card) => (
            <div className="flex items-center gap-3">
                {card.img_src ? (
                    <img src={card.img_src} alt={card.player?.name} className="w-8 h-8 rounded-full object-cover bg-white/5" />
                ) : (
                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-white/60">
                        {card.player?.name?.substring(0, 2).toUpperCase() || 'PL'}
                    </div>
                )}
                <div>
                    <span className="font-semibold text-white/90">
                        {card.player?.name || i18n.t("admin.playerCards.columns.playerFallback", { id: card.player_id })}
                    </span>
                </div>
            </div>
        ),
    },
    {
        key: "rating",
        header: i18n.t("admin.playerCards.columns.ovr"),
        align: "left",
        sortable: true,
        render: (card) => (
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 border border-white/10 text-sm font-bold text-cyan-400">
                {card.rating}
            </span>
        ),
        editRender: (card, onChange) => (
            <input
                type="number"
                min="1"
                max="99"
                value={card.rating || ''}
                onChange={(e) => onChange({ rating: Number(e.target.value) })}
                className="w-16 bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1 text-xs text-white focus:outline-none"
            />
        ),
    },
    {
        key: "rarity",
        header: i18n.t("admin.packsAdmin.shared.rarity"),
        align: "left",
        sortable: true,
        render: (card) => {
            const rarityKey = CardRarity[card.rarity as keyof typeof CardRarity];
            const label = rarityKey
                ? i18n.t(`admin.packsAdmin.rarities.${rarityKey}`, { defaultValue: String(rarityKey) })
                : i18n.t("admin.dropRules.columns.rarityFallback", { rarity: card.rarity });
            const colorClass = rarityColors[card.rarity] || "bg-white/10 text-white/80 border-white/10";
            return (
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${colorClass}`}>
                    {label}
                </span>
            );
        },
        editRender: (card, onChange) => (
            <select
                value={Number(card.rarity) || 1}
                onChange={(e) => onChange({ rarity: Number(e.target.value) })}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-2 py-1 text-xs text-white focus:outline-none [&>option]:bg-gray-900 [&>option]:text-white"
            >
                {Object.entries(CardRarity)
                    .filter(([key]) => isNaN(Number(key)))
                    .map(([key, value]) => (
                        <option key={value} value={value}>
                            {i18n.t(`admin.packsAdmin.rarities.${key}`, { defaultValue: key })}
                        </option>
                    ))}
            </select>
        ),
    },
    {
        key: "position",
        header: i18n.t("admin.playerCards.columns.position"),
        align: "left",
        sortable: true,
        render: (player) => (
            <span dir="ltr" className="font-medium text-white/80">
                {player.position != null && PlayerSubPosition[player.position]
                    ? PlayerSubPosition[player.position]
                    : i18n.t("common.na")}
            </span>
        ),
        editRender: (player, onChange) => (
            <select
                value={player.position || ''}
                onChange={(e) => onChange({ position: Number(e.target.value) })}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors [&>option]:bg-gray-900 [&>option]:text-white"
            >
                <option value="" disabled>
                    {i18n.t("admin.playerCards.columns.selectPosition")}
                </option>

                {Object.entries(PlayerSubPosition)
                    .filter(([key]) => isNaN(Number(key)))
                    .map(([key, value]) => (
                        <option key={value} value={value}>
                            {key}
                        </option>
                    ))}
            </select>
        ),
    },
    {
        key: "event",
        header: i18n.t("admin.playerCards.columns.event"),
        align: "left",
        render: (card) => card.event ? (
            <span className="text-xs text-white/80 font-medium">
                {card.event.name}
            </span>
        ) : (
            <span className="text-white/30 text-xs italic">{i18n.t("admin.playerCards.columns.coreNone")}</span>
        ),
    },
    {
        key: "current_team_id",
        header: i18n.t("admin.playerCards.columns.currentTeam"),
        align: "left",
        render: (card) => card.team ? (
            <img src={card.team?.img_src} alt={i18n.t("admin.playerCards.columns.teamLogoAlt")} className="w-9 h-12 object-contain rounded bg-white/5 border border-white/10" />
        ) : (
            <span className="text-white/30 text-xs italic">{i18n.t("admin.playerCards.columns.defaultTeam")}</span>
        ),
    },
    {
        key: "country_id",
        header: i18n.t("admin.playerCards.columns.country"),
        align: "left",
        render: (card) => card.country ? (
            <img src={card.country?.img_src} alt={i18n.t("admin.playerCards.columns.countryFlagAlt")} className="w-9 h-12 object-contain" />
        ) : (
            <span className="text-white/30 text-xs italic">{i18n.t("common.unknown")}</span>
        ),
    },
    {
        key: "is_packable",
        header: i18n.t("admin.playerCards.columns.packable"),
        align: "left",
        render: (card) => card.is_packable !== false ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {i18n.t("common.yes")}
            </span>
        ) : (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                {i18n.t("admin.playerCards.columns.exclusive")}
            </span>
        ),
        editRender: (card, onChange) => (
            <input
                type="checkbox"
                checked={card.is_packable !== false}
                onChange={(e) => onChange({ is_packable: e.target.checked })}
                className="w-4 h-4 rounded bg-white/5 border-white/10 text-cyan-500 focus:ring-cyan-500"
            />
        ),
    },
];

export const getPlayerCardTableActions = (
    onDelete: (card: PlayerCard) => void
): TableAction<PlayerCard>[] => [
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
