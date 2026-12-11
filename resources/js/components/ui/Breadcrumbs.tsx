import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export interface BreadcrumbItem {
    label: string;
    path?: string;
    icon?: string;
}

interface BreadcrumbsProps {
    items: BreadcrumbItem[];
}

const BREADCRUMB_KEY_MAP: Record<string, string> = {
    'Home': 'common.home',
    'Dashboard': 'common.dashboard',
    'Admin': 'common.admin',
    'Admin Dashboard': 'common.adminDashboard',
    'Games': 'nav.games',
    'Games List': 'nav.gamesList',
    'Bingo': 'nav.bingo',
    'Football Bingo': 'nav.footballBingo',
    'Player Career': 'nav.careerPath',
    'Career Path': 'nav.careerPath',
    'Football Grid': 'nav.grid',
    'Grid Puzzle': 'nav.grid',
    'Top List': 'nav.topList',
    'Football Top 10': 'nav.topList',
    'Guess The Player': 'nav.guessPlayer',
    'Store': 'nav.shop',
    'My Team': 'nav.myTeam',
    'Competitions': 'nav.competitions',
    'Competition Details': 'nav.competitionDetails',
    'Competition Season Details': 'nav.competitionSeasonDetails',
    'Teams': 'nav.teams',
    'Team Details': 'nav.teamDetails',
    'Players': 'nav.players',
    'Player Details': 'nav.playerDetails',
    'Managers': 'nav.managers',
    'Manager Details': 'nav.managerDetails',
    'Seasons': 'nav.seasons',
    'Countries': 'nav.countries',
    'Country Details': 'nav.countryDetails',
    'Continents': 'nav.continents',
    'Scraper': 'nav.scraperHub',
    'Data Scraper': 'nav.scraperHub',
    'Scraper & Health Hub': 'nav.scraperHub',
    'Packs': 'nav.packs',
    'Events': 'nav.events',
    'Player Cards': 'nav.playerCards',
    'Drop Rules': 'nav.dropRules',
    'Pack Drop Rules': 'nav.dropRules',
    'Powerups': 'nav.powerups',
    'Cosmetics': 'nav.cosmetics',
    'App Versions': 'nav.appVersions',
    'Push Notifications': 'nav.pushNotifications',
    'Details': 'common.details',
};

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items }) => {
    const { t } = useTranslation();

    const resolveLabel = (label: string) => {
        const mappedKey = BREADCRUMB_KEY_MAP[label];
        if (mappedKey) {
            return t(mappedKey, { defaultValue: label });
        }
        return t(label, { defaultValue: label });
    };

    return (
        <nav aria-label="Breadcrumb" className="flex items-center flex-wrap">
            {items.map((item, index) => {
                const isLast = index === items.length - 1;
                const resolvedPath = item.path === '/dashboard/admin' ? '/dashboard' : item.path;
                return (
                    <React.Fragment key={index}>
                        <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider mb-2 font-semibold">
                            {resolvedPath && !isLast ? (
                                <Link
                                    to={resolvedPath}
                                    className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-primary dark:hover:text-primary transition-colors"
                                >
                                    {item.icon && (
                                        <span className="material-symbols-outlined text-base opacity-70">
                                            {item.icon}
                                        </span>
                                    )}
                                    <span>{resolveLabel(item.label)}</span>
                                </Link>
                            ) : (
                                <span className="inline-flex items-center gap-1.5 text-slate-900 dark:text-white font-bold">
                                    {item.icon && (
                                        <span className="material-symbols-outlined text-base text-primary">
                                            {item.icon}
                                        </span>
                                    )}
                                    <span>{resolveLabel(item.label)}</span>
                                </span>
                            )}

                            {!isLast && (
                                <span className="material-symbols-outlined text-[14px] text-slate-400 dark:text-slate-500 pe-1.5 rtl:rotate-180">
                                    chevron_right
                                </span>
                            )}
                        </div>
                    </React.Fragment>
                );
            })}
        </nav>
    );
};

export default Breadcrumbs;
