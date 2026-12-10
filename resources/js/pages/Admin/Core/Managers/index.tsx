import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import PageMeta from "@/components/common/PageMeta";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { PageHeader } from "@/components/ui/PageHeader";
import GlassLaunchButton from "@/components/ui/Buttons/GlassLaunchButton";
import ConfirmationDialog from "@/components/ui/Feedback/ConfirmationDialog";
import { GenericTable } from "@/components/ui/Tables/GenericTable";
import { ErrorScreen, LoadingScreen } from "@/components/ui/Feedback/StatusScreens";
import { Manager } from "@/types";
import { useDeleteManagerMutation, useGetManagersQuery } from "@/store/apis";
import { showToast } from "@/utils/toast";

import ManagerFormModal from "./components/ManagerFormModal";
import { getManagerTableColumns, getManagerTableActions } from "./components/ManagersTableConfig";

export default function ManagersPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(8);
    const [searchTerm, setSearchTerm] = useState("");
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedId, setSelectedId] = useState<number>();

    const [formModalState, setFormModalState] = useState<{
        isOpen: boolean;
        mode: "create" | "edit";
        initialData: Manager | null;
    }>({ isOpen: false, mode: "create", initialData: null });

    const [queryState, setQueryState] = useState({
        filters: {} as Record<string, any>,
        orderBy: "created_at" as string | undefined,
        sortOrder: "desc" as "asc" | "desc" | undefined,
    });

    const { data: response, isLoading, isError, refetch } = useGetManagersQuery({
        page,
        per_page: pageSize,
        ...queryState.filters,
        sort_by: queryState.orderBy,
        sort_order: queryState.sortOrder,
        search: searchTerm,
    });

    const [deleteManager, { isLoading: isDeleting }] = useDeleteManagerMutation();

    const handleDelete = async () => {
        if (!selectedId) return;
        try {
            await deleteManager(selectedId).unwrap();
            showToast.success(t("admin.managers.deletedTitle"), t("admin.managers.deletedDesc"));
        } catch (error: any) {
            showToast.error(t("admin.modals.deletionFailed"), error.data?.message || t("admin.modals.systemError"));
        } finally {
            setIsDeleteDialogOpen(false);
        }
    };

    if (isLoading) return <LoadingScreen message={t("admin.managers.loading")} />;
    if (isError) return <ErrorScreen title={t("admin.managers.fetchError")} message={t("admin.modals.pleaseTryAgain")} />;

    const managersData = response?.data;
    const managers: Manager[] = managersData?.items || [];

    return (
        <>
            <PageMeta title={t("admin.managers.metaTitle")} description={t("admin.managers.metaDesc")} />

            <div className="flex flex-col h-full overflow-hidden">
                <div>
                    <Breadcrumbs
                        items={[
                            { label: t("nav.home"), path: "/dashboard/admin" },
                            { label: t("nav.managers") },
                        ]}
                    />

                    <div className="py-5 flex flex-wrap justify-between items-center gap-6">
                        <PageHeader
                            chipText={t("admin.managers.chip")}
                            titlePrefix={t("admin.managers.titlePrefix")}
                            gradientText={t("admin.managers.gradientText")}
                            description={t("admin.managers.description")}
                        />
                        <div className="flex justify-end items-center">
                            <GlassLaunchButton
                                title={t("admin.managers.addTitle")}
                                subtitle={t("admin.managers.addSubtitle")}
                                iconName="auto_awesome"
                                variant="cyan"
                                onClick={() =>
                                    setFormModalState({ isOpen: true, mode: "create", initialData: null })
                                }
                            />
                        </div>
                    </div>
                </div>

                <GenericTable<Manager>
                    tableId="admin-managers"
                    items={managers}
                    columns={getManagerTableColumns()}
                    actions={getManagerTableActions({
                        onEdit: (manager) =>
                            setFormModalState({ isOpen: true, mode: "edit", initialData: manager }),
                        onView: (manager) => navigate(`/dashboard/admin/managers/${manager.id}`),
                        onDelete: (manager) => {
                            setSelectedId(manager.id);
                            setIsDeleteDialogOpen(true);
                        },
                    })}
                    searchOption={{
                        placeholder: t("admin.managers.searchPlaceholder"),
                        value: searchTerm,
                        onChange: (val) => {
                            setSearchTerm(val);
                            setPage(1);
                        },
                    }}
                    paginationData={managersData}
                    onPageChange={setPage}
                    onPageSizeChange={(size) => {
                        setPageSize(size);
                        setPage(1);
                    }}
                    sortBy={queryState.orderBy}
                    sortOrder={queryState.sortOrder}
                    onSort={(orderBy, sortOrder) =>
                        setQueryState((prev) => ({ ...prev, orderBy, sortOrder }))
                    }
                    responsiveStyle="scroll"
                />

                <ManagerFormModal
                    isOpen={formModalState.isOpen}
                    onClose={() => setFormModalState((prev) => ({ ...prev, isOpen: false }))}
                    mode={formModalState.mode}
                    initialData={formModalState.initialData}
                    onSuccess={() => refetch()}
                />

                <ConfirmationDialog
                    isOpen={isDeleteDialogOpen}
                    onClose={() => setIsDeleteDialogOpen(false)}
                    onConfirm={handleDelete}
                    title={t("admin.managers.removeTitle")}
                    description={t("admin.managers.removeDesc")}
                    confirmText={t("common.delete")}
                    variant="danger"
                    isLoading={isDeleting}
                />
            </div>
        </>
    );
}
