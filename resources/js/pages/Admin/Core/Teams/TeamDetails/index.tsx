import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetTeamByIdQuery } from '@/store/apis';
import EntityDetailsShell from '@/components/ui/EntityDetailsShell';
import { ErrorScreen, LoadingScreen } from '@/components/ui/Feedback/StatusScreens';
import PageMeta from '@/components/common/PageMeta';

import TeamHero from './components/TeamHero';
import TeamSquadTab from './components/TeamSquadTab';
import TeamHonorsTab from './components/TeamHonorsTab';
import TeamStandingsTab from './components/TeamStandingsTab';
import TeamManagerTab from './components/TeamManagerTab';

export default function TeamDetails() {
    const { t } = useTranslation();
    const { id: teamIdStr } = useParams<{ id: string }>();
    const teamId = parseInt(teamIdStr || '') || 0;
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState<'squad' | 'honors' | 'standings' | 'managers'>('squad');

    const { data: teamResponse, isLoading, isError } = useGetTeamByIdQuery(teamId);
    const team = teamResponse?.data;

    if (isLoading) return <LoadingScreen message={t('admin.teams.details.loading')} accentColor="cyan" />;
    if (isError || !team) return <ErrorScreen title={t('admin.teams.details.notFoundTitle')} message={t('admin.teams.details.notFoundDesc')} />;

    const squad = team.current_squad || [];
    const honors = team.honors || [];
    const standings = team.standings || [];
    const managerPeriods = team.manager_periods || [];

    return (
        <>
            <PageMeta
                title={t('admin.teams.details.metaTitle', { name: team.name })}
                description={t('admin.teams.details.metaDesc', { name: team.name })}
            />

            <EntityDetailsShell
                backTo="/dashboard/admin/teams"
                backLabel={t('admin.actions.backToTeams')}
                entityMeta={`ID: #${team.id}`}
                hero={<TeamHero team={team} />}
                tabs={[
                    { id: 'squad', label: t('admin.teams.details.squadTab', { count: squad.length }), icon: 'groups' },
                    { id: 'honors', label: t('admin.teams.details.honorsTab', { count: honors.length }), icon: 'emoji_events' },
                    { id: 'standings', label: t('admin.teams.details.competitionsTab', { count: standings.length }), icon: 'table_rows' },
                    { id: 'managers', label: t('admin.teams.details.managerStaffTab'), icon: 'sports' },
                ]}
                activeTab={activeTab}
                onTabChange={(id) => setActiveTab(id as any)}
            >

                {/* Tab Contents */}
                {activeTab === 'squad' && <TeamSquadTab squad={squad} />}
                {activeTab === 'honors' && <TeamHonorsTab honors={honors} />}
                {activeTab === 'standings' && <TeamStandingsTab standings={standings} />}
                {activeTab === 'managers' && (
                    <TeamManagerTab
                        currentManager={team.current_manager}
                        managerPeriods={managerPeriods}
                    />
                )}
            </EntityDetailsShell>
        </>
    );
}
