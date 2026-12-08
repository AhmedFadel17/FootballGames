import { useState } from "react";
import PageMeta from "@/components/common/PageMeta";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { PageHeader } from "@/components/ui/PageHeader";
import GlassLaunchButton from "@/components/ui/Buttons/GlassLaunchButton";
import ConfirmationDialog from "@/components/ui/Feedback/ConfirmationDialog";
import { GenericTable } from "@/components/ui/Tables/GenericTable";
import { ErrorScreen, LoadingScreen } from "@/components/ui/Feedback/StatusScreens";
import { Season } from "@/types";
import { useDeleteSeasonMutation, useGetSeasonsQuery } from "@/store/apis";
import { showToast } from "@/utils/toast";

import SeasonFormModal from "./components/SeasonFormModal";
import { getSeasonTableColumns, getSeasonTableActions } from "./components/seasonTableConfig";

export default function SeasonsPage() {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(8);
    const [searchTerm, setSearchTerm] = useState("");
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedId, setSelectedId] = useState<number>();

    const [formModalState, setFormModalState] = useState<{
        isOpen: boolean;
        mode: "create" | "edit";
        initialData: Season | null;
    }>({ isOpen: false, mode: "create", initialData: null });

    const [queryState, setQueryState] = useState({
        filters: {} as Record<string, any>,
        orderBy: "start_year" as string | undefined,
        sortOrder: "desc" as "asc" | "desc" | undefined,
    });

    const { data: response, isLoading, isError, refetch } = useGetSeasonsQuery({
        page,
        per_page: pageSize,
        ...queryState.filters,
        sort_by: queryState.orderBy,
        sort_order: queryState.sortOrder,
        search: searchTerm,
    });

    const [deleteSeason, { isLoading: isDeleting }] = useDeleteSeasonMutation();

    const handleDelete = async () => {
        if (!selectedId) return;
        try {
            await deleteSeason(selectedId).unwrap();
            showToast.success("Season Deleted", "Season has been removed successfully.");
        } catch (error: any) {
            showToast.error("Deletion Failed", error.data?.message || "System error occurred.");
        } finally {
            setIsDeleteDialogOpen(false);
        }
    };

    if (isLoading) return <LoadingScreen message="Loading seasons..." />;
    if (isError) return <ErrorScreen title="Failed to fetch seasons" message="Please try again." />;

    const seasonsData = response?.data;
    const seasons: Season[] = seasonsData?.items || [];

    return (
        <>
            <PageMeta title="Seasons" description="Seasons Admin Dashboard" />

            <div className="flex flex-col h-full overflow-hidden">
                <div>
                    <Breadcrumbs
                        items={[
                            { label: "Home", path: "/dashboard/admin" },
                            { label: "Seasons" },
                        ]}
                    />

                    <div className="py-5 flex flex-wrap justify-between items-center gap-6">
                        <PageHeader
                            chipText="Seasons"
                            titlePrefix="Seasons"
                            gradientText=" Management"
                            description="Manage football season spans used across competitions and statistics."
                        />
                        <div className="flex justify-end items-center">
                            <GlassLaunchButton
                                title="Add New Season"
                                subtitle="Create a season span"
                                iconName="auto_awesome"
                                variant="cyan"
                                onClick={() =>
                                    setFormModalState({ isOpen: true, mode: "create", initialData: null })
                                }
                            />
                        </div>
                    </div>
                </div>

                <GenericTable<Season>
                    tableId="admin-seasons"
                    items={seasons}
                    columns={getSeasonTableColumns()}
                    actions={getSeasonTableActions({
                        onEdit: (season) =>
                            setFormModalState({ isOpen: true, mode: "edit", initialData: season }),
                        onDelete: (season) => {
                            setSelectedId(season.id);
                            setIsDeleteDialogOpen(true);
                        },
                    })}
                    searchOption={{
                        placeholder: "Search seasons by name...",
                        value: searchTerm,
                        onChange: (val) => {
                            setSearchTerm(val);
                            setPage(1);
                        },
                    }}
                    paginationData={seasonsData}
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

                <SeasonFormModal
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
                    title="Remove Season"
                    description="Are you sure you want to remove this season?"
                    confirmText="Delete"
                    variant="danger"
                    isLoading={isDeleting}
                />
            </div>
        </>
    );
}
