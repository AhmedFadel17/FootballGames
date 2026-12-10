import i18n from "@/i18n";
import { TableColumn, TableAction } from "@/components/ui/Tables/GenericTable";
import { Continent } from "@/types";

export const getContinentTableColumns = (): TableColumn<Continent>[] => [
    {
        key: "name",
        header: i18n.t("admin.columns.name"),
        align: "left",
        sortable: true,
        render: (continent) => <span className="font-medium text-white/80">{continent.name}</span>,
        editRender: (continent, onChange) => (
            <input
                type="text"
                value={continent.name || ''}
                onChange={(e) => onChange({ name: e.target.value })}
                placeholder={i18n.t("admin.continents.nameLabel")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
    {
        key: "code",
        header: i18n.t("admin.columns.code"),
        align: "left",
        sortable: true,
        render: (continent) => <span className="font-medium text-white/80">{continent.code}</span>,
        editRender: (continent, onChange) => (
            <input
                type="text"
                value={continent.code || ''}
                onChange={(e) => onChange({ code: e.target.value })}
                placeholder={i18n.t("admin.continents.codeLabel")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
    {
        key: "img_src",
        header: i18n.t("admin.columns.image"),
        align: "left",
        render: (continent) => (continent.img_src ? <img src={continent.img_src} alt={continent.name} className="w-10 h-10" /> : <span>{i18n.t("common.noImage")}</span>),
        editRender: (continent, onChange) => (
            <input
                type="text"
                value={continent.img_src || ''}
                onChange={(e) => onChange({ img_src: e.target.value })}
                placeholder={i18n.t("admin.columns.logo")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
    {
        key: "popularity",
        header: i18n.t("admin.columns.popularity"),
        align: "center",
        sortable: true,
        render: (continent) => continent.popularity,
        editRender: (continent, onChange) => (
            <input
                type="number"
                value={continent.popularity || ''}
                onChange={(e) => onChange({ popularity: parseInt(e.target.value) })}
                placeholder={i18n.t("admin.continents.popularityPlaceholder")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
];

export const getContinentTableActions = (
    onDelete: (continent: Continent) => void
): TableAction<Continent>[] => [
    {
        label: i18n.t("admin.actions.edit"),
        icon: "edit",
        isEditAction: true,
        className: "text-primary-600 dark:text-primary-300",
    },
    {
        label: i18n.t("admin.actions.delete"),
        icon: "delete",
        onClick: onDelete,
        className: "text-red-500",
    },
];
