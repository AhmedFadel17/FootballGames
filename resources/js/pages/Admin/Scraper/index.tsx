import React, { useState, useEffect } from "react";
import PageMeta from "@/components/common/PageMeta";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  useGetScraperConfigQuery,
  useGetScraperJobsQuery,
  useRunScraperMutation,
  ScrapingJobItem,
} from "@/store/apis";
import { JobProgressCard } from "./components/JobProgressCard";
import { SyncDatabasePanel } from "./components/SyncDatabasePanel";
import { JobHistoryTable } from "./components/JobHistoryTable";
import { FaPlay, FaRobot, FaFilter, FaLayerGroup, FaSearch } from "react-icons/fa";
import { showToast } from "@/utils/toast";

export default function AdminScraperPage() {
  const { data: config, isLoading: isConfigLoading } = useGetScraperConfigQuery();
  const { data: jobsResponse, refetch: refetchJobs } = useGetScraperJobsQuery({ page: 1 }, { pollingInterval: 4000 });
  const [runScraper, { isLoading: isLaunching }] = useRunScraperMutation();

  const [activeJob, setActiveJob] = useState<ScrapingJobItem | null>(null);

  // Form State
  const [mode, setMode] = useState<"specific" | "bulk">("specific");
  const [targetType, setTargetType] = useState<string>("player");
  const [slug, setSlug] = useState<string>("");
  const [competition, setCompetition] = useState<string>("premier_league");
  const [startYear, setStartYear] = useState<number>(2025);
  const [endYear, setEndYear] = useState<number>(2025);
  const [selectedFields, setSelectedFields] = useState<string[]>(["bio", "market_value", "career"]);
  const [autoFormat, setAutoFormat] = useState<boolean>(true);
  const [autoSync, setAutoSync] = useState<boolean>(false);

  // WebSocket / Reverb listener
  useEffect(() => {
    if (typeof window !== "undefined" && (window as any).Echo) {
      const channel = (window as any).Echo.channel("admin-scraper");
      channel.listen(".scraper.progress", (event: any) => {
        if (event.jobUuid) {
          setActiveJob((prev) => {
            if (prev && prev.job_uuid === event.jobUuid) {
              return {
                ...prev,
                progress: event.progress,
                stage: event.stage,
                log_output: (prev.log_output || "") + `\n${event.message}`,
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
    }
  }, [refetchJobs]);

  const jobsList = jobsResponse?.data || [];

  // Auto-select latest running job if available
  useEffect(() => {
    if (!activeJob && jobsList.length > 0) {
      const running = jobsList.find((j) => j.status === "running");
      if (running) {
        setActiveJob(running);
      }
    }
  }, [jobsList, activeJob]);

  const toggleField = (fieldId: string) => {
    setSelectedFields((prev) =>
      prev.includes(fieldId) ? prev.filter((f) => f !== fieldId) : [...prev, fieldId]
    );
  };

  const handleLaunch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "specific" && !slug.trim()) {
      showToast("Please provide an identifier or slug for specific mode", "error");
      return;
    }

    try {
      const res = await runScraper({
        mode,
        target_type: targetType,
        slug: mode === "specific" ? slug.trim() : undefined,
        competition: mode === "bulk" || targetType === "team" ? competition : undefined,
        start_year: startYear,
        end_year: endYear,
        fields: selectedFields,
        auto_format: autoFormat,
        auto_sync: autoSync,
      }).unwrap();

      showToast(res.message || "Scraping task queued!", "success");
      if (res.job) {
        setActiveJob(res.job);
      }
      refetchJobs();
    } catch (err: any) {
      showToast(err?.data?.message || "Failed to dispatch scraper task", "error");
    }
  };

  const getAvailableFields = () => {
    if (targetType === "player") return config?.player_fields || [];
    if (targetType === "team") return config?.squad_fields || [];
    return [];
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <PageMeta title="Data Scraper Management | Admin" />
      <Breadcrumbs
        items={[
          { label: "Dashboard", href: "/dashboard/admin" },
          { label: "Core" },
          { label: "Data Scraper" },
        ]}
      />

      <PageHeader
        title="BeSoccer Data Scraper"
        description="Extract, normalize, format, and sync football data from BeSoccer directly into PostgreSQL."
      />

      {/* Active Job Real-Time Card */}
      {activeJob && (
        <JobProgressCard job={activeJob} onRefresh={() => refetchJobs()} />
      )}

      {/* Launcher Section */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-800/80 border border-slate-700/60 p-6 backdrop-blur-xl shadow-xl">
        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-800">
          <FaRobot className="text-cyan-400 text-lg" />
          <h3 className="text-lg font-bold text-white tracking-wide">Launch Scrape Job</h3>
        </div>

        <form onSubmit={handleLaunch} className="space-y-6">
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-3 max-w-md">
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
          </div>

          {/* Target & Scope Options */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Target Type */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Entity Target Type</label>
              <select
                value={targetType}
                onChange={(e) => setTargetType(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                {config?.target_types?.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Specific Identifier / Slug */}
            {mode === "specific" && (
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-2">
                  Target Slug / Identifier
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder={
                    targetType === "player"
                      ? "e.g. e-haaland-326208"
                      : targetType === "team"
                      ? "e.g. manchester-city-fc"
                      : "slug identifier"
                  }
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                />
              </div>
            )}

            {/* Competition Selector */}
            {(mode === "bulk" || targetType === "team" || targetType === "standings") && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2">Competition</label>
                <select
                  value={competition}
                  onChange={(e) => setCompetition(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                >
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
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                {mode === "bulk" ? "Season Range (Ending Year)" : "Season Ending Year"}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="2000"
                  max="2027"
                  value={startYear}
                  onChange={(e) => setStartYear(parseInt(e.target.value) || 2025)}
                  className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono text-center"
                />
                {mode === "bulk" && (
                  <>
                    <span className="text-slate-500">-</span>
                    <input
                      type="number"
                      min="2000"
                      max="2027"
                      value={endYear}
                      onChange={(e) => setEndYear(parseInt(e.target.value) || 2025)}
                      className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono text-center"
                    />
                  </>
                )}
              </div>
            </div>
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
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={autoFormat}
                onChange={(e) => setAutoFormat(e.target.checked)}
                className="rounded bg-slate-950 border-slate-700 text-cyan-500 focus:ring-0"
              />
              <span>Auto-trigger formatter pipeline upon completion</span>
            </label>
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
              disabled={isLaunching}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-600 hover:to-indigo-700 transition shadow-lg shadow-cyan-500/25 disabled:opacity-50 cursor-pointer"
            >
              <FaPlay size={11} />
              {isLaunching ? "Dispatching Job..." : "Execute Scraper Task"}
            </button>
          </div>
        </form>
      </div>

      {/* Database Ingestion Panel */}
      <SyncDatabasePanel />

      {/* Execution History */}
      <JobHistoryTable
        jobs={jobsList}
        onSelectJob={(j) => setActiveJob(j)}
        selectedJobUuid={activeJob?.job_uuid}
      />
    </div>
  );
}
