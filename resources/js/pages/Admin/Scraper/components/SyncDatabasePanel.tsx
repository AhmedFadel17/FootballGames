import React from "react";
import { ScrapingJobItem, useSyncScraperDatabaseMutation } from "@/store/apis";
import { FaDatabase, FaSync } from "react-icons/fa";
import { showToast } from "@/utils/toast";

interface Props {
  latestSyncJob?: ScrapingJobItem | null;
  onSyncStarted?: (job: ScrapingJobItem) => void;
}

const SYNC_METRIC_CARDS = [
  { key: "competitions", label: "Competitions", color: "text-sky-400" },
  { key: "teams", label: "Teams", color: "text-cyan-400" },
  { key: "players", label: "Players", color: "text-emerald-400" },
  { key: "managers", label: "Managers", color: "text-purple-400" },
  { key: "standings", label: "Standings Rows", color: "text-amber-400" },
  { key: "player_season_stats", label: "Season Stats", color: "text-teal-400" },
  { key: "player_career_summaries", label: "Career Summaries", color: "text-blue-400" },
  { key: "transfers", label: "Transfers", color: "text-pink-400" },
  { key: "player_team_periods", label: "Player Periods", color: "text-indigo-400" },
  { key: "manager_team_periods", label: "Manager Periods", color: "text-violet-400" },
  { key: "honours", label: "Honours Linked", color: "text-yellow-400" },
] as const;

export const SyncDatabasePanel: React.FC<Props> = ({ latestSyncJob, onSyncStarted }) => {
  const [syncDatabase, { isLoading }] = useSyncScraperDatabaseMutation();

  const isSyncRunning =
    latestSyncJob?.mode === "sync" &&
    (latestSyncJob.status === "pending" || latestSyncJob.status === "running");

  const handleSync = async () => {
    try {
      const res = await syncDatabase({ target_type: "all" }).unwrap();
      showToast.success(res.message || "Database synchronization queued!");
      if (res.job && onSyncStarted) {
        onSyncStarted(res.job);
      }
    } catch (err: any) {
      showToast.error(err?.data?.message || "Failed to queue database sync");
    }
  };

  const summary = latestSyncJob?.sync_summary;
  const skippedTotal = summary?.skipped
    ? Object.values(summary.skipped).reduce((acc, n) => acc + (Number(n) || 0), 0)
    : 0;

  return (
    <div className="rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-800/80 border border-slate-700/60 p-6 backdrop-blur-xl shadow-xl mb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <FaDatabase size={18} />
          </div>
          <div>
            <h4 className="text-base font-bold text-white">Database Synchronization</h4>
            <p className="text-xs text-slate-400">
              Asynchronously ingest fresh <code className="text-cyan-300">FootballDB/output/formatted/*.json</code>{" "}
              artifacts across all 11 core PostgreSQL tables.
            </p>
          </div>
        </div>

        <button
          onClick={handleSync}
          disabled={isLoading || isSyncRunning}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 transition shadow-lg shadow-indigo-500/20 disabled:opacity-50 cursor-pointer"
        >
          <FaSync className={isLoading || isSyncRunning ? "animate-spin" : ""} size={13} />
          {isLoading
            ? "Queuing Sync..."
            : isSyncRunning
            ? `Syncing (${latestSyncJob?.progress ?? 0}%)...`
            : "Sync Formatted to Database"}
        </button>
      </div>

      {summary && (
        <div className="mt-4 pt-4 border-t border-slate-700/50 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 text-center">
            {SYNC_METRIC_CARDS.map((m) => (
              <div key={m.key} className="rounded-lg bg-slate-950/60 p-2.5 border border-slate-800">
                <div className={`text-base font-bold font-mono ${m.color}`}>
                  {(summary as any)[m.key] ?? 0}
                </div>
                <div className="text-[10px] text-slate-400 font-medium">{m.label}</div>
              </div>
            ))}
          </div>

          {skippedTotal > 0 && (
            <div className="text-[11px] text-amber-300/90 font-mono">
              Skipped records (missing FK/future transfers): {skippedTotal}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
