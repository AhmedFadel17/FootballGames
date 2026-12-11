import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useNavigate } from 'react-router-dom';
import {
    useGetCompetitionByIdQuery,
    useGetCompetitionSeasonsQuery,
    useDeleteCompetitionSeasonMutation,
    useGetCompetitionTeamsQuery,
} from '@/store/apis';
import PageMeta from '@/components/common/PageMeta';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import { ErrorScreen, LoadingScreen } from '@/components/ui/Feedback/StatusScreens';
import { PageHeader } from '@/components/ui/PageHeader';
import Button from '@/components/ui/Buttons/Button';
import { CompetitionSeason, CompetitionType, Team } from '@/types';
import { GenericDataGrid } from '@/components/ui/Grids/GenericDataGrid';
import ConfirmationDialog from '@/components/ui/Feedback/ConfirmationDialog';
import { showToast } from '@/utils/toast';

import CompetitionHero from './components/CompetitionHero';
import CompetitionSeasonCard from './components/CompetitionSeasonCard';
import CompetitionTeamCard from './components/CompetitionTeamCard';
import EditWinnerModal from './components/EditWinnerModal';
import CreateCompetitionSeasonModal from './components/CreateCompetitionSeasonModal';

export default function CompetitionDetails() {
    const { t } = useTranslation();
    const { id: competitionIdStr } = useParams<{ id: string }>();
    const competitionId = parseInt(competitionIdStr || '') || 0;
    const navigate = useNavigate();

    // Active Tab state ('seasons' | 'teams')
    const [activeTab, setActiveTab] = useState<'seasons' | 'teams'>('seasons');

    // Seasons pagination & sort
    const [seasonsPage, setSeasonsPage] = useState(1);
    const [seasonsPageSize, setSeasonsPageSize] = useState(8);
    const [seasonsQueryState, setSeasonsQueryState] = useState({
        orderBy: 'season.start_year',
        sortOrder: 'desc' as 'asc' | 'desc'
    });

    // Teams pagination & search
    const [teamsPage, setTeamsPage] = useState(1);
    const [teamsPageSize, setTeamsPageSize] = useState(8);
    const [teamsSearch, setTeamsSearch] = useState('');

    // Modal & Action states
    const [isCreateSeasonOpen, setIsCreateSeasonOpen] = useState(false);
    const [selectedSeasonForEdit, setSelectedSeasonForEdit] = useState<CompetitionSeason | null>(null);
    const [isEditWinnerOpen, setIsEditWinnerOpen] = useState(false);
    const [selectedSeasonToDelete, setSelectedSeasonToDelete] = useState<number | null>(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

    // Queries
    const { data: competitionResponse, isLoading: isCompetitionLoading } = useGetCompetitionByIdQuery(competitionId);

    const { data: seasonsResponse, isLoading: isSeasonsLoading, error: seasonsError } = useGetCompetitionSeasonsQuery({
        competition_id: competitionId,
        page: seasonsPage,
        per_page: seasonsPageSize,
        sort_by: seasonsQueryState.orderBy,
        sort_order: seasonsQueryState.sortOrder
    });

    const competition = competitionResponse?.data;

    const { data: teamsResponse, isLoading: isTeamsLoading, error: teamsError } = useGetCompetitionTeamsQuery({
        id: competitionId,
        page: teamsPage,
        per_page: teamsPageSize,
        searchQuery: teamsSearch,
    }, { skip: !competition });

    const [deleteCompetitionSeason, { isLoading: isDeletingSeason }] = useDeleteCompetitionSeasonMutation();

    const seasonsData = seasonsResponse?.data;
    const seasons: CompetitionSeason[] = seasonsData?.items || [];

    const teamsData = teamsResponse?.data;
    const teams: Team[] = teamsData?.items || [];

    const handleDeleteSeason = async () => {
        if (!selectedSeasonToDelete) return;

        try {
            await deleteCompetitionSeason(selectedSeasonToDelete).unwrap();
            showToast.success(t('admin.competitions.details.seasonDeletedTitle'), t('admin.competitions.details.seasonDeletedDesc'));
        } catch (error: any) {
            showToast.error(t('admin.modals.deletionFailed'), error.data?.message || t('admin.competitions.details.seasonDeleteFailed'));
        } finally {
            setIsDeleteDialogOpen(false);
            setSelectedSeasonToDelete(null);
        }
    };

    const seasonSortConfig = {
        currentOrderBy: seasonsQueryState.orderBy,
        currentSortOrder: seasonsQueryState.sortOrder,
        options: [
            { label: t('admin.filters.newestFirst'), orderBy: 'season.start_year', sortOrder: 'desc' as const },
            { label: t('admin.filters.oldestFirst'), orderBy: 'season.start_year', sortOrder: 'asc' as const },
        ],
        onChange: (newOrderBy: string, newSortOrder: 'asc' | 'desc') => {
            setSeasonsQueryState({ orderBy: newOrderBy, sortOrder: newSortOrder });
            setSeasonsPage(1);
        }
    };

    if (isCompetitionLoading) return <LoadingScreen message={t('admin.competitions.details.loading')} accentColor="purple" />;
    if (!competition) return <ErrorScreen title={t('admin.competitions.details.notFoundTitle')} message={t('admin.competitions.details.notFoundDesc')} />;

    const rawTypeKey = typeof competition.type === 'number'
        ? CompetitionType[competition.type]
        : String(competition.type || '');
    const typeLabel = rawTypeKey
        ? t(`admin.modals.competitionTypes.${rawTypeKey}`, { defaultValue: rawTypeKey.replace(/_/g, ' ') })
        : '';

    return (
        <div className="space-y-8 pb-20 antialiased text-slate-900 dark:text-on-surface">
            <PageMeta
                title={`${competition.name} - ${t('nav.competitionDetails')}`}
                description={t('admin.competitions.details.description')}
            />

            {/* Breadcrumbs */}
            <Breadcrumbs items={[
                { label: t('nav.home'), path: '/dashboard' },
                { label: t('nav.competitions'), path: '/dashboard/admin/competitions' },
                { label: competition.name },
            ]} />

            {/* Page Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <PageHeader
                    chipText={`${competition.country?.name || t('common.international')} • ${typeLabel}`}
                    titlePrefix={`${competition.name}`}
                    gradientText={t('admin.competitions.details.gradientText')}
                    description={t('admin.competitions.details.description')}
                />
                <Button
                    variant="secondary"
                    size="md"
                    onClick={() => navigate('/dashboard/admin/competitions')}
                    startIcon={<span className="material-symbols-outlined text-base rtl:rotate-180">arrow_back</span>}
                    className="shrink-0"
                >
                    {t('admin.actions.backToCompetitions')}
                </Button>
            </div>

            {/* Competition Hero Section */}
            <CompetitionHero competition={competition} />

            {/* Navigation Tabs */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-4">
                <div className="flex gap-2.5">
                    <button
                        onClick={() => setActiveTab('seasons')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-200 ${activeTab === 'seasons'
                            ? 'bg-primary text-white shadow-sm'
                            : 'bg-white dark:bg-surface-container text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-surface-container-high border border-slate-200 dark:border-white/10'
                            }`}
                    >
                        <span className="material-symbols-outlined text-base">calendar_month</span>
                        {t('admin.competitions.details.seasonsTab', { count: seasonsData?.totalCount ?? seasons.length })}
                    </button>

                    <button
                        onClick={() => setActiveTab('teams')}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all duration-300 ${activeTab === 'teams'
                            ? 'bg-accent-cyan text-[#0b0e17] shadow-lg shadow-accent-cyan/20'
                            : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white border border-white/5'
                            }`}
                    >
                        <span className="material-symbols-outlined text-base">shield</span>
                        {t('admin.competitions.details.teamsTab', { count: teamsData?.totalCount ?? teams.length })}
                    </button>
                </div>

                <Button
                    variant="primary"
                    onClick={() => setIsCreateSeasonOpen(true)}
                    className="flex items-center gap-2"
                >
                    <span className="material-symbols-outlined text-sm">add</span>
                    {t('admin.competitions.details.addSeason')}
                </Button>
            </div>

            {/* Tab 1: Seasons */}
            {activeTab === 'seasons' && (
                <div>
                    <GenericDataGrid<CompetitionSeason>
                        items={seasons}
                        isLoading={isSeasonsLoading}
                        error={seasonsError}
                        loadingMessage={t('admin.seasons.loading')}
                        errorTitle={t('admin.modals.networkError')}
                        errorMessage={t('admin.competitions.details.fetchSeasonsError')}
                        emptyStateMessage={t('admin.competitions.details.noSeasonsFound')}
                        renderItem={(season) => (
                            <CompetitionSeasonCard
                                key={season.id}
                                competitionSeason={season}
                                onViewDetails={(id) => navigate(`/dashboard/admin/competition-seasons/${id}`)}
                                onEditWinner={(seasonItem) => {
                                    setSelectedSeasonForEdit(seasonItem);
                                    setIsEditWinnerOpen(true);
                                }}
                                onDelete={(id) => {
                                    setSelectedSeasonToDelete(id);
                                    setIsDeleteDialogOpen(true);
                                }}
                            />
                        )}
                        sortOption={seasonSortConfig}
                        paginationData={seasonsData}
                        onPageChange={(p) => setSeasonsPage(p)}
                        onPageSizeChange={(size) => { setSeasonsPageSize(size); setSeasonsPage(1); }}
                        cols={{ sm: 1, md: 2, lg: 4 }}
                    />
                </div>
            )}

            {/* Tab 2: Teams */}
            {activeTab === 'teams' && (
                <div className="space-y-6">
                    {/* Teams Search Bar */}
                    <div className="flex items-center gap-4 max-w-md">
                        <div className="relative flex-1">
                            <span className="material-symbols-outlined absolute start-3 top-1/2 -translate-y-1/2 text-white/40 text-sm">search</span>
                            <input
                                type="text"
                                placeholder={t('admin.competitions.details.searchTeamsPlaceholder')}
                                value={teamsSearch}
                                onChange={(e) => { setTeamsSearch(e.target.value); setTeamsPage(1); }}
                                className="w-full ps-9 pe-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-white/40 focus:outline-none focus:border-accent-cyan/50 transition-colors"
                            />
                        </div>
                    </div>

                    <GenericDataGrid<Team>
                        items={teams}
                        isLoading={isTeamsLoading}
                        error={teamsError}
                        loadingMessage={t('admin.teams.loading')}
                        errorTitle={t('admin.modals.networkError')}
                        errorMessage={t('admin.competitions.details.fetchTeamsError')}
                        emptyStateMessage={t('admin.competitions.details.noTeamsMatching')}
                        renderItem={(team) => (
                            <CompetitionTeamCard key={team.id} team={team} />
                        )}
                        paginationData={teamsData}
                        onPageChange={(p) => setTeamsPage(p)}
                        onPageSizeChange={(size) => { setTeamsPageSize(size); setTeamsPage(1); }}
                        cols={{ sm: 1, md: 2, lg: 4 }}
                    />
                </div>
            )}

            {/* Create Season Modal */}
            <CreateCompetitionSeasonModal
                isOpen={isCreateSeasonOpen}
                onClose={() => setIsCreateSeasonOpen(false)}
                competitionId={competitionId}
                competitionName={competition.name}
            />

            {/* Edit Winner Modal */}
            <EditWinnerModal
                isOpen={isEditWinnerOpen}
                onClose={() => {
                    setIsEditWinnerOpen(false);
                    setSelectedSeasonForEdit(null);
                }}
                competitionSeason={selectedSeasonForEdit}
                countryId={competition.country_id}
            />

            {/* Delete Season Confirmation Dialog */}
            <ConfirmationDialog
                isOpen={isDeleteDialogOpen}
                onClose={() => {
                    setIsDeleteDialogOpen(false);
                    setSelectedSeasonToDelete(null);
                }}
                onConfirm={handleDeleteSeason}
                title={t('admin.competitions.details.deleteSeasonTitle')}
                description={t('admin.competitions.details.deleteSeasonDesc')}
                confirmText={t('admin.competitions.details.deleteSeasonConfirm')}
                variant="danger"
                isLoading={isDeletingSeason}
            />
        </div>
    );
}
