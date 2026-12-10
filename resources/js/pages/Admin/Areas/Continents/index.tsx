import { useState } from "react";
import { useTranslation } from "react-i18next";
import PageMeta from "@/components/common/PageMeta";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { PageHeader } from "@/components/ui/PageHeader";
import GlassLaunchButton from "@/components/ui/Buttons/GlassLaunchButton";
import ConfirmationDialog from "@/components/ui/Feedback/ConfirmationDialog";
import { GenericTable } from "@/components/ui/Tables/GenericTable";
import { ErrorScreen, LoadingScreen } from "@/components/ui/Feedback/StatusScreens";
import { Continent } from "@/types";
import { showToast } from "@/utils/toast";
import AddContinentModal from "./components/AddContinentModal";
import { useDeleteContinentMutation, useGetContinentsQuery, useUpdateContinentMutation } from "@/store/apis";
import { getContinentTableActions, getContinentTableColumns } from "./components/ContinentsTableConfig";

export default function ContinentsPage() {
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

  const { data: response, isLoading, isError, refetch } = useGetContinentsQuery({
    page,
    per_page: pageSize,
    ...queryState.filters,
    sort_by: queryState.orderBy,
    sort_order: queryState.sortOrder,
    search: searchTerm,
  });

  const [deleteContinent, { isLoading: isDeleting }] = useDeleteContinentMutation();
  const [updateContinent] = useUpdateContinentMutation();

  const handleSaveRow = async (updatedContinent: Continent) => {
    try {
      await updateContinent({
        id: updatedContinent.id,
        body: {
          name: updatedContinent.name,
          code: updatedContinent.code,
          popularity: Number(updatedContinent.popularity),
          img_src: updatedContinent.img_src,
        },
      }).unwrap();
      showToast.success(t('admin.continents.updatedTitle'), t('admin.continents.updatedDesc'));
    } catch (error: any) {
      showToast.error(t('admin.modals.updateFailed'), error.data?.message || t('admin.modals.systemError'));
      throw error;
    }
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    try {
      await deleteContinent(selectedId).unwrap();
      showToast.success(t('admin.continents.deletedTitle'), t('admin.continents.deletedDesc'));
    } catch (error: any) {
      showToast.error(t('admin.modals.deletionFailed'), error.data?.message || t('admin.modals.systemError'));
    } finally {
      setIsDeleteDialogOpen(false);
    }
  };

  if (isLoading) return <LoadingScreen message={t('admin.continents.loading')} />;
  if (isError) return <ErrorScreen title={t('admin.continents.fetchError')} message={t('admin.modals.pleaseTryAgain')} />;

  const continentsData = response?.data;
  const continents: Continent[] = continentsData?.items || [];

  return (
    <>
      <PageMeta title={t('admin.continents.metaTitle')} description={t('admin.continents.metaDesc')} />

      <div className="flex flex-col h-full overflow-hidden">
        <div>
          <Breadcrumbs items={[
            { label: t('nav.home'), path: '/dashboard/admin' },
            { label: t('nav.continents') }
          ]} />

          <div className="py-5 flex justify-between gap-6">
            <PageHeader
              chipText={t('admin.continents.chip')}
              titlePrefix={t('admin.continents.titlePrefix')}
              gradientText={t('admin.continents.gradientText')}
              description={t('admin.continents.description')}
            />
            <div className="flex justify-end items-center">
              <GlassLaunchButton
                title={t('admin.continents.addTitle')}
                subtitle={t('admin.continents.addSubtitle')}
                iconName="auto_awesome"
                variant="cyan"
                onClick={() => setIsAddModalOpen(true)}
              />
            </div>
          </div>
        </div>

        <GenericTable<Continent>
          items={continents}
          columns={getContinentTableColumns()}
          actions={getContinentTableActions((continent) => {
            setSelectedId(continent.id);
            setIsDeleteDialogOpen(true);
          })}
          searchOption={{
            placeholder: t('admin.continents.searchPlaceholder'),
            value: searchTerm,
            onChange: (val) => { setSearchTerm(val); setPage(1); }
          }}
          paginationData={continentsData}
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

        <AddContinentModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSuccess={() => refetch()}
        />

        <ConfirmationDialog
          isOpen={isDeleteDialogOpen}
          onClose={() => setIsDeleteDialogOpen(false)}
          onConfirm={handleDelete}
          title={t('admin.continents.removeTitle')}
          description={t('admin.continents.removeDesc')}
          confirmText={t('common.delete')}
          variant="danger"
          isLoading={isDeleting}
        />
      </div>
    </>
  );
}
