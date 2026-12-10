import i18n from "@/i18n";
import { TableColumn, TableAction } from "@/components/ui/Tables/GenericTable";
import { Powerup, PowerupType, CardRarity } from "@/types";

export const getPowerupTableColumns = (): TableColumn<Powerup>[] => [
    {
        key: "name",
        header: i18n.t("common.name"),
        align: "left",
        sortable: true,
        render: (powerup) => <span className="font-medium text-white/80">{powerup.name}</span>,
        editRender: (powerup, onChange) => (
            <input
                type="text"
                value={powerup.name || ''}
                onChange={(e) => onChange({ name: e.target.value })}
                placeholder={i18n.t("admin.powerups.columns.namePlaceholder")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
    {
        key: "slug",
        header: i18n.t("admin.packsAdmin.shared.slug"),
        align: "left",
        sortable: true,
        render: (powerup) => <span dir="ltr" className="font-medium text-white/80 font-mono">{powerup.slug}</span>,
        editRender: (powerup, onChange) => (
            <input
                type="text"
                dir="ltr"
                value={powerup.slug || ''}
                onChange={(e) => onChange({ slug: e.target.value })}
                placeholder={i18n.t("admin.powerups.columns.slugPlaceholder")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors font-mono"
            />
        ),
    },
    {
        key: "duration",
        header: i18n.t("admin.powerups.columns.duration"),
        align: "left",
        sortable: true,
        render: (powerup) => <span className="font-medium text-white/80">{powerup.duration}</span>,
        editRender: (powerup, onChange) => (
            <input
                type="number"
                value={powerup.duration || ''}
                onChange={(e) => onChange({ duration: Number(e.target.value) })}
                placeholder={i18n.t("admin.powerups.columns.duration")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
    {
        key: "multiplier",
        header: i18n.t("admin.powerups.columns.multiplier"),
        align: "left",
        sortable: true,
        render: (powerup) => <span className="font-medium text-white/80">{powerup.multiplier}</span>,
        editRender: (powerup, onChange) => (
            <input
                type="number"
                value={powerup.multiplier || ''}
                step={0.1}
                onChange={(e) => onChange({ multiplier: Number(e.target.value) })}
                placeholder={i18n.t("admin.powerups.columns.multiplier")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
    {
        key: "type",
        header: i18n.t("common.type"),
        align: "left",
        sortable: true,
        render: (powerup) => {
            const typeKey = powerup.type != null ? PowerupType[powerup.type] : undefined;
            return (
                <span className="font-medium text-white/80">
                    {typeKey
                        ? i18n.t(`admin.powerups.types.${typeKey}`, { defaultValue: typeKey })
                        : i18n.t("common.na")}
                </span>
            );
        },
        editRender: (powerup, onChange) => (
            <select
                value={powerup.type || ''}
                onChange={(e) => onChange({ type: Number(e.target.value) })}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors [&>option]:bg-gray-900 [&>option]:text-white"
            >
                <option value="" disabled>
                    {i18n.t("admin.packsAdmin.shared.selectType")}
                </option>

                {Object.entries(PowerupType)
                    .filter(([key]) => isNaN(Number(key)))
                    .map(([key, value]) => (
                        <option key={value} value={value}>
                            {i18n.t(`admin.powerups.types.${key}`, { defaultValue: key })}
                        </option>
                    ))}
            </select>
        ),
    },
    {
        key: "rarity",
        header: i18n.t("admin.packsAdmin.shared.rarity"),
        align: "left",
        sortable: true,
        render: (powerup) => {
            const rarityKey = powerup.rarity != null ? CardRarity[powerup.rarity] : undefined;
            return (
                <span className="font-medium text-white/80">
                    {rarityKey
                        ? i18n.t(`admin.packsAdmin.rarities.${rarityKey}`, { defaultValue: rarityKey })
                        : i18n.t("common.na")}
                </span>
            );
        },
        editRender: (powerup, onChange) => (
            <select
                value={powerup.rarity || ''}
                onChange={(e) => onChange({ rarity: Number(e.target.value) })}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors [&>option]:bg-gray-900 [&>option]:text-white"
            >
                <option value="" disabled>
                    {i18n.t("admin.packsAdmin.shared.selectRarity")}
                </option>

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
        key: "img_src",
        header: i18n.t("common.image"),
        align: "left",
        render: (powerup) => <img src={powerup.img_src} alt={powerup.name} className="w-10 h-10" />,
        editRender: (powerup, onChange) => (
            <input
                type="text"
                dir="ltr"
                value={powerup.img_src || ''}
                onChange={(e) => onChange({ img_src: e.target.value })}
                placeholder={i18n.t("admin.packsAdmin.shared.logo")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
    {
        key: "description",
        header: i18n.t("common.description"),
        align: "left",
        render: (powerup) => powerup.description,
        editRender: (powerup, onChange) => (
            <input
                type="text"
                value={powerup.description || ''}
                onChange={(e) => onChange({ description: e.target.value })}
                placeholder={i18n.t("common.description")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
];

export const getPowerupTableActions = (
    onDelete: (powerup: Powerup) => void
): TableAction<Powerup>[] => [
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
