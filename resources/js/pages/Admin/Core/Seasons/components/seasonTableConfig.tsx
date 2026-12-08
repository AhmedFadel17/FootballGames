import { TableColumn, TableAction } from "@/components/ui/Tables/GenericTable";
import { Season } from "@/types";

export const getSeasonTableColumns = (): TableColumn<Season>[] => [
    {
        key: "name",
        header: "Season",
        label: "Season",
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
        header: "Start Year",
        label: "Start Year",
        align: "center",
        sortable: true,
        render: (season) => (
            <span className="font-mono text-xs text-slate-300">{season.start_year}</span>
        ),
    },
    {
        key: "end_year",
        header: "End Year",
        label: "End Year",
        align: "center",
        sortable: true,
        render: (season) => (
            <span className="font-mono text-xs text-slate-300">{season.end_year}</span>
        ),
    },
    {
        key: "id",
        header: "ID",
        label: "Record ID",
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
        label: "Edit",
        icon: "edit",
        variant: "primary",
        onClick: handlers.onEdit,
    },
    {
        label: "Delete",
        icon: "delete",
        variant: "danger",
        onClick: handlers.onDelete,
    },
];
