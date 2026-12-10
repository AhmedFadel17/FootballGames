import { useTranslation } from "react-i18next";
import { EditableColumnDef } from "@/types/table";
import GenericTable from "@/components/tables/GenericTable";
import { Game } from "@/types";

export default function GamesListTable() {
    const { t } = useTranslation();

    const columns: EditableColumnDef<Game>[] = [
        { accessorKey: "name", header: t("common.name"), enableEditing: true, enableSorting: false, size: 1 },
        { accessorKey: "slug", header: t("admin.packsAdmin.shared.slug"), enableEditing: true, enableSorting: false, size: 1 },
        { accessorKey: "min_players", header: t("admin.gamesAdmin.columns.minPlayers"), enableEditing: true, enableSorting: false, size: 1 },
        { accessorKey: "max_players", header: t("admin.gamesAdmin.columns.maxPlayers"), enableEditing: true, enableSorting: false, size: 1 },
        { accessorKey: "description", header: t("common.description"), enableEditing: true, enableSorting: false, size: 2 },
    ];

    const fields = [
        { name: "name", label: t("common.name"), type: "text" },
        { name: "slug", label: t("admin.packsAdmin.shared.slug"), type: "text" },
        { name: "min_players", label: t("admin.gamesAdmin.columns.minPlayers"), type: "number" },
        { name: "max_players", label: t("admin.gamesAdmin.columns.maxPlayers"), type: "number" },
        { name: "description", label: t("common.description"), type: "text" },
    ];

    return (
        <GenericTable<Game>
            title={t("admin.gamesAdmin.metaTitle")}
            url="/api/v1/admin/games"
            itemName={t("admin.gamesAdmin.itemName")}
            columns={columns}
            enableEditing
            enableDeleting
            enableAdding
            paginate={false}
            enableSearch={false}
            fields={fields}
        />
    );
}
