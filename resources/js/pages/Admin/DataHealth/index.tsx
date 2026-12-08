import React, { useState } from "react";
import PageMeta from "@/components/common/PageMeta";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { PageHeader } from "@/components/ui/PageHeader";
import {
    useGetDataHealthSummaryQuery,
    useGetCompetitionsHealthQuery,
    useTriggerTargetedUpdateMutation,
    CompetitionHealthItem,
} from "@/store/apis/admin/dataHealth.api";
import {
    FaDatabase,
    FaSync,
    FaExclamationTriangle,
    FaCheckCircle,
    FaClock,
    FaShieldAlt,
    FaUsers,
    FaTrophy,
    FaSearch,
} from "react-icons/fa";
import { showToast } from "@/utils/toast";

export default function AdminDataHealthPage() {
    const { data: summaryRes, isLoading: isSummaryLoading, refetch: refetchSummary } =
        useGetDataHealthSummaryQuery();
    const { data: competitionsRes, isLoading: isCompsLoading, refetch: refetchComps } =
        useGetCompetitionsHealthQuery();
    const [triggerUpdate, { isLoading: isTriggering }] = useTriggerTargetedUpdateMutation();

    const [filterStatus, setFilterStatus] = useState<string>("all");
    const [searchQuery, setSearchQuery] = useState<string>("");

    const summary = summaryRes?.data;
    const competitions = competitionsRes?.data || [];

    const filteredCompetitions = competitions.filter((comp) => {
        const matchesStatus = filterStatus === "all" || comp.status === filterStatus;
        const matchesSearch =
            comp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            comp.country.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    const handleQuickUpdate = async (
        entityType: "competition" | "team" | "player",
        entityId: number,
        targetData: string,
        name: string
    ) => {
        try {
            await triggerUpdate({
                entity_type: entityType,
                entity_id: entityId,
                target_data: targetData,
            }).unwrap();
            showToast.success(`Scrape & Sync job dispatched for ${name} (${targetData})`);
            refetchSummary();
            refetchComps();
        } catch (err: any) {
            showToast.error(err?.data?.message || "Failed to trigger update job.");
        }
    };

    const getStatusBadge = (status: CompetitionHealthItem["status"]) => {
        switch (status) {
            case "up_to_date":
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">
                        <FaCheckCircle size={11} /> Up to Date
                    </span>
                );
            case "needs_refresh":
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
                        <FaClock size={11} /> Needs Refresh
                    </span>
                );
            case "stale":
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300">
                        <FaExclamationTriangle size={11} /> Stale (&gt;30d)
                    </span>
                );
            case "missing":
            default:
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300">
                        Missing Data
                    </span>
                );
        }
    };

    return (
        <div className="p-6 space-y-6">
            <PageMeta title="Data Health & Coverage Matrix" description="Monitor completeness and update football data" />
            <Breadcrumbs items={[{ label: "Admin", href: "/dashboard/admin" }, { label: "Data Health" }]} />

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <PageHeader
                    title="Football Data Health & Coverage"
                    description="Live monitoring of scraped data, missing entities, and granular one-click sync controls"
                />
                <button
                    onClick={() => {
                        refetchSummary();
                        refetchComps();
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl text-sm font-semibold transition"
                >
                    <FaSync size={13} className={isSummaryLoading ? "animate-spin" : ""} />
                    Refresh Metrics
                </button>
            </div>

            {/* KPI Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-500">Overall Health Score</span>
                        <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                            <FaDatabase size={16} />
                        </div>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                        <span className="text-3xl font-extrabold text-gray-900 dark:text-white">
                            {summary?.overall_health_score ?? "--"}%
                        </span>
                        <span className="text-xs text-emerald-600 font-semibold">Completeness</span>
                    </div>
                    <div className="mt-3 w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                        <div
                            className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${summary?.overall_health_score ?? 0}%` }}
                        />
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-500">Competitions</span>
                        <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                            <FaTrophy size={16} />
                        </div>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                        <span className="text-3xl font-extrabold text-gray-900 dark:text-white">
                            {summary?.competitions.total ?? 0}
                        </span>
                        <span className="text-xs text-gray-500">
                            ({summary?.competitions.with_standings ?? 0} with Standings)
                        </span>
                    </div>
                    <p className="mt-3 text-xs text-gray-400">
                        {summary?.competitions.coverage_percent}% active table coverage
                    </p>
                </div>

                <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-500">Clubs / Teams</span>
                        <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                            <FaShieldAlt size={16} />
                        </div>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                        <span className="text-3xl font-extrabold text-gray-900 dark:text-white">
                            {summary?.teams.total ?? 0}
                        </span>
                        <span className="text-xs text-gray-500">
                            ({summary?.teams.with_squads ?? 0} with Squads)
                        </span>
                    </div>
                    <p className="mt-3 text-xs text-amber-500 font-medium">
                        {summary?.teams.stale_count ?? 0} clubs need squad refresh
                    </p>
                </div>

                <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-500">Players</span>
                        <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                            <FaUsers size={16} />
                        </div>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                        <span className="text-3xl font-extrabold text-gray-900 dark:text-white">
                            {summary?.players.total ?? 0}
                        </span>
                        <span className="text-xs text-gray-500">
                            ({summary?.players.complete_bio ?? 0} complete bio)
                        </span>
                    </div>
                    <p className="mt-3 text-xs text-gray-400">
                        {summary?.players.coverage_percent}% full career details
                    </p>
                </div>
            </div>

            {/* Filter and Search */}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700 flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-80">
                    <FaSearch className="absolute left-3.5 top-3.5 text-gray-400" size={13} />
                    <input
                        type="text"
                        placeholder="Search league or country..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 text-sm border rounded-xl dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
                    {[
                        { key: "all", label: "All Leagues" },
                        { key: "needs_refresh", label: "Needs Refresh" },
                        { key: "missing", label: "Missing Data" },
                        { key: "up_to_date", label: "Up to Date" },
                    ].map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setFilterStatus(tab.key)}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition whitespace-nowrap ${
                                filterStatus === tab.key
                                    ? "bg-emerald-600 text-white"
                                    : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200"
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Competitions Health Table */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700/50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">League / Competition</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Country</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Teams</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Players</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Standings Status</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Data Health</th>
                                <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase">Granular Scraper Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700 text-sm">
                            {isCompsLoading ? (
                                <tr>
                                    <td colSpan={7} className="text-center py-10 text-gray-400">Loading coverage data...</td>
                                </tr>
                            ) : filteredCompetitions.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="text-center py-10 text-gray-400">No competitions found matching filters.</td>
                                </tr>
                            ) : (
                                filteredCompetitions.map((comp) => (
                                    <tr key={comp.id} className="hover:bg-gray-50 dark:hover:bg-gray-750 transition">
                                        <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                            <FaTrophy className="text-amber-500" />
                                            {comp.name}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                                            {comp.country}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-800 dark:text-gray-200">
                                            {comp.teams_count} Clubs
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-800 dark:text-gray-200">
                                            {comp.players_count} Players
                                        </td>
                                        <td className="px-6 py-4">
                                            {comp.standings_count > 0 ? (
                                                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                                    ✓ {comp.standings_count} Teams in Table
                                                </span>
                                            ) : (
                                                <span className="text-xs font-semibold text-red-500">
                                                    No Standings Found
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            {getStatusBadge(comp.status)}
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <button
                                                disabled={isTriggering}
                                                onClick={() =>
                                                    handleQuickUpdate("competition", comp.id, "standings", comp.name)
                                                }
                                                className="px-2.5 py-1 text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg transition"
                                                title="Scrape and sync latest standings table"
                                            >
                                                Update Standings
                                            </button>
                                            <button
                                                disabled={isTriggering}
                                                onClick={() =>
                                                    handleQuickUpdate("competition", comp.id, "squad", comp.name)
                                                }
                                                className="px-2.5 py-1 text-xs font-semibold bg-purple-50 text-purple-700 hover:bg-purple-100 rounded-lg transition"
                                                title="Scrape and sync all club squads and players in this league"
                                            >
                                                Update Squads
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

