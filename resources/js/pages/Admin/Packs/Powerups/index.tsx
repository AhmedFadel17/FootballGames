import { useState } from "react";
import { useTranslation } from "react-i18next";
import PageMeta from "@/components/common/PageMeta";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { PageHeader } from "@/components/ui/PageHeader";
import GlassLaunchButton from "@/components/ui/Buttons/GlassLaunchButton";
import ConfirmationDialog from "@/components/ui/Feedback/ConfirmationDialog";
import { GenericTable } from "@/components/ui/Tables/GenericTable";
import { ErrorScreen, LoadingScreen } from "@/components/ui/Feedback/StatusScreens";
import { Powerup } from "@/types";
import { useDeletePowerupMutation, useGetPowerupsQuery, useUpdatePowerupMutation } from "@/store/apis";
import { showToast } from "@/utils/toast";
import AddPowerupModal from "./components/AddPowerupModal";

import { FilterGroupConfig } from "@/components/ui/Grids/GenericDataGrid";
import { getPowerupTableActions, getPowerupTableColumns } from "./components/PowerupsTableConfig";

export default function PowerupsPage() {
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

  const { data: response, isLoading, isError, refetch } = useGetPowerupsQuery({
    page,
    per_page: pageSize,
    ...queryState.filters,
    sort_by: queryState.orderBy,
    sort_order: queryState.sortOrder,
    search: searchTerm,
  });

  const [deletePowerup, { isLoading: isDeleting }] = useDeletePowerupMutation();
  const [updatePowerup] = useUpdatePowerupMutation();

  const handleSaveRow = async (updatedPowerup: Powerup) => {
    const originalPowerup = powerups.find((p) => p.id === updatedPowerup.id);

    if (!originalPowerup) return;
    const changedFields: Partial<Powerup> = {};

    (Object.keys(updatedPowerup) as (keyof Powerup)[]).forEach((key) => {
      if (key === 'id') return;

      if (updatedPowerup[key] !== originalPowerup[key]) {
        changedFields[key] = updatedPowerup[key] as any;
      }
    });

    if (Object.keys(changedFields).length === 0) {
      showToast.info(t('admin.packsAdmin.shared.noChangesTitle'), t('admin.packsAdmin.shared.noChangesMsg'));
      return;
    }

    try {
      await updatePowerup({
        id: updatedPowerup.id,
        body: changedFields,
      }).unwrap();
      showToast.success(t('admin.powerups.toastUpdatedTitle'), t('admin.powerups.toastUpdatedMsg'));
    } catch (error: any) {
      showToast.error(t('admin.packsAdmin.shared.updateFailedTitle'), error.data?.message || t('admin.packsAdmin.shared.systemError'));
      throw error;
    }
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    try {
      await deletePowerup(selectedId).unwrap();
      showToast.success(t('admin.powerups.toastDeletedTitle'), t('admin.powerups.toastDeletedMsg'));
    } catch (error: any) {
      showToast.error(t('admin.packsAdmin.shared.deleteFailedTitle'), error.data?.message || t('admin.packsAdmin.shared.systemError'));
    } finally {
      setIsDeleteDialogOpen(false);
    }
  };

  const filterFields: FilterGroupConfig[] = [];

  if (isLoading) return <LoadingScreen message={t('admin.powerups.loading')} />;
  if (isError) return <ErrorScreen title={t('admin.powerups.errorTitle')} message={t('admin.packsAdmin.shared.pleaseTryAgain')} />;

  const powerupsData = response?.data;
  const powerups: Powerup[] = powerupsData?.items || [];

  return (
    <>
      <PageMeta title={t('admin.powerups.metaTitle')} description={t('admin.powerups.metaDesc')} />

      <div className="max-w-full flex flex-col h-full overflow-hidden">
        <div>
          <Breadcrumbs items={[
            { label: t('common.home'), path: '/dashboard' },
            { label: t('admin.powerups.breadcrumb') }
          ]} />

          <div className="py-5 flex justify-between gap-6">
            <PageHeader
              chipText={t('admin.powerups.chip')}
              titlePrefix={t('admin.powerups.titlePrefix')}
              gradientText={t('admin.powerups.gradientText')}
              description={t('admin.powerups.description')}
            />
            <div className="flex justify-end items-center">
              <GlassLaunchButton
                title={t('admin.powerups.addBtnTitle')}
                subtitle={t('admin.powerups.addBtnSubtitle')}
                iconName="auto_awesome"
                variant="cyan"
                onClick={() => setIsAddModalOpen(true)}
              />
            </div>
          </div>
        </div>

        <GenericTable<Powerup>
          items={powerups}
          columns={getPowerupTableColumns()}
          actions={getPowerupTableActions(
            (powerup) => {
              setSelectedId(powerup.id);
              setIsDeleteDialogOpen(true);
            }
          )}
          searchOption={{
            placeholder: t('admin.powerups.searchPlaceholder'),
            value: searchTerm,
            onChange: (val) => { setSearchTerm(val); setPage(1); }
          }}
          paginationData={powerupsData}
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

        <AddPowerupModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSuccess={() => refetch()}
        />

        <ConfirmationDialog
          isOpen={isDeleteDialogOpen}
          onClose={() => setIsDeleteDialogOpen(false)}
          onConfirm={handleDelete}
          title={t('admin.powerups.deleteTitle')}
          description={t('admin.powerups.deleteDesc')}
          confirmText={t('common.delete')}
          variant="danger"
          isLoading={isDeleting}
        />
      </div>
    </>
  );
}
