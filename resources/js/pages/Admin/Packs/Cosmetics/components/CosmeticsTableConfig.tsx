import i18n from "@/i18n";
import { TableColumn, TableAction } from "@/components/ui/Tables/GenericTable";
import { Cosmetic, CosmeticType, CardRarity } from "@/types";

export const getCosmeticTableColumns = (): TableColumn<Cosmetic>[] => [
    {
        key: "name",
        header: i18n.t("common.name"),
        align: "left",
        sortable: true,
        render: (cosmetic) => <span className="font-medium text-white/80">{cosmetic.name}</span>,
        editRender: (cosmetic, onChange) => (
            <input
                type="text"
                value={cosmetic.name || ''}
                onChange={(e) => onChange({ name: e.target.value })}
                placeholder={i18n.t("admin.cosmetics.namePlaceholder")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
    {
        key: "type",
        header: i18n.t("common.type"),
        align: "left",
        sortable: true,
        render: (cosmetic) => {
            const typeKey = cosmetic.type != null ? CosmeticType[cosmetic.type] : undefined;
            return (
                <span className="font-medium text-white/80">
                    {typeKey
                        ? i18n.t(`admin.cosmetics.types.${typeKey}`, { defaultValue: typeKey })
                        : i18n.t("common.na")}
                </span>
            );
        },
        editRender: (cosmetic, onChange) => (
            <select
                value={cosmetic.type || ''}
                onChange={(e) => onChange({ type: Number(e.target.value) })}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none transition-colors [&>option]:bg-gray-900 [&>option]:text-white"
            >
                <option value="" disabled>
                    {i18n.t("admin.packsAdmin.shared.selectType")}
                </option>

                {Object.entries(CosmeticType)
                    .filter(([key]) => isNaN(Number(key)))
                    .map(([key, value]) => (
                        <option key={value} value={value}>
                            {i18n.t(`admin.cosmetics.types.${key}`, { defaultValue: key })}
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
        render: (cosmetic) => {
            const rarityKey = cosmetic.rarity != null ? CardRarity[cosmetic.rarity] : undefined;
            return (
                <span className="font-medium text-white/80">
                    {rarityKey
                        ? i18n.t(`admin.packsAdmin.rarities.${rarityKey}`, { defaultValue: rarityKey })
                        : i18n.t("common.na")}
                </span>
            );
        },
        editRender: (cosmetic, onChange) => (
            <select
                value={cosmetic.rarity || ''}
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
        render: (cosmetic) => <img src={cosmetic.img_src} alt={cosmetic.name} className="w-10 h-10" />,
        editRender: (cosmetic, onChange) => (
            <input
                type="text"
                dir="ltr"
                value={cosmetic.img_src || ''}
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
        render: (cosmetic) => cosmetic.description,
        editRender: (cosmetic, onChange) => (
            <input
                type="text"
                value={cosmetic.description || ''}
                onChange={(e) => onChange({ description: e.target.value })}
                placeholder={i18n.t("common.description")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
    {
        key: "is_active",
        header: i18n.t("admin.packsAdmin.shared.isActive"),
        align: "left",
        render: (cosmetic) => cosmetic.is_active
            ? <span className="font-medium text-green-500">{i18n.t("common.yes")}</span>
            : <span className="font-medium text-red-500">{i18n.t("common.no")}</span>,
        editRender: (cosmetic, onChange) => (
            <input
                type="checkbox"
                checked={cosmetic.is_active || false}
                onChange={(e) => onChange({ is_active: e.target.checked })}
                className="w-4 h-4 bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
];

export const getCosmeticTableActions = (
    onDelete: (cosmetic: Cosmetic) => void
): TableAction<Cosmetic>[] => [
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
