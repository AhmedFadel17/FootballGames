import React from "react";
import { useSyncScraperDatabaseMutation } from "@/store/apis";
import { FaDatabase, FaSync, FaCheckCircle } from "react-icons/fa";
import { showToast } from "@/utils/toast";

export const SyncDatabasePanel: React.FC = () => {
  const [syncDatabase, { isLoading, data }] = useSyncScraperDatabaseMutation();

  const handleSync = async () => {
    try {
      const res = await syncDatabase().unwrap();
      showToast(res.message || "Database synchronization complete!", "success");
    } catch (err: any) {
      showToast(err?.data?.message || "Failed to sync records to database", "error");
    }
  };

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
              Ingest formatted JSON files (<code className="text-cyan-300">players.json</code>, <code className="text-cyan-300">teams.json</code>, <code className="text-cyan-300">standings.json</code>) into PostgreSQL.
            </p>
          </div>
        </div>

        <button
          onClick={handleSync}
          disabled={isLoading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 transition shadow-lg shadow-indigo-500/20 disabled:opacity-50 cursor-pointer"
        >
          <FaSync className={isLoading ? "animate-spin" : ""} size={13} />
          {isLoading ? "Ingesting to PostgreSQL..." : "Sync Formatted to Database"}
        </button>
      </div>

      {data?.synced && (
        <div className="mt-4 pt-4 border-t border-slate-700/50 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="rounded-lg bg-slate-950/60 p-2.5 border border-slate-800">
            <div className="text-lg font-bold text-cyan-400">{data.synced.teams ?? 0}</div>
            <div className="text-[11px] text-slate-400 font-medium">Teams Synced</div>
          </div>
          <div className="rounded-lg bg-slate-950/60 p-2.5 border border-slate-800">
            <div className="text-lg font-bold text-emerald-400">{data.synced.players ?? 0}</div>
            <div className="text-[11px] text-slate-400 font-medium">Players Synced</div>
          </div>
          <div className="rounded-lg bg-slate-950/60 p-2.5 border border-slate-800">
            <div className="text-lg font-bold text-purple-400">{data.synced.managers ?? 0}</div>
            <div className="text-[11px] text-slate-400 font-medium">Managers Synced</div>
          </div>
          <div className="rounded-lg bg-slate-950/60 p-2.5 border border-slate-800">
            <div className="text-lg font-bold text-amber-400">{data.synced.standings ?? 0}</div>
            <div className="text-[11px] text-slate-400 font-medium">Standings Rows</div>
          </div>
        </div>
      )}
    </div>
  );
};
