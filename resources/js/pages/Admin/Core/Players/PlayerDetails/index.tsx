import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetPlayerByIdQuery } from '@/store/apis';
import PageMeta from '@/components/common/PageMeta';
import EntityDetailsShell from '@/components/ui/EntityDetailsShell';
import { ErrorScreen, LoadingScreen } from '@/components/ui/Feedback/StatusScreens';
import { PlayerPosition, PlayerPreferredFoot, PlayerSubPosition, TransferType } from '@/types/enums';
import PlayerStatsTable from './components/PlayerStatsTable';
import PlayerCareerSummaryTable from './components/PlayerCareerSummaryTable';

export default function PlayerDetails() {
    const { t } = useTranslation();
    const { id: playerIdStr } = useParams<{ id: string }>();
    const playerId = parseInt(playerIdStr || '') || 0;
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState<'career' | 'stats' | 'career_summary' | 'transfers'>('career');

    const { data: playerResponse, isLoading, isError } = useGetPlayerByIdQuery(playerId);
    const player = playerResponse?.data;

    if (isLoading) return <LoadingScreen message={t('admin.players.details.loading')} accentColor="cyan" />;
    if (isError || !player) return <ErrorScreen title={t('admin.players.details.notFoundTitle')} message={t('admin.players.details.notFoundDesc')} />;

    const rawPos = typeof player.position === 'number'
        ? PlayerPosition[player.position]
        : String(player.position || '');
    const positionLabel = rawPos
        ? t(`admin.modals.positions.${rawPos}`, { defaultValue: rawPos })
        : t('common.unknown');

    const rawSubPos = typeof player.sub_position === 'number'
        ? PlayerSubPosition[player.sub_position]
        : String(player.sub_position || '');
    const subPositionLabel = rawSubPos
        ? t(`admin.modals.subPositions.${rawSubPos}`, { defaultValue: rawSubPos })
        : t('common.unknown');

    const rawFoot = typeof player.preferred_foot === 'number'
        ? PlayerPreferredFoot[player.preferred_foot]
        : String(player.preferred_foot || '');
    const footLabel = rawFoot
        ? t(`admin.modals.feet.${rawFoot}`, { defaultValue: rawFoot })
        : t('common.na');

    const teamPeriods = player.team_periods || [];
    const stats = player.career_season_stats || [];
    const transfers = player.transfers || [];
    const careerSummaries = player.career_summaries || [];

    return (
        <>
            <PageMeta
                title={`${player.name} - ${t('nav.playerDetails')}`}
                description={t('admin.players.details.description')}
            />
            <EntityDetailsShell
                backTo="/dashboard/admin/players"
                backLabel={t('admin.actions.backToPlayers')}
                entityMeta={`ID: #${player.id}`}
                hero={
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                            <div className="relative shrink-0 w-24 h-24 rounded-xl bg-slate-100 dark:bg-surface-container-high border border-slate-200 dark:border-white/10 overflow-hidden flex items-center justify-center">
                                {player.img_src ? (
                                    <img
                                        src={player.img_src}
                                        alt={player.name}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).style.display = 'none';
                                        }}
                                    />
                                ) : (
                                    <span className="material-symbols-outlined text-4xl text-slate-400">sports_soccer</span>
                                )}
                            </div>
                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-3">
                                    <h1 className="font-headline text-2xl sm:text-3xl font-bold uppercase tracking-wide text-slate-900 dark:text-white">
                                        {player.name}
                                    </h1>
                                    {player.rating > 0 && (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-tertiary/15 border border-tertiary/40 text-xs font-bold text-amber-700 dark:text-tertiary tabular-nums">
                                            <span className="material-symbols-outlined text-sm">star</span>
                                            {t('admin.players.details.ratingBadge', { rating: player.rating })}
                                        </span>
                                    )}
                                </div>
                                {player.fullname && player.fullname !== player.name && (
                                    <p className="text-sm text-slate-500 dark:text-slate-400">{player.fullname}</p>
                                )}
                                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                    {player.country && (
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-surface-container-high border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200">
                                            {player.country.img_src && (
                                                <img src={player.country.img_src} alt={player.country.name} className="w-4 h-3 object-cover rounded-sm" />
                                            )}
                                            {player.country.name}
                                        </span>
                                    )}
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-surface-container-high border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200">
                                        <span className="material-symbols-outlined text-sm text-primary">sports_soccer</span>
                                        {positionLabel}{subPositionLabel && subPositionLabel !== t('common.unknown') ? ` / ${subPositionLabel}` : ''}
                                    </span>
                                    {player.height_cm > 0 && (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-surface-container-high border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-600 dark:text-slate-300">
                                            {t('admin.columns.cmValue', { value: player.height_cm })}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 shrink-0">
                            <div className="px-4 py-3 rounded-lg bg-slate-50 dark:bg-surface-container-high border border-slate-200 dark:border-white/10 text-center min-w-[110px]">
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                                    {t('admin.players.details.marketValue')}
                                </span>
                                <span className="text-lg font-headline font-bold text-primary tabular-nums">
                                    {player.market_value ? `€${(player.market_value / 1000000).toFixed(1)}M` : t('common.na')}
                                </span>
                            </div>
                            <div className="px-4 py-3 rounded-lg bg-slate-50 dark:bg-surface-container-high border border-slate-200 dark:border-white/10 text-center min-w-[110px]">
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                                    {t('admin.players.details.preferredFoot')}
                                </span>
                                <span className="text-lg font-headline font-bold text-slate-900 dark:text-white capitalize">{footLabel}</span>
                            </div>
                        </div>
                    </div>
                }
                tabs={[
                    { id: 'career', label: t('admin.players.details.careerClubsTab', { count: teamPeriods.length }), icon: 'shield' },
                    { id: 'career_summary', label: t('admin.players.details.careerSummaryTab', { count: careerSummaries.length }), icon: 'query_stats' },
                    { id: 'stats', label: t('admin.players.details.seasonStatsTab', { count: stats.length }), icon: 'bar_chart' },
                    { id: 'transfers', label: t('admin.players.details.transfersTab', { count: transfers.length }), icon: 'swap_horiz' },
                ]}
                activeTab={activeTab}
                onTabChange={(id) => setActiveTab(id as any)}
            >

            {/* Tab 1: Career Team Periods */}
            {activeTab === 'career' && (
                <div className="space-y-4">
                    {teamPeriods.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {teamPeriods.map((period) => (
                                <div key={period.id} className="glass-card p-5 rounded-2xl border border-white/10 hover:border-accent-cyan/30 transition-all flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-white/5 p-2 border border-white/10 shrink-0 flex items-center justify-center">
                                            {period.team?.img_src ? (
                                                <img src={period.team.img_src} alt={period.team.name} className="w-full h-full object-contain" />
                                            ) : (
                                                <span className="material-symbols-outlined text-white/30 text-xl">shield</span>
                                            )}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-white text-sm">{period.team?.name || t('admin.teams.teamFallback', { id: period.team_id })}</h4>
                                            <p className="text-xs text-white/50 mt-0.5">
                                                {period.start_date || t('common.unknown')} — {period.is_current ? t('admin.players.details.present') : (period.end_date || t('common.na'))}
                                            </p>
                                        </div>
                                    </div>
                                    {period.is_loan && (
                                        <span className="text-[10px] font-bold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
                                            {t('admin.players.details.loanBadge')}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="glass-card rounded-2xl p-12 text-center border border-white/5 text-white/40">
                            {t('admin.players.details.noCareerClubs')}
                        </div>
                    )}
                </div>
            )}
            {activeTab === 'career_summary' && (
                <div>
                    <PlayerCareerSummaryTable summaries={careerSummaries} />
                </div>
            )}

            {/* Tab 2: Season Stats */}
            {activeTab === 'stats' && (
                <div>
                    <PlayerStatsTable stats={stats} />
                </div>
            )}

            {/* Tab 3: Transfers */}
            {activeTab === 'transfers' && (
                <div>
                    {transfers.length > 0 ? (
                        <div className="glass-card rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                            <div className="overflow-x-auto">
                                <table className="w-full text-start border-collapse text-sm">
                                    <thead>
                                        <tr className="bg-white/5 text-[11px] font-black uppercase tracking-wider text-white/40 border-b border-white/10">
                                            <th className="py-4 px-6">{t('admin.players.details.dateCol')}</th>
                                            <th className="py-4 px-6">{t('admin.players.details.fromTeamCol')}</th>
                                            <th className="py-4 px-6">{t('admin.players.details.toTeamCol')}</th>
                                            <th className="py-4 px-4 text-center">{t('admin.players.details.typeCol')}</th>
                                            <th className="py-4 px-6 text-end">{t('admin.players.details.feeCol')}</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {transfers.map((tr) => {
                                            const rawTrType = TransferType[tr.transfer_type as keyof typeof TransferType] || String(tr.transfer_type || '');
                                            return (
                                                <tr key={tr.id} className="hover:bg-white/5 transition-colors">
                                                    <td className="py-4 px-6 text-white/80">
                                                        {tr.transfer_date ? new Date(tr.transfer_date).toLocaleDateString() : t('common.na')}
                                                    </td>
                                                    <td className="py-4 px-6 font-semibold text-white">{tr.from_team?.name || t('admin.players.details.freeAgentUnknown')}</td>
                                                    <td className="py-4 px-6 font-semibold text-accent-cyan">{tr.to_team?.name || t('common.unknown')}</td>
                                                    <td className="py-4 px-4 text-center">
                                                        <span className="text-xs font-bold text-white/70 bg-white/5 px-2.5 py-1 rounded-full border border-white/10 capitalize">
                                                            {t(`admin.modals.transferTypes.${rawTrType}`, { defaultValue: rawTrType })}
                                                        </span>
                                                    </td>
                                                    <td className="py-4 px-6 text-end font-bold text-amber-400">
                                                        {tr.fee_eur ? `€${tr.fee_eur.toLocaleString()}` : t('admin.players.details.freeUndisclosed')}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div className="rounded-xl p-10 text-center border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400">
                            {t('admin.players.details.noTransfers')}
                        </div>
                    )}
                </div>
            )}
            </EntityDetailsShell>
        </>
    );
}
