import i18n from "@/i18n";
import { TableColumn, TableAction } from "@/components/ui/Tables/GenericTable";
import { Manager } from "@/types";
import { Link } from "react-router-dom";

export const getManagerTableColumns = (): TableColumn<Manager>[] => [
    {
        key: "name",
        header: i18n.t("admin.columns.manager"),
        label: i18n.t("admin.columns.manager"),
        align: "left",
        sortable: true,
        locked: true,
        render: (manager) => (
            <div className="flex items-center gap-3 min-w-[200px]">
                <div className="w-10 h-10 rounded-full bg-[#060e20]/80 border border-white/[0.08] flex items-center justify-center shrink-0 overflow-hidden">
                    {manager.img_src ? (
                        <img
                            src={manager.img_src}
                            alt={manager.name}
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
                        to={`/dashboard/admin/managers/${manager.id}`}
                        className="font-bold text-[#dae2fd] hover:text-[#4cd7f6] transition-colors block truncate text-xs"
                    >
                        {manager.name}
                    </Link>
                    <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-slate-400">
                        {manager.country?.img_src && (
                            <img
                                src={manager.country.img_src}
                                alt={manager.country.name}
                                className="w-4 h-2.5 object-cover rounded-[2px] shrink-0"
                            />
                        )}
                        <span className="truncate">{manager.country?.name || i18n.t("common.unknown")}</span>
                        {manager.is_retired && (
                            <>
                                <span className="text-slate-600">·</span>
                                <span className="text-[10px] text-amber-400 font-semibold">{i18n.t("admin.columns.retired")}</span>
                            </>
                        )}
                    </div>
                </div>
            </div>
        ),
    },
    {
        key: "current_team_id",
        header: i18n.t("admin.columns.currentClub"),
        label: i18n.t("admin.columns.currentClub"),
        align: "left",
        render: (manager) =>
            manager.current_team ? (
                <Link
                    to={`/dashboard/admin/teams/${manager.current_team.id}`}
                    className="inline-flex items-center gap-2 hover:text-[#4cd7f6] transition-colors max-w-[180px]"
                >
                    {manager.current_team.img_src && (
                        <img
                            src={manager.current_team.img_src}
                            alt={manager.current_team.name}
                            className="w-6 h-6 object-contain shrink-0"
                        />
                    )}
                    <span className="text-xs font-medium text-slate-200 truncate">
                        {manager.current_team.name}
                    </span>
                </Link>
            ) : (
                <span className="text-xs text-slate-500">{i18n.t("admin.columns.unattached")}</span>
            ),
    },
    {
        key: "popularity",
        header: i18n.t("admin.columns.popularity"),
        label: i18n.t("admin.columns.popularity"),
        align: "center",
        sortable: true,
        render: (manager) => (
            <span className="font-mono text-xs text-slate-300">{manager.popularity ?? 0}</span>
        ),
    },
    {
        key: "slug",
        header: i18n.t("admin.columns.slug"),
        label: i18n.t("admin.columns.slug"),
        align: "left",
        sortable: true,
        defaultHidden: true,
        render: (manager) => (
            <span className="font-mono text-[11px] text-slate-400">{manager.slug || "—"}</span>
        ),
    },
    {
        key: "api_id",
        header: i18n.t("admin.columns.apiId"),
        label: i18n.t("admin.columns.apiId"),
        align: "center",
        sortable: true,
        defaultHidden: true,
        render: (manager) => (
            <span className="font-mono text-[11px] text-slate-400">{manager.api_id ?? "—"}</span>
        ),
    },
    {
        key: "is_retired",
        header: i18n.t("admin.columns.retired"),
        label: i18n.t("admin.columns.retiredStatus"),
        align: "center",
        defaultHidden: true,
        render: (manager) =>
            manager.is_retired ? (
                <span className="text-xs font-semibold text-amber-400">{i18n.t("common.yes")}</span>
            ) : (
                <span className="text-xs text-slate-400">{i18n.t("common.no")}</span>
            ),
    },
];

export const getManagerTableActions = (handlers: {
    onEdit: (manager: Manager) => void;
    onView: (manager: Manager) => void;
    onDelete: (manager: Manager) => void;
}): TableAction<Manager>[] => [
    {
        label: i18n.t("admin.actions.edit"),
        icon: "edit",
        variant: "primary",
        onClick: handlers.onEdit,
    },
    {
        label: i18n.t("admin.actions.viewDetails"),
        icon: "visibility",
        variant: "secondary",
        onClick: handlers.onView,
    },
    {
        label: i18n.t("admin.actions.delete"),
        icon: "delete",
        variant: "danger",
        onClick: handlers.onDelete,
    },
];
