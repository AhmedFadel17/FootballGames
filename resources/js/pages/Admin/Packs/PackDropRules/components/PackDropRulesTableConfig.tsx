import i18n from "@/i18n";
import { TableColumn, TableAction } from "@/components/ui/Tables/GenericTable";
import { PackDropRule, CardRarity } from "@/types";

export const getPackDropRuleTableColumns = (): TableColumn<PackDropRule>[] => [
    {
        key: "pack",
        header: i18n.t("admin.dropRules.columns.pack"),
        align: "left",
        render: (rule) => (
            <div>
                <span className="font-semibold text-white/90">
                    {rule.pack?.name || i18n.t("admin.dropRules.columns.packFallback", { id: rule.pack_id })}
                </span>
                {rule.pack?.slug && (
                    <span dir="ltr" className="block text-xs text-white/40 font-mono">{rule.pack.slug}</span>
                )}
            </div>
        ),
    },
    {
        key: "drop_type",
        header: i18n.t("admin.dropRules.columns.dropType"),
        align: "left",
        render: (rule) => {
            const typeStr = rule.drop_type || rule.item_type || 'unknown';
            return (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-semibold uppercase bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    {i18n.t(`admin.dropRules.dropTypes.${typeStr}`, { defaultValue: typeStr.replace('_', ' ') })}
                </span>
            );
        },
        editRender: (rule, onChange) => (
            <select
                value={rule.drop_type || rule.item_type || 'player_card'}
                onChange={(e) => onChange({ drop_type: e.target.value, item_type: e.target.value })}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-2 py-1 text-xs text-white focus:outline-none [&>option]:bg-gray-900 [&>option]:text-white"
            >
                <option value="player_card">{i18n.t("admin.dropRules.dropTypes.player_card")}</option>
                <option value="powerup">{i18n.t("admin.dropRules.dropTypes.powerup")}</option>
                <option value="cosmetic">{i18n.t("admin.dropRules.dropTypes.cosmetic")}</option>
                <option value="coins">{i18n.t("admin.dropRules.dropTypes.coins")}</option>
            </select>
        ),
    },
    {
        key: "rarity",
        header: i18n.t("admin.dropRules.columns.targetRarity"),
        align: "left",
        render: (rule) => {
            if (rule.rarity == null) {
                return <span className="text-white/30 text-xs italic">{i18n.t("admin.dropRules.columns.any")}</span>;
            }
            const rarityNum = Number(rule.rarity);
            const rarityKey = CardRarity[rarityNum as keyof typeof CardRarity];
            return (
                <span className="text-xs text-white/80 font-medium">
                    {rarityKey
                        ? i18n.t(`admin.packsAdmin.rarities.${rarityKey}`, { defaultValue: String(rarityKey) })
                        : i18n.t("admin.dropRules.columns.rarityFallback", { rarity: rule.rarity })}
                </span>
            );
        },
        editRender: (rule, onChange) => (
            <select
                value={rule.rarity ?? ''}
                onChange={(e) => onChange({ rarity: e.target.value ? Number(e.target.value) : null })}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-2 py-1 text-xs text-white focus:outline-none [&>option]:bg-gray-900 [&>option]:text-white"
            >
                <option value="">{i18n.t("admin.dropRules.columns.anyRarity")}</option>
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
        key: "drop_percentage",
        header: i18n.t("admin.dropRules.columns.dropChance"),
        align: "left",
        sortable: true,
        render: (rule) => (
            <div className="flex items-center gap-1.5">
                <span dir="ltr" className="font-mono font-bold text-amber-400">
                    {(Number(rule.drop_percentage) || Number(rule.drop_chance) || 0).toFixed(2)}%
                </span>
            </div>
        ),
        editRender: (rule, onChange) => (
            <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={rule.drop_percentage ?? rule.drop_chance ?? ''}
                onChange={(e) => {
                    const val = Number(e.target.value);
                    onChange({ drop_percentage: val, drop_chance: val });
                }}
                className="w-20 bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1 text-xs text-white focus:outline-none"
            />
        ),
    },
    {
        key: "coins",
        header: i18n.t("admin.dropRules.columns.coinsRange"),
        align: "left",
        render: (rule) => (
            <span dir="ltr" className="text-xs text-white/60 font-mono">
                {rule.min_coins || rule.max_coins ? `${rule.min_coins || 0} - ${rule.max_coins || 0}` : '-'}
            </span>
        ),
    },
    {
        key: "event",
        header: i18n.t("admin.dropRules.columns.targetEvent"),
        align: "left",
        render: (rule) => rule.event ? (
            <span className="text-xs text-white/80 font-medium">
                {rule.event.name}
            </span>
        ) : (
            <span className="text-white/30 text-xs italic">{i18n.t("common.none")}</span>
        ),
    },
];

export const getPackDropRuleTableActions = (
    onDelete: (rule: PackDropRule) => void
): TableAction<PackDropRule>[] => [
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
