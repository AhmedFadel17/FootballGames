import i18n from "@/i18n";
import { TableColumn, TableAction } from "@/components/ui/Tables/GenericTable";
import { Season } from "@/types";

export const getSeasonTableColumns = (): TableColumn<Season>[] => [
    {
        key: "name",
        header: i18n.t("admin.columns.season"),
        label: i18n.t("admin.columns.season"),
        align: "left",
        sortable: true,
        locked: true,
        render: (season) => (
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#060e20]/70 border border-white/[0.08] flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[#4cd7f6] text-[18px]">
                        calendar_month
                    </span>
                </div>
                <div>
                    <div className="font-bold text-[#dae2fd] text-xs">{season.name}</div>
                    <div className="text-[11px] font-mono text-slate-400">
                        {season.start_year} – {season.end_year}
                    </div>
                </div>
            </div>
        ),
    },
    {
        key: "start_year",
        header: i18n.t("admin.columns.startYear"),
        label: i18n.t("admin.columns.startYear"),
        align: "center",
        sortable: true,
        render: (season) => (
            <span className="font-mono text-xs text-slate-300">{season.start_year}</span>
        ),
    },
    {
        key: "end_year",
        header: i18n.t("admin.columns.endYear"),
        label: i18n.t("admin.columns.endYear"),
        align: "center",
        sortable: true,
        render: (season) => (
            <span className="font-mono text-xs text-slate-300">{season.end_year}</span>
        ),
    },
    {
        key: "id",
        header: i18n.t("admin.columns.id"),
        label: i18n.t("admin.columns.recordId"),
        align: "center",
        sortable: true,
        defaultHidden: true,
        render: (season) => (
            <span className="font-mono text-[11px] text-slate-500">#{season.id}</span>
        ),
    },
];

export const getSeasonTableActions = (handlers: {
    onEdit: (season: Season) => void;
    onDelete: (season: Season) => void;
}): TableAction<Season>[] => [
    {
        label: i18n.t("admin.actions.edit"),
        icon: "edit",
        variant: "primary",
        onClick: handlers.onEdit,
    },
    {
        label: i18n.t("admin.actions.delete"),
        icon: "delete",
        variant: "danger",
        onClick: handlers.onDelete,
    },
];
