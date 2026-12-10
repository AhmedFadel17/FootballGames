import i18n from "@/i18n";
import { TableColumn, TableAction } from "@/components/ui/Tables/GenericTable";
import { Country } from "@/types";

export const getCountryTableColumns = (): TableColumn<Country>[] => [
    {
        key: "name",
        header: i18n.t("admin.columns.name"),
        align: "left",
        sortable: true,
        render: (country) => <span className="font-medium text-white/80">{country.name}</span>,
        editRender: (country, onChange) => (
            <input
                type="text"
                value={country.name || ''}
                onChange={(e) => onChange({ name: e.target.value })}
                placeholder={i18n.t("admin.countries.nameLabel")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
    {
        key: "code",
        header: i18n.t("admin.columns.code"),
        align: "left",
        sortable: true,
        render: (country) => <span className="font-medium text-white/80">{country.code}</span>,
        editRender: (country, onChange) => (
            <input
                type="text"
                value={country.code || ''}
                onChange={(e) => onChange({ code: e.target.value })}
                placeholder={i18n.t("admin.countries.codeLabel")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
    {
        key: "img_src",
        header: i18n.t("admin.columns.image"),
        align: "left",
        render: (country) => (country.img_src ? <img src={country.img_src} alt={country.name} className="w-10" /> : <span>{i18n.t("common.noImage")}</span>),
        editRender: (country, onChange) => (
            <input
                type="text"
                value={country.img_src || ''}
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
        render: (country) => country.popularity,
        editRender: (country, onChange) => (
            <input
                type="number"
                value={country.popularity || ''}
                onChange={(e) => onChange({ popularity: parseInt(e.target.value) })}
                placeholder={i18n.t("admin.countries.popularityPlaceholder")}
                className="w-full bg-white/5 border border-white/10 focus:border-cyan-500/40 rounded px-2 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none transition-colors"
            />
        ),
    },
    {
        key: "is_federation",
        header: i18n.t("admin.columns.isFederation"),
        align: "center",
        render: (country) => country.is_federation ? i18n.t("common.yes") : i18n.t("common.no"),
        editRender: (country, onChange) => (
            <input
                type="checkbox"
                checked={country.is_federation}
                onChange={(e) => onChange({ is_federation: e.target.checked })}
                className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-800 dark:bg-gray-700 dark:border-gray-600"
            />
        ),
    },
];

export const getCountryTableActions = (
    onView: (country: Country) => void,
    onDelete: (country: Country) => void
): TableAction<Country>[] => [
    {
        label: i18n.t("admin.actions.view"),
        icon: "visibility",
        onClick: onView,
        className: "text-accent-cyan",
    },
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
