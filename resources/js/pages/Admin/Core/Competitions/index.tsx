import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import PageMeta from "@/components/common/PageMeta";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { PageHeader } from "@/components/ui/PageHeader";
import GlassLaunchButton from "@/components/ui/Buttons/GlassLaunchButton";
import ConfirmationDialog from "@/components/ui/Feedback/ConfirmationDialog";
import { GenericTable, FilterGroupConfig } from "@/components/ui/Tables/GenericTable";
import QuickScrapeModal, { QuickScrapeTarget } from "@/components/ui/Modals/QuickScrapeModal";
import { ErrorScreen, LoadingScreen } from "@/components/ui/Feedback/StatusScreens";
import { Competition } from "@/types";
import {
    useDeleteCompetitionMutation,
    useGetCompetitionsQuery,
    useGetCountriesLookupQuery,
} from "@/store/apis";
import { showToast } from "@/utils/toast";

import CompetitionFormModal from "./components/CompetitionFormModal";
import { getCompetitionTableColumns, getCompetitionTableActions } from "./components/CompetitionsTableConfig";

export default function CompetitionsPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(8);
    const [searchTerm, setSearchTerm] = useState("");
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedId, setSelectedId] = useState<number>();
    const [countrySearch, setCountrySearch] = useState("");

    const [formModalState, setFormModalState] = useState<{
        isOpen: boolean;
        mode: "create" | "edit";
        initialData: Competition | null;
    }>({ isOpen: false, mode: "create", initialData: null });

    const [scrapeTarget, setScrapeTarget] = useState<QuickScrapeTarget | null>(null);

    const [queryState, setQueryState] = useState({
        filters: {} as Record<string, any>,
        orderBy: "created_at" as string | undefined,
        sortOrder: "desc" as "asc" | "desc" | undefined,
    });

    const { data: countriesLookup, isLoading: isCountriesLoading } = useGetCountriesLookupQuery({
        query: countrySearch,
        limit: 100,
    });

    const { data: response, isLoading, isError, refetch } = useGetCompetitionsQuery({
        page,
        per_page: pageSize,
        ...queryState.filters,
        sort_by: queryState.orderBy,
        sort_order: queryState.sortOrder,
        search: searchTerm,
        country_id:
            queryState.filters.country_id !== "all" ? queryState.filters.country_id : undefined,
        health_status:
            queryState.filters.health_status !== "all"
                ? queryState.filters.health_status
                : undefined,
    });

    const [deleteCompetition, { isLoading: isDeleting }] = useDeleteCompetitionMutation();

    const handleDelete = async () => {
        if (!selectedId) return;
        try {
            await deleteCompetition(selectedId).unwrap();
            showToast.success(t("admin.competitions.deletedTitle"), t("admin.competitions.deletedDesc"));
        } catch (error: any) {
            showToast.error(t("admin.modals.deletionFailed"), error.data?.message || t("admin.modals.systemError"));
        } finally {
            setIsDeleteDialogOpen(false);
        }
    };

    const healthFilterOptions = [
        { label: t("admin.filters.allStates"), value: "all" },
        { label: t("admin.filters.upToDate"), value: "healthy" },
        { label: t("admin.filters.needsRefresh"), value: "warning" },
        { label: t("admin.filters.stale30d"), value: "stale" },
        { label: t("admin.filters.missingData"), value: "missing" },
    ];

    const filterFields: FilterGroupConfig[] = [
        {
            id: "health_status",
            label: t("admin.filters.dataHealth"),
            type: "radio",
            options: healthFilterOptions,
        },
        {
            id: "country_id",
            label: t("admin.filters.country"),
            type: "select",
            searchable: true,
            isLoading: isCountriesLoading,
            onSearch: (term) => {
                if (term.trim().length === 0 || term.trim().length >= 2) {
                    setCountrySearch(term.trim());
                }
            },
            options: [
                { label: t("admin.filters.allCountries"), value: "all" },
                ...(countriesLookup?.data || []),
            ],
        },
    ];

    if (isLoading) return <LoadingScreen message={t("admin.competitions.loading")} />;
    if (isError) return <ErrorScreen title={t("admin.competitions.fetchError")} message={t("admin.modals.pleaseTryAgain")} />;

    const competitionsData = response?.data;
    const competitions: Competition[] = competitionsData?.items || [];

    return (
        <>
            <PageMeta title={t("admin.competitions.metaTitle")} description={t("admin.competitions.metaDesc")} />

            <div className="flex flex-col h-full overflow-hidden">
                <div>
                    <Breadcrumbs
                        items={[
                            { label: t("nav.home"), path: "/dashboard/admin" },
                            { label: t("nav.competitions") },
                        ]}
                    />

                    <div className="py-5 flex flex-wrap justify-between items-center gap-6">
                        <PageHeader
                            chipText={t("admin.competitions.chip")}
                            titlePrefix={t("admin.competitions.titlePrefix")}
                            gradientText={t("admin.competitions.gradientText")}
                            description={t("admin.competitions.description")}
                        />
                        <div className="flex justify-end items-center">
                            <GlassLaunchButton
                                title={t("admin.competitions.addTitle")}
                                subtitle={t("admin.competitions.addSubtitle")}
                                iconName="auto_awesome"
                                variant="cyan"
                                onClick={() =>
                                    setFormModalState({ isOpen: true, mode: "create", initialData: null })
                                }
                            />
                        </div>
                    </div>
                </div>

                <GenericTable<Competition>
                    tableId="admin-competitions"
                    items={competitions}
                    columns={getCompetitionTableColumns()}
                    actions={getCompetitionTableActions({
                        onScrape: (comp) => {
                            const years = comp.seasons_count ?? 0;
                            const range =
                                years > 0 && comp.min_season_year && comp.max_season_year
                                    ? t("admin.competitions.yrsScraped", {
                                          count: years,
                                          min: comp.min_season_year,
                                          max: comp.max_season_year,
                                      })
                                    : t("admin.competitions.noSeasonsScrapedYet");
                            setScrapeTarget({
                                entityType: "competition",
                                entityId: comp.id,
                                name: comp.name,
                                subtitle: `${comp.country?.name || t("common.international")} · ${range}`,
                                imageUrl: comp.img_src,
                            });
                        },
                        onEdit: (comp) =>
                            setFormModalState({ isOpen: true, mode: "edit", initialData: comp }),
                        onView: (comp) => navigate(`/dashboard/admin/competitions/${comp.id}`),
                        onDelete: (comp) => {
                            setSelectedId(comp.id);
                            setIsDeleteDialogOpen(true);
                        },
                    })}
                    searchOption={{
                        placeholder: t("admin.competitions.searchPlaceholder"),
                        value: searchTerm,
                        onChange: (val) => {
                            setSearchTerm(val);
                            setPage(1);
                        },
                    }}
                    paginationData={competitionsData}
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

                <CompetitionFormModal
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
                    title={t("admin.competitions.removeTitle")}
                    description={t("admin.competitions.removeDesc")}
                    confirmText={t("common.delete")}
                    variant="danger"
                    isLoading={isDeleting}
                />
            </div>
        </>
    );
}
