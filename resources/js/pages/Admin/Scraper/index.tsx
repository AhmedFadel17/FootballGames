import React, { useState, useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import PageMeta from "@/components/common/PageMeta";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  useGetScraperHealthQuery,
  useGetScraperConfigQuery,
  useGetScraperJobsQuery,
  useRunScraperMutation,
  ScrapingJobItem,
} from "@/store/apis";
import { useGetDataHealthSummaryQuery } from "@/store/apis/admin/dataHealth.api";
import { connectEcho } from "@/lib/echo";
import { JobProgressCard } from "./components/JobProgressCard";
import { SyncDatabasePanel } from "./components/SyncDatabasePanel";
import { JobHistoryTable } from "./components/JobHistoryTable";
import {
  FaPlay,
  FaRobot,
  FaFilter,
  FaLayerGroup,
  FaSearch,
  FaWrench,
  FaCheckCircle,
  FaExclamationTriangle,
  FaSync,
} from "react-icons/fa";
import { showToast } from "@/utils/toast";

const DEFAULT_FIELDS_BY_TARGET: Record<string, string[]> = {
  player: ["bio", "market_value", "career", "national_career", "career_summary"],
  team: ["players", "managers"],
};

export default function AdminScraperPage() {
  const authToken = useSelector((state: any) => state.auth?.token as string | null);

  const {
    data: health,
    isLoading: isHealthLoading,
    refetch: refetchHealth,
  } = useGetScraperHealthQuery();
  const {
    data: dataHealthRes,
    isLoading: isDataHealthLoading,
    refetch: refetchDataHealth,
  } = useGetDataHealthSummaryQuery();
  const { data: config } = useGetScraperConfigQuery();
  const { data: jobsResponse, refetch: refetchJobs } = useGetScraperJobsQuery(
    { page: 1 },
    { pollingInterval: 4000 }
  );
  const [runScraper, { isLoading: isLaunching }] = useRunScraperMutation();

  const [activeJob, setActiveJob] = useState<ScrapingJobItem | null>(null);

  // Form State
  const [mode, setMode] = useState<"specific" | "bulk" | "format">("specific");
  const [targetType, setTargetType] = useState<string>("player");
  const [slug, setSlug] = useState<string>("");
  const [competition, setCompetition] = useState<string>("premier_league");
  const [startYear, setStartYear] = useState<number>(2025);
  const [endYear, setEndYear] = useState<number>(2025);
  const [selectedFields, setSelectedFields] = useState<string[]>(DEFAULT_FIELDS_BY_TARGET.player);
  const [autoFormat, setAutoFormat] = useState<boolean>(true);
  const [autoSync, setAutoSync] = useState<boolean>(false);

  // Reset selectedFields whenever targetType changes
  useEffect(() => {
    setSelectedFields(DEFAULT_FIELDS_BY_TARGET[targetType] ?? []);
  }, [targetType]);

  // Prevent invalid "all" target when switching into specific mode
  useEffect(() => {
    if (mode === "specific" && targetType === "all") {
      setTargetType("player");
    }
  }, [mode, targetType]);

  // WebSocket / Reverb listener — ensure Echo is initialized on this page
  useEffect(() => {
    if (typeof window === "undefined") return;

    let echoInstance: any = (window as any).Echo;
    if (!echoInstance && authToken) {
      try {
        echoInstance = connectEcho(authToken);
      } catch {
        // Fall back to 4s polling if Reverb is unavailable
      }
    }

    if (!echoInstance) return;

    const channel = echoInstance.channel("admin-scraper");
    channel.listen(".scraper.progress", (event: any) => {
      if (event.jobUuid) {
        setActiveJob((prev) => {
          if (prev && prev.job_uuid === event.jobUuid) {
            const nextStatus =
              event.stage === "completed"
                ? "completed"
                : event.stage === "failed"
                ? "failed"
                : event.stage === "cancelled"
                ? "cancelled"
                : "running";

            return {
              ...prev,
              status: nextStatus,
              progress: event.progress ?? prev.progress,
              stage: event.stage ?? prev.stage,
              records_scraped: event.payload?.records_scraped ?? prev.records_scraped,
              sync_summary: event.payload?.sync_summary ?? prev.sync_summary,
              log_output: (prev.log_output || "") + (event.message ? `\n${event.message}` : ""),
            };
          }
          return prev;
        });
        refetchJobs();
      }
    });

    return () => {
      channel.stopListening(".scraper.progress");
    };
  }, [authToken, refetchJobs]);

  const jobsList = jobsResponse?.data || [];

  // Keep activeJob synced with polled backend record (status, records_scraped, sync_summary, logs)
  useEffect(() => {
    if (jobsList.length === 0) return;

    if (activeJob) {
      const updated = jobsList.find((j) => j.job_uuid === activeJob.job_uuid);
      if (updated) {
        setActiveJob(updated);
      }
    } else {
      const running = jobsList.find((j) => j.status === "running" || j.status === "pending");
      if (running) {
        setActiveJob(running);
      }
    }
  }, [jobsList]);

  const latestSyncJob = useMemo(
    () => jobsList.find((j) => j.mode === "sync" || j.sync_summary) ?? null,
    [jobsList]
  );

  const availableTargets = useMemo(() => {
    const allTargets = config?.target_types || [];
    if (mode === "specific") {
      return allTargets.filter((t) => t.value !== "all");
    }
    return allTargets;
  }, [config?.target_types, mode]);

  const requiresSlug =
    mode === "specific" && ["player", "team", "transfers", "team_honours"].includes(targetType);

  const showsCompetition =
    mode === "bulk" ||
    (mode === "specific" && ["team", "standings", "competition"].includes(targetType));

  const showsSeason =
    mode === "bulk" || (mode === "specific" && ["team", "standings"].includes(targetType));

  const toggleField = (fieldId: string) => {
    setSelectedFields((prev) =>
      prev.includes(fieldId) ? prev.filter((f) => f !== fieldId) : [...prev, fieldId]
    );
  };

  const handleLaunch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (requiresSlug && !slug.trim()) {
      showToast.error("Please provide a target slug for specific mode");
      return;
    }

    const effectiveEndYear = mode === "specific" ? startYear : endYear;

    try {
      const res = await runScraper({
        mode,
        target_type: targetType,
        slug:
          mode === "specific"
            ? requiresSlug
              ? slug.trim()
              : slug.trim() || competition || undefined
            : undefined,
        competition: showsCompetition ? competition || undefined : undefined,
        start_year: showsSeason ? startYear : undefined,
        end_year: showsSeason ? effectiveEndYear : undefined,
        fields: selectedFields.length > 0 ? selectedFields : undefined,
        auto_format: mode === "format" ? true : autoFormat,
        auto_sync: autoSync,
      }).unwrap();

      showToast.success(res.message || "Scraping task queued!");
      if (res.job) {
        setActiveJob(res.job);
      }
      refetchJobs();
    } catch (err: any) {
      showToast.error(err?.data?.message || "Failed to dispatch scraper task");
    }
  };

  const getAvailableFields = () => {
    if (mode === "format") return [];
    if (targetType === "player") return config?.player_fields || [];
    if (targetType === "team") return config?.squad_fields || [];
    return [];
  };

  const dataHealthSummary = dataHealthRes?.data;

  const failingChecks = health
    ? Object.entries(health.checks).filter(([, check]) => !check.ok)
    : [];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <PageMeta
        title="Scraper & Data Health Hub | Admin"
        description="Monitor global football data health and orchestrate BeSoccer scraping, formatting, and PostgreSQL sync jobs."
      />
      <Breadcrumbs
        items={[
          { label: "Dashboard", path: "/dashboard/admin" },
          { label: "Scraper & Data Health Hub" },
        ]}
      />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <PageHeader
          chipText="DATA PIPELINE & HEALTH"
          titlePrefix="Scraper &"
          gradientText="Data Health Hub"
          description="Monitor global database completeness, inspect runtime status, and orchestrate bulk or targeted BeSoccer scrapes."
        />
        <button
          type="button"
          onClick={() => {
            refetchHealth();
            refetchDataHealth();
            refetchJobs();
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#171f33] hover:bg-[#222a3d] text-[#dae2fd] border border-white/[0.08] transition cursor-pointer shrink-0"
        >
          <FaSync
            size={12}
            className={isHealthLoading || isDataHealthLoading ? "animate-spin text-[#4cd7f6]" : "text-[#4cd7f6]"}
          />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {/* Runtime Health Banner */}
      <div
        className={`rounded-2xl border p-4 backdrop-blur-xl transition ${
          isHealthLoading
            ? "bg-[#131b2e]/80 border-white/[0.06]"
            : health?.ready
            ? "bg-emerald-950/30 border-emerald-500/30"
            : "bg-rose-950/30 border-rose-500/40"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {health?.ready ? (
              <FaCheckCircle className="text-emerald-400 text-lg shrink-0" />
            ) : (
              <FaExclamationTriangle className="text-rose-400 text-lg shrink-0" />
            )}
            <div>
              <div className="text-xs font-bold text-[#dae2fd]">
                {isHealthLoading
                  ? "Checking local FootballDB scraper runtime..."
                  : health?.ready
                  ? "Scraper Runtime Ready"
                  : "Scraper Runtime Configuration Issue Detected"}
              </div>
              {health && (
                <div className="text-[11px] text-slate-300 mt-0.5">
                  {health.checks.python.version || health.checks.python.binary} •{" "}
                  {health.checks.registry.competitions_count ?? 0} competitions loaded • Queue:{" "}
                  <span className="font-mono text-[#4cd7f6]">{health.checks.queue.connection}</span>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => refetchHealth()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-[#171f33] hover:bg-[#222a3d] text-slate-200 border border-white/[0.08] cursor-pointer"
          >
            <FaSync size={10} /> Re-check Runtime
          </button>
        </div>

        {failingChecks.length > 0 && (
          <ul className="mt-3 pt-3 border-t border-rose-500/20 space-y-1 text-[11px] text-rose-300">
            {failingChecks.map(([key, check]) => (
              <li key={key}>
                <span className="font-mono font-semibold uppercase">{key}:</span> {check.message}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Global Data Health KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#131b2e]/90 border border-white/[0.06] p-5 backdrop-blur-xl shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Overall Health
            </span>
            <span className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">database</span>
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-[#dae2fd]">
              {dataHealthSummary?.overall_health_score ?? "--"}%
            </span>
            <span className="text-[11px] font-semibold text-emerald-400">Completeness</span>
          </div>
          <div className="mt-3 w-full bg-[#060e20]/80 rounded-full h-2 overflow-hidden">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-[#4cd7f6] to-emerald-400 transition-all duration-500"
              style={{ width: `${dataHealthSummary?.overall_health_score ?? 0}%` }}
            />
          </div>
        </div>

        <Link
          to="/dashboard/admin/competitions"
          className="rounded-2xl bg-[#131b2e]/90 hover:bg-[#171f33] border border-white/[0.06] hover:border-[#4cd7f6]/30 p-5 backdrop-blur-xl shadow-lg transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-[#4cd7f6] transition">
              Competitions
            </span>
            <span className="w-8 h-8 rounded-xl bg-cyan-500/15 text-[#4cd7f6] flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">emoji_events</span>
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-[#dae2fd]">
              {dataHealthSummary?.competitions.total ?? 0}
            </span>
            <span className="text-[11px] text-slate-400">
              ({dataHealthSummary?.competitions.with_standings ?? 0} with standings)
            </span>
          </div>
          <p className="mt-2.5 text-[11px] text-[#4cd7f6] font-medium">
            {dataHealthSummary?.competitions.coverage_percent ?? 0}% table coverage →
          </p>
        </Link>

        <Link
          to="/dashboard/admin/teams"
          className="rounded-2xl bg-[#131b2e]/90 hover:bg-[#171f33] border border-white/[0.06] hover:border-purple-400/30 p-5 backdrop-blur-xl shadow-lg transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-[#ddb7ff] transition">
              Clubs & Teams
            </span>
            <span className="w-8 h-8 rounded-xl bg-purple-500/15 text-[#ddb7ff] flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">shield</span>
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-[#dae2fd]">
              {dataHealthSummary?.teams.total ?? 0}
            </span>
            <span className="text-[11px] text-slate-400">
              ({dataHealthSummary?.teams.with_squads ?? 0} with squads)
            </span>
          </div>
          <p className="mt-2.5 text-[11px] text-amber-400 font-medium">
            {dataHealthSummary?.teams.stale_count ?? 0} clubs need refresh →
          </p>
        </Link>

        <Link
          to="/dashboard/admin/players"
          className="rounded-2xl bg-[#131b2e]/90 hover:bg-[#171f33] border border-white/[0.06] hover:border-amber-400/30 p-5 backdrop-blur-xl shadow-lg transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-amber-300 transition">
              Players
            </span>
            <span className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">groups</span>
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-[#dae2fd]">
              {dataHealthSummary?.players.total ?? 0}
            </span>
            <span className="text-[11px] text-slate-400">
              ({dataHealthSummary?.players.complete_bio ?? 0} complete bio)
            </span>
          </div>
          <p className="mt-2.5 text-[11px] text-slate-400 font-medium">
            {dataHealthSummary?.players.coverage_percent ?? 0}% bio coverage →
          </p>
        </Link>
      </div>

      {/* Active Job Real-Time Card */}
      {activeJob && (
        <JobProgressCard
          job={activeJob}
          onRefresh={() => refetchJobs()}
          onJobUpdated={(updated) => setActiveJob(updated)}
        />
      )}

      {/* Launcher Section */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-800/80 border border-slate-700/60 p-6 backdrop-blur-xl shadow-xl">
        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-800">
          <FaRobot className="text-cyan-400 text-lg" />
          <h3 className="text-lg font-bold text-white tracking-wide">Launch Scrape Job</h3>
        </div>

        <form onSubmit={handleLaunch} className="space-y-6">
          {/* Mode Switcher */}
          <div className="grid grid-cols-3 gap-3 max-w-xl">
            <button
              type="button"
              onClick={() => setMode("specific")}
              className={`py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                mode === "specific"
                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20"
                  : "bg-slate-800/80 hover:bg-slate-800 text-slate-400"
              }`}
            >
              <FaSearch size={12} /> Specific Target
            </button>
            <button
              type="button"
              onClick={() => setMode("bulk")}
              className={`py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                mode === "bulk"
                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20"
                  : "bg-slate-800/80 hover:bg-slate-800 text-slate-400"
              }`}
            >
              <FaLayerGroup size={12} /> Bulk Competition
            </button>
            <button
              type="button"
              onClick={() => setMode("format")}
              className={`py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                mode === "format"
                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20"
                  : "bg-slate-800/80 hover:bg-slate-800 text-slate-400"
              }`}
            >
              <FaWrench size={12} /> Format Only
            </button>
          </div>

          {/* Target & Scope Options */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Target Type */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Entity Target Type
              </label>
              <select
                value={targetType}
                onChange={(e) => setTargetType(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                {availableTargets.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Specific Identifier / Slug */}
            {requiresSlug && (
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Target Slug / Identifier
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder={
                    targetType === "player" || targetType === "transfers"
                      ? "e.g. e-haaland-326208"
                      : "e.g. manchester-city-fc"
                  }
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                />
              </div>
            )}

            {/* Competition Selector */}
            {showsCompetition && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Competition
                </label>
                <select
                  value={competition}
                  onChange={(e) => setCompetition(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                >
                  {mode === "bulk" && <option value="">All Registered Competitions</option>}
                  {config?.competitions &&
                    Object.entries(config.competitions).map(([k, c]: [string, any]) => (
                      <option key={k} value={k}>
                        {c.name} ({c.country})
                      </option>
                    ))}
                </select>
              </div>
            )}

            {/* Season Years */}
            {showsSeason && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  {mode === "bulk" ? "Season Range (Ending Year)" : "Season Ending Year"}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="2000"
                    max="2035"
                    value={startYear}
                    onChange={(e) => setStartYear(parseInt(e.target.value, 10) || 2025)}
                    className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono text-center"
                  />
                  {mode === "bulk" && (
                    <>
                      <span className="text-slate-500">-</span>
                      <input
                        type="number"
                        min="2000"
                        max="2035"
                        value={endYear}
                        onChange={(e) => setEndYear(parseInt(e.target.value, 10) || 2025)}
                        className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono text-center"
                      />
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Selective Fields Filter Checkboxes */}
          {getAvailableFields().length > 0 && (
            <div className="pt-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 mb-3">
                <FaFilter className="text-cyan-400" />
                <span>Selective Field Extraction</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {getAvailableFields().map((f) => {
                  const isChecked = selectedFields.includes(f.id);
                  return (
                    <button
                      type="button"
                      key={f.id}
                      onClick={() => toggleField(f.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                        isChecked
                          ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
                          : "bg-slate-950/40 text-slate-400 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Automation Checkboxes */}
          <div className="flex flex-wrap gap-6 pt-3 border-t border-slate-800/80 text-xs text-slate-300">
            {mode !== "format" && (
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoFormat}
                  onChange={(e) => setAutoFormat(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-700 text-cyan-500 focus:ring-0"
                />
                <span>Auto-trigger formatter pipeline upon completion</span>
              </label>
            )}
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={autoSync}
                onChange={(e) => setAutoSync(e.target.checked)}
                className="rounded bg-slate-950 border-slate-700 text-cyan-500 focus:ring-0"
              />
              <span>Auto-sync formatted records to PostgreSQL database</span>
            </label>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isLaunching || (health !== undefined && !health.ready)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-600 hover:to-indigo-700 transition shadow-lg shadow-cyan-500/25 disabled:opacity-50 cursor-pointer"
            >
              <FaPlay size={11} />
              {isLaunching ? "Dispatching Job..." : "Execute Scraper Task"}
            </button>
          </div>
        </form>
      </div>

      {/* Database Ingestion Panel */}
      <SyncDatabasePanel
        latestSyncJob={latestSyncJob}
        onSyncStarted={(job) => {
          setActiveJob(job);
          refetchJobs();
        }}
      />

      {/* Execution History */}
      <JobHistoryTable
        jobs={jobsList}
        onSelectJob={(j) => setActiveJob(j)}
        selectedJobUuid={activeJob?.job_uuid}
      />
    </div>
  );
}
