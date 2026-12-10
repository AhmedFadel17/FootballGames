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
import { Country } from "@/types";
import { useDeleteCountryMutation, useGetCountriesQuery, useUpdateCountryMutation } from "@/store/apis";
import { showToast } from "@/utils/toast";

import AddCountryModal from "./components/AddCountryModal";
import { getCountryTableColumns, getCountryTableActions } from "./components/CountriesTableConfig";

export default function CountriesPage() {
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

  const { data: response, isLoading, isError, refetch } = useGetCountriesQuery({
    page,
    per_page: pageSize,
    ...queryState.filters,
    sort_by: queryState.orderBy,
    sort_order: queryState.sortOrder,
    search: searchTerm,
  });

  const [deleteCountry, { isLoading: isDeleting }] = useDeleteCountryMutation();
  const [updateCountry] = useUpdateCountryMutation();

  const handleSaveRow = async (updatedCountry: Country) => {
    try {
      await updateCountry({
        id: updatedCountry.id,
        body: {
          name: updatedCountry.name,
          code: updatedCountry.code,
          popularity: updatedCountry.popularity,
          continent_id: updatedCountry.continent_id,
          is_federation: updatedCountry.is_federation,
          img_src: updatedCountry.img_src,
        },
      }).unwrap();
      showToast.success(t('admin.countries.updatedTitle'), t('admin.countries.updatedDesc'));
    } catch (error: any) {
      showToast.error(t('admin.modals.updateFailed'), error.data?.message || t('admin.modals.systemError'));
      throw error;
    }
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    try {
      await deleteCountry(selectedId).unwrap();
      showToast.success(t('admin.countries.deletedTitle'), t('admin.countries.deletedDesc'));
    } catch (error: any) {
      showToast.error(t('admin.modals.deletionFailed'), error.data?.message || t('admin.modals.systemError'));
    } finally {
      setIsDeleteDialogOpen(false);
    }
  };

  if (isLoading) return <LoadingScreen message={t('admin.countries.loading')} />;
  if (isError) return <ErrorScreen title={t('admin.countries.fetchError')} message={t('admin.modals.pleaseTryAgain')} />;

  const countriesData = response?.data;
  const countries: Country[] = countriesData?.items || [];

  return (
    <>
      <PageMeta title={t('admin.countries.metaTitle')} description={t('admin.countries.metaDesc')} />

      <div className="flex flex-col h-full overflow-hidden">
        <div>
          <Breadcrumbs items={[
            { label: t('nav.home'), path: '/dashboard/admin' },
            { label: t('nav.countries') }
          ]} />

          <div className="py-5 flex justify-between gap-6">
            <PageHeader
              chipText={t('admin.countries.chip')}
              titlePrefix={t('admin.countries.titlePrefix')}
              gradientText={t('admin.countries.gradientText')}
              description={t('admin.countries.description')}
            />
            <div className="flex justify-end items-center">
              <GlassLaunchButton
                title={t('admin.countries.addTitle')}
                subtitle={t('admin.countries.addSubtitle')}
                iconName="auto_awesome"
                variant="cyan"
                onClick={() => setIsAddModalOpen(true)}
              />
            </div>
          </div>
        </div>

        <GenericTable<Country>
          items={countries}
          columns={getCountryTableColumns()}
          actions={getCountryTableActions(
            (country) => navigate(`/dashboard/admin/countries/${country.id}`),
            (country) => {
              setSelectedId(country.id);
              setIsDeleteDialogOpen(true);
            }
          )}
          searchOption={{
            placeholder: t('admin.countries.searchPlaceholder'),
            value: searchTerm,
            onChange: (val) => { setSearchTerm(val); setPage(1); }
          }}
          paginationData={countriesData}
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

        <AddCountryModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSuccess={() => refetch()}
        />

        <ConfirmationDialog
          isOpen={isDeleteDialogOpen}
          onClose={() => setIsDeleteDialogOpen(false)}
          onConfirm={handleDelete}
          title={t('admin.countries.removeTitle')}
          description={t('admin.countries.removeDesc')}
          confirmText={t('common.delete')}
          variant="danger"
          isLoading={isDeleting}
        />
      </div>
    </>
  );
}
