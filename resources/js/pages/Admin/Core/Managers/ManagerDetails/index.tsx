import { useTranslation } from 'react-i18next';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetManagerByIdQuery } from '@/store/apis';
import PageMeta from '@/components/common/PageMeta';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import { ErrorScreen, LoadingScreen } from '@/components/ui/Feedback/StatusScreens';
import { PageHeader } from '@/components/ui/PageHeader';
import Button from '@/components/ui/Buttons/Button';

export default function ManagerDetails() {
    const { t } = useTranslation();
    const { id: managerIdStr } = useParams<{ id: string }>();
    const managerId = parseInt(managerIdStr || '') || 0;
    const navigate = useNavigate();

    const { data: managerResponse, isLoading, isError } = useGetManagerByIdQuery(managerId);
    const manager = managerResponse?.data;

    if (isLoading) return <LoadingScreen message={t('admin.managers.details.loading')} accentColor="purple" />;
    if (isError || !manager) return <ErrorScreen title={t('admin.managers.details.notFoundTitle')} message={t('admin.managers.details.notFoundDesc')} />;

    const teamPeriods = manager.team_periods || [];

    return (
        <div className="space-y-8 pb-20 antialiased text-[#dae2fd]">
            <PageMeta
                title={`${manager.name} - ${t('nav.managerDetails')}`}
                description={t('admin.managers.details.description')}
            />

            {/* Breadcrumbs */}
            <Breadcrumbs items={[
                { label: t('nav.home'), path: '/dashboard/admin' },
                { label: t('nav.managers'), path: '/dashboard/admin/managers' },
                { label: manager.name, path: `/dashboard/admin/managers/${manager.id}` },
            ]} />

            {/* Page Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <PageHeader
                    chipText={`${manager.country?.name || t('common.international')} • ${t('admin.managers.details.headCoach')}`}
                    titlePrefix={`${manager.name} `}
                    gradientText={t('admin.managers.details.gradientText')}
                    description={t('admin.managers.details.description')}
                />
                <Button
                    variant="outline"
                    onClick={() => navigate('/dashboard/admin/managers')}
                    className="shrink-0 flex items-center gap-2"
                >
                    <span className="material-symbols-outlined text-sm rtl:rotate-180">arrow_back</span>
                    {t('admin.actions.backToManagers')}
                </Button>
            </div>

            {/* Hero / Spotlight Card */}
            <div className="glass-card rounded-3xl p-8 lg:p-10 border border-white/10 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 bg-gradient-to-br from-white/5 via-dashboard-bg/80 to-accent-purple/5">
                <div className="absolute top-0 end-0 w-96 h-96 bg-accent-purple/10 blur-[100px] pointer-events-none" />

                <div className="flex flex-col md:flex-row items-center gap-6 relative z-10 w-full md:w-auto">
                    {/* Manager Avatar */}
                    <div className="w-28 h-28 md:w-36 md:h-36 rounded-2xl bg-white/5 p-2 border border-white/10 shrink-0 flex items-center justify-center shadow-2xl relative overflow-hidden group">
                        {manager.img_src ? (
                            <img
                                src={manager.img_src}
                                alt={manager.name}
                                className="w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-300"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).style.display = 'none';
                                }}
                            />
                        ) : (
                            <span className="material-symbols-outlined text-5xl text-white/30">sports</span>
                        )}
                    </div>

                    <div className="text-center md:text-start space-y-2">
                        <span className="text-xs font-black uppercase tracking-wider text-accent-cyan bg-accent-cyan/10 px-3 py-1 rounded-full border border-accent-cyan/20">
                            {t('admin.managers.details.roleBadge')}
                        </span>

                        <h1 className="text-3xl lg:text-4xl font-headline font-bold text-white tracking-tight">
                            {manager.name}
                        </h1>

                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-white/60 pt-2">
                            {manager.country && (
                                <div className="flex items-center gap-1.5">
                                    {manager.country.img_src && (
                                        <img src={manager.country.img_src} alt={manager.country.name} className="w-4 h-3 object-cover rounded-sm" />
                                    )}
                                    <span>{manager.country.name}</span>
                                </div>
                            )}
                            <div className="flex items-center gap-1">
                                <span className="material-symbols-outlined text-sm text-accent-cyan">star</span>
                                <span>{t('admin.managers.details.popularityStat', { value: manager.popularity ?? 0 })}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Stats Grid */}
                <div className="relative z-10 flex items-center gap-4 w-full md:w-auto shrink-0 pt-4 md:pt-0 border-t md:border-t-0 md:border-s border-white/10 md:ps-8">
                    <div className="glass-card p-5 rounded-2xl border border-white/5 text-center min-w-[120px]">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-white/40 block mb-1">
                            {t('admin.managers.details.clubsManaged')}
                        </span>
                        <span className="text-2xl font-black text-accent-cyan">{teamPeriods.length}</span>
                    </div>
                </div>
            </div>

            {/* Career / Managed Teams Section */}
            <div className="space-y-6">
                <h3 className="text-2xl font-headline font-bold text-white flex items-center gap-2">
                    <span className="material-symbols-outlined text-accent-cyan">history_edu</span>
                    {t('admin.managers.details.historyTitle')}
                </h3>

                {teamPeriods.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {teamPeriods.map((period) => (
                            <div
                                key={period.id}
                                className="glass-card rounded-2xl p-6 border border-white/10 hover:border-accent-cyan/30 transition-all duration-300 flex flex-col justify-between space-y-4 group"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-xl bg-white/5 p-2 border border-white/10 shrink-0 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                                        {period.team?.img_src ? (
                                            <img src={period.team.img_src} alt={period.team.name} className="w-full h-full object-contain filter drop-shadow" />
                                        ) : (
                                            <span className="material-symbols-outlined text-white/30 text-2xl">shield</span>
                                        )}
                                    </div>
                                    <div>
                                        <h4 className="text-base font-bold text-white group-hover:text-accent-cyan transition-colors">
                                            {period.team?.name || t('admin.teams.teamFallback', { id: period.team_id })}
                                        </h4>
                                        {period.team?.abbr && (
                                            <span className="text-xs font-semibold text-accent-cyan bg-accent-cyan/10 px-2 py-0.5 rounded border border-accent-cyan/20 inline-block mt-1">
                                                {period.team.abbr}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs text-white/50">
                                    <span className="flex items-center gap-1">
                                        <span className="material-symbols-outlined text-sm text-accent-cyan">date_range</span>
                                        {period.start_date ? new Date(period.start_date).getFullYear() : t('common.na')} — {period.end_date ? new Date(period.end_date).getFullYear() : t('admin.managers.details.present')}
                                    </span>
                                    <span className="font-bold text-white/80">
                                        {!period.end_date ? t('admin.managers.details.currentManager') : t('admin.managers.details.completed')}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="glass-card rounded-2xl p-12 text-center border border-white/5 space-y-3 text-white/40">
                        <span className="material-symbols-outlined text-4xl text-white/20">shield</span>
                        <p className="text-sm">{t('admin.managers.details.noHistory')}</p>
                    </div>
                )}
            </div>
        </div>
    );
}
