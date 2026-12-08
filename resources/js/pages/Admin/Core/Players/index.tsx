import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PageMeta from "@/components/common/PageMeta";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { PageHeader } from "@/components/ui/PageHeader";
import GlassLaunchButton from "@/components/ui/Buttons/GlassLaunchButton";
import ConfirmationDialog from "@/components/ui/Feedback/ConfirmationDialog";
import { GenericTable, FilterGroupConfig } from "@/components/ui/Tables/GenericTable";
import { HEALTH_STATUS_FILTER_OPTIONS } from "@/components/ui/Badges/HealthScoreBadge";
import QuickScrapeModal, { QuickScrapeTarget } from "@/components/ui/Modals/QuickScrapeModal";
import { ErrorScreen, LoadingScreen } from "@/components/ui/Feedback/StatusScreens";
import { Player } from "@/types";
import {
    useDeletePlayerMutation,
    useGetCountriesLookupQuery,
    useGetPlayersQuery,
    useGetTeamsLookupQuery,
} from "@/store/apis";
import { showToast } from "@/utils/toast";

import PlayerFormModal from "./components/PlayerFormModal";
import { getPlayerTableColumns, getPlayerTableActions } from "./components/PlayersTableConfig";

export default function PlayersPage() {
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(8);
    const [searchTerm, setSearchTerm] = useState("");
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedId, setSelectedId] = useState<number>();

    const [formModalState, setFormModalState] = useState<{
        isOpen: boolean;
        mode: "create" | "edit";
        initialData: Player | null;
    }>({ isOpen: false, mode: "create", initialData: null });

    const [scrapeTarget, setScrapeTarget] = useState<QuickScrapeTarget | null>(null);

    const [queryState, setQueryState] = useState({
        filters: {} as Record<string, any>,
        orderBy: "created_at" as string | undefined,
        sortOrder: "desc" as "asc" | "desc" | undefined,
    });

    const [teamsSearch, setTeamsSearch] = useState("");
    const [countrySearch, setCountrySearch] = useState("");

    const { data: teamsLookup, isLoading: isTeamsLoading } = useGetTeamsLookupQuery({
        query: teamsSearch,
        limit: 100,
    });
    const { data: countriesLookup, isLoading: isCountriesLoading } = useGetCountriesLookupQuery({
        query: countrySearch,
        limit: 100,
    });

    const { data: response, isLoading, isError, refetch } = useGetPlayersQuery({
        page,
        per_page: pageSize,
        ...queryState.filters,
        sort_by: queryState.orderBy,
        sort_order: queryState.sortOrder,
        search: searchTerm,
        current_team_id:
            queryState.filters.current_team_id !== "all"
                ? queryState.filters.current_team_id
                : undefined,
        country_id:
            queryState.filters.country_id !== "all" ? queryState.filters.country_id : undefined,
        health_status:
            queryState.filters.health_status !== "all"
                ? queryState.filters.health_status
                : undefined,
    });

    const [deletePlayer, { isLoading: isDeleting }] = useDeletePlayerMutation();

    const handleDelete = async () => {
        if (!selectedId) return;
        try {
            await deletePlayer(selectedId).unwrap();
            showToast.success("Player Deleted", "Player has been removed successfully.");
        } catch (error: any) {
            showToast.error("Deletion Failed", error.data?.message || "System error occurred.");
        } finally {
            setIsDeleteDialogOpen(false);
        }
    };

    const filterFields: FilterGroupConfig[] = [
        {
            id: "health_status",
            label: "Data Health",
            type: "radio",
            options: HEALTH_STATUS_FILTER_OPTIONS,
        },
        {
            id: "current_team_id",
            label: "Club",
            type: "select",
            searchable: true,
            isLoading: isTeamsLoading,
            onSearch: (term) => {
                if (term.trim().length === 0 || term.trim().length >= 2) {
                    setTeamsSearch(term.trim());
                }
            },
            options: [
                { label: "All Clubs", value: "all" },
                ...(teamsLookup?.data || []),
            ],
        },
        {
            id: "country_id",
            label: "Country",
            type: "select",
            searchable: true,
            isLoading: isCountriesLoading,
            onSearch: (term) => {
                if (term.trim().length === 0 || term.trim().length >= 2) {
                    setCountrySearch(term.trim());
                }
            },
            options: [
                { label: "All Countries", value: "all" },
                ...(countriesLookup?.data || []),
            ],
        },
    ];

    if (isLoading) return <LoadingScreen message="Loading players..." />;
    if (isError) return <ErrorScreen title="Failed to fetch players" message="Please try again." />;

    const playersData = response?.data;
    const players: Player[] = playersData?.items || [];

    return (
        <>
            <PageMeta title="Players" description="Players Admin Dashboard" />

            <div className="max-w-full flex flex-col h-full overflow-hidden">
                <div>
                    <Breadcrumbs
                        items={[
                            { label: "Home", path: "/dashboard/admin" },
                            { label: "Players" },
                        ]}
                    />

                    <div className="py-5 flex flex-wrap justify-between items-center gap-6">
                        <PageHeader
                            chipText="Players"
                            titlePrefix="Players"
                            gradientText=" Management"
                            description="Inspect player bio/career completeness, filter by health, and dispatch targeted updates."
                        />
                        <div className="flex justify-end items-center">
                            <GlassLaunchButton
                                title="Add New Player"
                                subtitle="Create a player profile"
                                iconName="auto_awesome"
                                variant="cyan"
                                onClick={() =>
                                    setFormModalState({ isOpen: true, mode: "create", initialData: null })
                                }
                            />
                        </div>
                    </div>
                </div>

                <GenericTable<Player>
                    tableId="admin-players"
                    items={players}
                    columns={getPlayerTableColumns()}
                    actions={getPlayerTableActions({
                        onScrape: (player) =>
                            setScrapeTarget({
                                entityType: "player",
                                entityId: player.id,
                                name: player.name,
                                subtitle: `${player.current_team?.name || "Free Agent"} · ${player.career_seasons_count ?? 0} career records`,
                                imageUrl: player.img_src,
                            }),
                        onEdit: (player) =>
                            setFormModalState({ isOpen: true, mode: "edit", initialData: player }),
                        onView: (player) => navigate(`/dashboard/admin/players/${player.id}`),
                        onDelete: (player) => {
                            setSelectedId(player.id);
                            setIsDeleteDialogOpen(true);
                        },
                    })}
                    searchOption={{
                        placeholder: "Search players by name or full name...",
                        value: searchTerm,
                        onChange: (val) => {
                            setSearchTerm(val);
                            setPage(1);
                        },
                    }}
                    paginationData={playersData}
                    onPageChange={setPage}
                    onPageSizeChange={(size) => {
                        setPageSize(size);
                        setPage(1);
                    }}
                    filterOptions={{
                        fields: filterFields,
                        values: queryState.filters,
                        onChange: (nextFilters) => {
                            setQueryState((prev) => ({ ...prev, filters: nextFilters }));
                            setPage(1);
                        },
                    }}
                    sortBy={queryState.orderBy}
                    sortOrder={queryState.sortOrder}
                    onSort={(orderBy, sortOrder) =>
                        setQueryState((prev) => ({ ...prev, orderBy, sortOrder }))
                    }
                    responsiveStyle="scroll"
                />

                <PlayerFormModal
                    isOpen={formModalState.isOpen}
                    onClose={() => setFormModalState((prev) => ({ ...prev, isOpen: false }))}
                    mode={formModalState.mode}
                    initialData={formModalState.initialData}
                    onSuccess={() => refetch()}
                />

                <QuickScrapeModal
                    isOpen={Boolean(scrapeTarget)}
                    onClose={() => setScrapeTarget(null)}
                    target={scrapeTarget}
                    onDispatched={() => refetch()}
                />

                <ConfirmationDialog
                    isOpen={isDeleteDialogOpen}
                    onClose={() => setIsDeleteDialogOpen(false)}
                    onConfirm={handleDelete}
                    title="Remove Player"
                    description="Are you sure you want to remove this player?"
                    confirmText="Delete"
                    variant="danger"
                    isLoading={isDeleting}
                />
            </div>
        </>
    );
}
