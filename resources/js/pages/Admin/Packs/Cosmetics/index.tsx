import { useState } from "react";
import { useTranslation } from "react-i18next";
import PageMeta from "@/components/common/PageMeta";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { PageHeader } from "@/components/ui/PageHeader";
import GlassLaunchButton from "@/components/ui/Buttons/GlassLaunchButton";
import ConfirmationDialog from "@/components/ui/Feedback/ConfirmationDialog";
import { GenericTable } from "@/components/ui/Tables/GenericTable";
import { ErrorScreen, LoadingScreen } from "@/components/ui/Feedback/StatusScreens";
import { Cosmetic } from "@/types";
import { useDeleteCosmeticMutation, useGetCosmeticsQuery, useUpdateCosmeticMutation } from "@/store/apis";
import { showToast } from "@/utils/toast";
import AddCosmeticModal from "./components/AddCosmeticModal";

import { FilterGroupConfig } from "@/components/ui/Grids/GenericDataGrid";
import { getCosmeticTableActions, getCosmeticTableColumns } from "./components/CosmeticsTableConfig";

export default function CosmeticsPage() {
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

  const { data: response, isLoading, isError, refetch } = useGetCosmeticsQuery({
    page,
    per_page: pageSize,
    ...queryState.filters,
    sort_by: queryState.orderBy,
    sort_order: queryState.sortOrder,
    search: searchTerm,
  });

  const [deleteCosmetic, { isLoading: isDeleting }] = useDeleteCosmeticMutation();
  const [updateCosmetic] = useUpdateCosmeticMutation();

  const handleSaveRow = async (updatedCosmetic: Cosmetic) => {
    const originalCosmetic = cosmetics.find((p) => p.id === updatedCosmetic.id);

    if (!originalCosmetic) return;
    const changedFields: Partial<Cosmetic> = {};

    (Object.keys(updatedCosmetic) as (keyof Cosmetic)[]).forEach((key) => {
      if (key === 'id') return;

      if (updatedCosmetic[key] !== originalCosmetic[key]) {
        changedFields[key] = updatedCosmetic[key] as any;
      }
    });

    if (Object.keys(changedFields).length === 0) {
      showToast.info(t('admin.packsAdmin.shared.noChangesTitle'), t('admin.packsAdmin.shared.noChangesMsg'));
      return;
    }

    try {
      await updateCosmetic({
        id: updatedCosmetic.id,
        body: changedFields,
      }).unwrap();
      showToast.success(t('admin.cosmetics.toastUpdatedTitle'), t('admin.cosmetics.toastUpdatedMsg'));
    } catch (error: any) {
      showToast.error(t('admin.packsAdmin.shared.updateFailedTitle'), error.data?.message || t('admin.packsAdmin.shared.systemError'));
      throw error;
    }
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    try {
      await deleteCosmetic(selectedId).unwrap();
      showToast.success(t('admin.cosmetics.toastDeletedTitle'), t('admin.cosmetics.toastDeletedMsg'));
    } catch (error: any) {
      showToast.error(t('admin.packsAdmin.shared.deleteFailedTitle'), error.data?.message || t('admin.packsAdmin.shared.systemError'));
    } finally {
      setIsDeleteDialogOpen(false);
    }
  };

  const filterFields: FilterGroupConfig[] = [];

  if (isLoading) return <LoadingScreen message={t('admin.cosmetics.loading')} />;
  if (isError) return <ErrorScreen title={t('admin.cosmetics.errorTitle')} message={t('admin.packsAdmin.shared.pleaseTryAgain')} />;

  const cosmeticsData = response?.data;
  const cosmetics: Cosmetic[] = cosmeticsData?.items || [];

  return (
    <>
      <PageMeta title={t('admin.cosmetics.metaTitle')} description={t('admin.cosmetics.metaDesc')} />

      <div className="max-w-full flex flex-col h-full overflow-hidden">
        <div>
          <Breadcrumbs items={[
            { label: t('common.home'), path: '/dashboard' },
            { label: t('admin.cosmetics.breadcrumb') }
          ]} />

          <div className="py-5 flex justify-between gap-6">
            <PageHeader
              chipText={t('admin.cosmetics.chip')}
              titlePrefix={t('admin.cosmetics.titlePrefix')}
              gradientText={t('admin.cosmetics.gradientText')}
              description={t('admin.cosmetics.description')}
            />
            <div className="flex justify-end items-center">
              <GlassLaunchButton
                title={t('admin.cosmetics.addBtnTitle')}
                subtitle={t('admin.cosmetics.addBtnSubtitle')}
                iconName="auto_awesome"
                variant="cyan"
                onClick={() => setIsAddModalOpen(true)}
              />
            </div>
          </div>
        </div>

        <GenericTable<Cosmetic>
          items={cosmetics}
          columns={getCosmeticTableColumns()}
          actions={getCosmeticTableActions(
            (cosmetic) => {
              setSelectedId(cosmetic.id);
              setIsDeleteDialogOpen(true);
            }
          )}
          searchOption={{
            placeholder: t('admin.cosmetics.searchPlaceholder'),
            value: searchTerm,
            onChange: (val) => { setSearchTerm(val); setPage(1); }
          }}
          paginationData={cosmeticsData}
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

        <AddCosmeticModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSuccess={() => refetch()}
        />

        <ConfirmationDialog
          isOpen={isDeleteDialogOpen}
          onClose={() => setIsDeleteDialogOpen(false)}
          onConfirm={handleDelete}
          title={t('admin.cosmetics.deleteTitle')}
          description={t('admin.cosmetics.deleteDesc')}
          confirmText={t('common.delete')}
          variant="danger"
          isLoading={isDeleting}
        />
      </div>
    </>
  );
}
