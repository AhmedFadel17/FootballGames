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
import { Team } from "@/types";
import {
    useDeleteTeamMutation,
    useGetCompetitionsLookupQuery,
    useGetCountriesLookupQuery,
    useGetTeamsQuery,
} from "@/store/apis";
import { showToast } from "@/utils/toast";

import TeamFormModal from "./components/TeamFormModal";
import { getTeamTableColumns, getTeamTableActions } from "./components/TeamsTableConfig";

export default function TeamsPage() {
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(8);
    const [searchTerm, setSearchTerm] = useState("");
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedId, setSelectedId] = useState<number>();

    const [formModalState, setFormModalState] = useState<{
        isOpen: boolean;
        mode: "create" | "edit";
        initialData: Team | null;
    }>({ isOpen: false, mode: "create", initialData: null });

    const [scrapeTarget, setScrapeTarget] = useState<QuickScrapeTarget | null>(null);

    const [competitionSearch, setCompetitionSearch] = useState("");
    const [countrySearch, setCountrySearch] = useState("");

    const [queryState, setQueryState] = useState({
        filters: {} as Record<string, any>,
        orderBy: "created_at" as string | undefined,
        sortOrder: "desc" as "asc" | "desc" | undefined,
    });

    const { data: competitionsLookup, isLoading: isCompetitionsLoading } =
        useGetCompetitionsLookupQuery({ query: competitionSearch, limit: 100 });

    const { data: countriesLookup, isLoading: isCountriesLoading } =
        useGetCountriesLookupQuery({ query: countrySearch, limit: 100 });

    const { data: response, isLoading, isError, refetch } = useGetTeamsQuery({
        page,
        per_page: pageSize,
        ...queryState.filters,
        sort_by: queryState.orderBy,
        sort_order: queryState.sortOrder,
        search: searchTerm,
        current_competition_id:
            queryState.filters.current_competition_id !== "all"
                ? queryState.filters.current_competition_id
                : undefined,
        country_id:
            queryState.filters.country_id !== "all" ? queryState.filters.country_id : undefined,
        health_status:
            queryState.filters.health_status !== "all"
                ? queryState.filters.health_status
                : undefined,
    });

    const [deleteTeam, { isLoading: isDeleting }] = useDeleteTeamMutation();

    const handleDelete = async () => {
        if (!selectedId) return;
        try {
            await deleteTeam(selectedId).unwrap();
            showToast.success("Team Deleted", "Team has been removed successfully.");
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
            id: "current_competition_id",
            label: "Competition",
            type: "select",
            searchable: true,
            isLoading: isCompetitionsLoading,
            onSearch: (term) => {
                if (term.trim().length === 0 || term.trim().length >= 2) {
                    setCompetitionSearch(term.trim());
                }
            },
            options: [
                { label: "All Competitions", value: "all" },
                ...(competitionsLookup?.data || []),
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

    if (isLoading) return <LoadingScreen message="Loading teams..." />;
    if (isError) return <ErrorScreen title="Failed to fetch teams" message="Please try again." />;

    const teamsData = response?.data;
    const teams: Team[] = teamsData?.items || [];

    return (
        <>
            <PageMeta title="Teams" description="Teams Admin Dashboard" />

            <div className="flex flex-col h-full overflow-hidden">
                <div>
                    <Breadcrumbs
                        items={[
                            { label: "Home", path: "/dashboard/admin" },
                            { label: "Teams" },
                        ]}
                    />

                    <div className="py-5 flex flex-wrap justify-between items-center gap-6">
                        <PageHeader
                            chipText="Teams"
                            titlePrefix="Teams"
                            gradientText=" Management"
                            description="Track club squads, manager assignments, health completeness, and targeted syncs."
                        />
                        <div className="flex justify-end items-center">
                            <GlassLaunchButton
                                title="Add New Team"
                                subtitle="Register a club or national team"
                                iconName="auto_awesome"
                                variant="cyan"
                                onClick={() =>
                                    setFormModalState({ isOpen: true, mode: "create", initialData: null })
                                }
                            />
                        </div>
                    </div>
                </div>

                <GenericTable<Team>
                    tableId="admin-teams"
                    items={teams}
                    columns={getTeamTableColumns()}
                    actions={getTeamTableActions({
                        onScrape: (team) =>
                            setScrapeTarget({
                                entityType: "team",
                                entityId: team.id,
                                name: team.name,
                                subtitle: `${team.current_competition?.name || team.country?.name || "Club"} · ${team.squad_count ?? 0} squad players`,
                                imageUrl: team.img_src,
                            }),
                        onEdit: (team) =>
                            setFormModalState({ isOpen: true, mode: "edit", initialData: team }),
                        onView: (team) => navigate(`/dashboard/admin/teams/${team.id}`),
                        onDelete: (team) => {
                            setSelectedId(team.id);
                            setIsDeleteDialogOpen(true);
                        },
                    })}
                    searchOption={{
                        placeholder: "Search teams by name, abbreviation, or slug...",
                        value: searchTerm,
                        onChange: (val) => {
                            setSearchTerm(val);
                            setPage(1);
                        },
                    }}
                    paginationData={teamsData}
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

                <TeamFormModal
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
                    title="Remove Team"
                    description="Are you sure you want to remove this team?"
                    confirmText="Delete"
                    variant="danger"
                    isLoading={isDeleting}
                />
            </div>
        </>
    );
}
