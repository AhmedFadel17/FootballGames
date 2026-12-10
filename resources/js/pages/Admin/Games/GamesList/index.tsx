import { useState } from "react";
import { useTranslation } from "react-i18next";
import PageMeta from "@/components/common/PageMeta";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { PageHeader } from "@/components/ui/PageHeader";
import GlassLaunchButton from "@/components/ui/Buttons/GlassLaunchButton";
import ConfirmationDialog from "@/components/ui/Feedback/ConfirmationDialog";
import { GenericTable } from "@/components/ui/Tables/GenericTable";
import { ErrorScreen, LoadingScreen } from "@/components/ui/Feedback/StatusScreens";
import { Game } from "@/types";
import { useDeleteGameMutation, useGetGamesQuery, useUpdateGameMutation } from "@/store/apis";
import { showToast } from "@/utils/toast";

import AddGameModal from "./components/AddGameModal";
import { getGamesTableColumns, getGamesTableActions } from "./components/GamesTableConfig";

import { useNavigate } from "react-router-dom";

export default function GamesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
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

  const { data: response, isLoading, isError, refetch } = useGetGamesQuery({
    page,
    per_page: pageSize,
    ...queryState.filters,
    sort_by: queryState.orderBy,
    sort_order: queryState.sortOrder,
    search: searchTerm,
  });

  const [deleteGame, { isLoading: isDeleting }] = useDeleteGameMutation();
  const [updateGame] = useUpdateGameMutation();

  const handleSaveRow = async (updatedGame: Game) => {
    const originalGame = games.find((p) => p.id === updatedGame.id);

    if (!originalGame) return;
    const changedFields: Partial<Game> = {};

    (Object.keys(updatedGame) as (keyof Game)[]).forEach((key) => {
      if (key === 'id') return;

      if (updatedGame[key] !== originalGame[key]) {
        changedFields[key] = updatedGame[key] as any;
      }
    });

    if (Object.keys(changedFields).length === 0) {
      showToast.info(t('admin.packsAdmin.shared.noChangesTitle'), t('admin.packsAdmin.shared.noChangesMsg'));
      return;
    }

    try {
      await updateGame({
        id: updatedGame.id,
        body: changedFields,
      }).unwrap();
      showToast.success(t('admin.gamesAdmin.toastUpdatedTitle'), t('admin.gamesAdmin.toastUpdatedMsg'));
    } catch (error: any) {
      showToast.error(t('admin.packsAdmin.shared.updateFailedTitle'), error.data?.message || t('admin.packsAdmin.shared.systemError'));
      throw error;
    }
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    try {
      await deleteGame(selectedId).unwrap();
      showToast.success(t('admin.gamesAdmin.toastDeletedTitle'), t('admin.gamesAdmin.toastDeletedMsg'));
    } catch (error: any) {
      showToast.error(t('admin.packsAdmin.shared.deleteFailedTitle'), error.data?.message || t('admin.packsAdmin.shared.systemError'));
    } finally {
      setIsDeleteDialogOpen(false);
    }
  };

  if (isLoading) return <LoadingScreen message={t('admin.gamesAdmin.loading')} />;
  if (isError) return <ErrorScreen title={t('admin.gamesAdmin.errorTitle')} message={t('admin.packsAdmin.shared.pleaseTryAgain')} />;

  const gamesData = response?.data;
  const games: Game[] = gamesData?.items || [];

  return (
    <>
      <PageMeta title={t('admin.gamesAdmin.metaTitle')} description={t('admin.gamesAdmin.metaDesc')} />

      <div className="flex flex-col h-full overflow-hidden">
        <div>
          <Breadcrumbs items={[
            { label: t('common.home'), path: '/dashboard/admin' },
            { label: t('admin.gamesAdmin.breadcrumb') }
          ]} />

          <div className="py-5 flex justify-between gap-6">
            <PageHeader
              chipText={t('admin.gamesAdmin.chip')}
              titlePrefix={t('admin.gamesAdmin.titlePrefix')}
              gradientText={t('admin.gamesAdmin.gradientText')}
              description={t('admin.gamesAdmin.description')}
            />
            <div className="flex justify-end items-center">
              <GlassLaunchButton
                title={t('admin.gamesAdmin.addBtnTitle')}
                subtitle={t('admin.gamesAdmin.addBtnSubtitle')}
                iconName="auto_awesome"
                variant="cyan"
                onClick={() => setIsAddModalOpen(true)}
              />
            </div>
          </div>
        </div>

        <GenericTable<Game>
          items={games}
          columns={getGamesTableColumns()}
          actions={getGamesTableActions(
            (game) => navigate(`/dashboard/admin/games/${game.id}`),
            (game) => {
              setSelectedId(game.id);
              setIsDeleteDialogOpen(true);
            }
          )}
          searchOption={{
            placeholder: t('admin.gamesAdmin.searchPlaceholder'),
            value: searchTerm,
            onChange: (val) => { setSearchTerm(val); setPage(1); }
          }}
          paginationData={gamesData}
          onPageChange={setPage}
          onPageSizeChange={(size) => { setPageSize(size); setPage(1); }}
          filterOptions={{
            fields: [],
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
          responsiveStyle="stacked"
        />

        <AddGameModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSuccess={() => refetch()}
        />

        <ConfirmationDialog
          isOpen={isDeleteDialogOpen}
          onClose={() => setIsDeleteDialogOpen(false)}
          onConfirm={handleDelete}
          title={t('admin.gamesAdmin.deleteTitle')}
          description={t('admin.gamesAdmin.deleteDesc')}
          confirmText={t('common.delete')}
          variant="danger"
          isLoading={isDeleting}
        />
      </div>
    </>
  );
}
