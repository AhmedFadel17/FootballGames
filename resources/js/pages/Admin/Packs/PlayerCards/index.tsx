import { useState } from "react";
import { useTranslation } from "react-i18next";
import PageMeta from "@/components/common/PageMeta";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { PageHeader } from "@/components/ui/PageHeader";
import GlassLaunchButton from "@/components/ui/Buttons/GlassLaunchButton";
import ConfirmationDialog from "@/components/ui/Feedback/ConfirmationDialog";
import { GenericTable } from "@/components/ui/Tables/GenericTable";
import { ErrorScreen, LoadingScreen } from "@/components/ui/Feedback/StatusScreens";
import { PlayerCard } from "@/types";
import { useDeletePlayerCardMutation, useGetCountriesLookupQuery, useGetPlayerCardsQuery, useGetTeamsLookupQuery, useUpdatePlayerCardMutation } from "@/store/apis";
import { showToast } from "@/utils/toast";
import AddPlayerCardModal from "./components/AddPlayerCardModal";
import { FilterGroupConfig } from "@/components/ui/Grids/GenericDataGrid";
import { getPlayerCardTableActions, getPlayerCardTableColumns } from "./components/PlayerCardsTableConfig";

export default function PlayerCardsPage() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number>();

  const [queryState, setQueryState] = useState({
    filters: {} as Record<string, any>,
    orderBy: 'created_at' as string | undefined,
    sortOrder: 'desc' as 'asc' | 'desc' | undefined,
  });
  const [teamsSearch, setTeamsSearch] = useState("");
  const [countrySearch, setCountrySearch] = useState("");
  const { data: teamssLookup, isLoading: isTeamsLoading } =
    useGetTeamsLookupQuery({
      query: teamsSearch,
      limit: 100,
    });
  const { data: countriesLookup, isLoading: isCountriesLoading } =
    useGetCountriesLookupQuery({
      query: countrySearch,
      limit: 100,
    });

  const { data: response, isLoading, isError, refetch } = useGetPlayerCardsQuery({
    page,
    per_page: pageSize,
    ...queryState.filters,
    sort_by: queryState.orderBy,
    sort_order: queryState.sortOrder,
    search: searchTerm,
    team_id:
      queryState.filters.current_team_id !== "all"
        ? queryState.filters.team_id
        : undefined,
    country_id:
      queryState.filters.country_id !== "all"
        ? queryState.filters.country_id
        : undefined,
  });

  const [deletePlayerCard, { isLoading: isDeleting }] = useDeletePlayerCardMutation();
  const [updatePlayerCard] = useUpdatePlayerCardMutation();

  const handleSaveRow = async (updatedCard: PlayerCard) => {
    const originalCard = cards.find((c) => c.id === updatedCard.id);
    if (!originalCard) return;

    const changedFields: Partial<PlayerCard> = {};
    (Object.keys(updatedCard) as (keyof PlayerCard)[]).forEach((key) => {
      if (key === 'id') return;
      if (updatedCard[key] !== originalCard[key]) {
        changedFields[key] = updatedCard[key] as any;
      }
    });

    if (Object.keys(changedFields).length === 0) {
      showToast.info(t('admin.packsAdmin.shared.noChangesTitle'), t('admin.packsAdmin.shared.noChangesMsg'));
      return;
    }

    try {
      await updatePlayerCard({
        id: updatedCard.id,
        body: changedFields as any,
      }).unwrap();
      showToast.success(t('admin.playerCards.toastUpdatedTitle'), t('admin.playerCards.toastUpdatedMsg'));
    } catch (error: any) {
      showToast.error(t('admin.packsAdmin.shared.updateFailedTitle'), error.data?.message || t('admin.packsAdmin.shared.systemError'));
      throw error;
    }
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    try {
      await deletePlayerCard(selectedId).unwrap();
      showToast.success(t('admin.playerCards.toastDeletedTitle'), t('admin.playerCards.toastDeletedMsg'));
    } catch (error: any) {
      showToast.error(t('admin.packsAdmin.shared.deleteFailedTitle'), error.data?.message || t('admin.packsAdmin.shared.systemError'));
    } finally {
      setIsDeleteDialogOpen(false);
    }
  };

  const filterFields: FilterGroupConfig[] = [
    {
      id: "team_id",
      label: t("admin.playerCards.filterTeam"),
      type: "select",
      searchable: true,
      isLoading: isTeamsLoading,
      onSearch: (searchTerm) => {
        if (searchTerm.trim().length === 0 || searchTerm.trim().length >= 2) {
          setTeamsSearch(searchTerm.trim());
        }
      },
      options: [
        { label: t("admin.playerCards.allTeams"), value: "all" },
        ...(teamssLookup?.data || []),
      ],
    },
    {
      id: "country_id",
      label: t("admin.playerCards.filterCountry"),
      type: "select",
      searchable: true,
      isLoading: isCountriesLoading,
      onSearch: (searchTerm) => {
        if (searchTerm.trim().length === 0 || searchTerm.trim().length >= 2) {
          setCountrySearch(searchTerm.trim());
        }
      },
      options: [
        { label: t("admin.playerCards.allCountries"), value: "all" },
        ...(countriesLookup?.data || []),
      ],
    },
  ];

  if (isLoading) return <LoadingScreen message={t('admin.playerCards.loading')} />;
  if (isError) return <ErrorScreen title={t('admin.playerCards.errorTitle')} message={t('admin.packsAdmin.shared.pleaseTryAgain')} />;

  const cardsData = response?.data;
  const cards: PlayerCard[] = cardsData?.items || [];

  return (
    <>
      <PageMeta title={t('admin.playerCards.metaTitle')} description={t('admin.playerCards.metaDesc')} />

      <div className="max-w-full flex flex-col h-full overflow-hidden">
        <div>
          <Breadcrumbs items={[
            { label: t('common.home'), path: '/dashboard' },
            { label: t('admin.playerCards.breadcrumb') }
          ]} />

          <div className="py-5 flex justify-between gap-6">
            <PageHeader
              chipText={t('admin.playerCards.chip')}
              titlePrefix={t('admin.playerCards.titlePrefix')}
              gradientText={t('admin.playerCards.gradientText')}
              description={t('admin.playerCards.description')}
            />
            <div className="flex justify-end items-center">
              <GlassLaunchButton
                title={t('admin.playerCards.addBtnTitle')}
                subtitle={t('admin.playerCards.addBtnSubtitle')}
                iconName="style"
                variant="cyan"
                onClick={() => setIsAddModalOpen(true)}
              />
            </div>
          </div>
        </div>

        <GenericTable<PlayerCard>
          items={cards}
          columns={getPlayerCardTableColumns()}
          actions={getPlayerCardTableActions(
            (card) => {
              setSelectedId(card.id);
              setIsDeleteDialogOpen(true);
            }
          )}
          searchOption={{
            placeholder: t('admin.playerCards.searchPlaceholder'),
            value: searchTerm,
            onChange: (val) => { setSearchTerm(val); setPage(1); }
          }}
          paginationData={cardsData}
          onPageChange={setPage}
          onPageSizeChange={(size) => { setPageSize(size); setPage(1); }}
          filterOptions={{
            fields: filterFields,
            values: queryState.filters,
            onChange: (nextFilters) => {
              setQueryState(prev => ({ ...prev, filters: nextFilters }));
              setPage(1);
            }
          }}
          sortBy={queryState.orderBy}
          sortOrder={queryState.sortOrder}
          onSort={(orderBy, sortOrder) => setQueryState(prev => ({ ...prev, orderBy, sortOrder }))}
          onSaveRow={handleSaveRow}
          tableClassName="min-w-full divide-y divide-gray-200 dark:divide-gray-700"
          responsiveStyle="scroll"
        />

        <AddPlayerCardModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSuccess={() => refetch()}
        />

        <ConfirmationDialog
          isOpen={isDeleteDialogOpen}
          onClose={() => setIsDeleteDialogOpen(false)}
          onConfirm={handleDelete}
          title={t('admin.playerCards.deleteTitle')}
          description={t('admin.playerCards.deleteDesc')}
          confirmText={t('common.delete')}
          variant="danger"
          isLoading={isDeleting}
        />
      </div>
    </>
  );
}
