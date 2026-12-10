import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  ScrapingJobItem,
  useCancelScraperJobMutation,
  usePauseScraperJobMutation,
  useResumeScraperJobMutation,
  useRetryScraperJobMutation,
  useGetScraperJobErrorsQuery,
  useRetryScraperJobErrorsMutation,
  useDismissScraperJobErrorsMutation,
} from "@/store/apis";
import { showToast } from "@/utils/toast";

interface JobInspectorDrawerProps {
  job: ScrapingJobItem | null;
  isOpen: boolean;
  onClose: () => void;
  onJobUpdated?: (job: ScrapingJobItem) => void;
}

export const JobInspectorDrawer: React.FC<JobInspectorDrawerProps> = ({
  job,
  isOpen,
  onClose,
  onJobUpdated,
}) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<"stages" | "errors" | "logs">("stages");
  const [selectedErrorIds, setSelectedErrorIds] = useState<number[]>([]);

  const [pauseJob, { isLoading: isPausing }] = usePauseScraperJobMutation();
  const [resumeJob, { isLoading: isResuming }] = useResumeScraperJobMutation();
  const [retryJob, { isLoading: isRetrying }] = useRetryScraperJobMutation();
  const [cancelJob, { isLoading: isCancelling }] = useCancelScraperJobMutation();
  const [retryErrors, { isLoading: isRetryingErrors }] = useRetryScraperJobErrorsMutation();
  const [dismissErrors, { isLoading: isDismissingErrors }] = useDismissScraperJobErrorsMutation();

  const { data: errorsRes, refetch: refetchErrors } = useGetScraperJobErrorsQuery(
    { uuid: job?.job_uuid || "" },
    { skip: !isOpen || !job?.job_uuid, pollingInterval: job?.status === "running" ? 5000 : 0 }
  );

  useEffect(() => {
    setSelectedErrorIds([]);
  }, [job?.job_uuid]);

  if (!isOpen || !job) return null;

  const errors = errorsRes?.data ?? [];
  const pendingErrors = errors.filter((e) => e.status === "pending");
  const stages = job.checkpoint?.stages ? Object.entries(job.checkpoint.stages) : [];

  const handlePause = async () => {
    try {
      const res = await pauseJob(job.job_uuid).unwrap();
      if (res.job) onJobUpdated?.(res.job);
      showToast.success(t("common.success"), res.message);
    } catch (err: any) {
      showToast.error(t("common.error"), err?.data?.message || t("errors.unexpected"));
    }
  };

  const handleResume = async () => {
    try {
      const res = await resumeJob(job.job_uuid).unwrap();
      if (res.job) onJobUpdated?.(res.job);
      showToast.success(t("common.success"), res.message);
    } catch (err: any) {
      showToast.error(t("common.error"), err?.data?.message || t("errors.unexpected"));
    }
  };

  const handleRetry = async () => {
    try {
      const res = await retryJob(job.job_uuid).unwrap();
      if (res.job) onJobUpdated?.(res.job);
      showToast.success(t("common.success"), res.message);
    } catch (err: any) {
      showToast.error(t("common.error"), err?.data?.message || t("errors.unexpected"));
    }
  };

  const handleCancel = async () => {
    try {
      const res = await cancelJob(job.job_uuid).unwrap();
      if (res.job) onJobUpdated?.(res.job);
      showToast.success(t("common.success"), res.message);
    } catch (err: any) {
      showToast.error(t("common.error"), err?.data?.message || t("errors.unexpected"));
    }
  };

  const handleRetryErrors = async (ids?: number[]) => {
    try {
      const res = await retryErrors({ uuid: job.job_uuid, error_ids: ids }).unwrap();
      showToast.success(t("common.success"), res.message);
      setSelectedErrorIds([]);
      refetchErrors();
    } catch (err: any) {
      showToast.error(t("common.error"), err?.data?.message || t("errors.unexpected"));
    }
  };

  const handleDismissErrors = async (ids?: number[]) => {
    try {
      const res = await dismissErrors({ uuid: job.job_uuid, error_ids: ids }).unwrap();
      showToast.success(t("common.success"), res.message);
      setSelectedErrorIds([]);
      refetchErrors();
    } catch (err: any) {
      showToast.error(t("common.error"), err?.data?.message || t("errors.unexpected"));
    }
  };

  const toggleSelectError = (id: number) => {
    setSelectedErrorIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const isRunning = job.status === "running" || job.status === "pending";
  const isPaused = job.status === "paused" || job.status === "pausing";
  const canRetry = job.status === "failed" || job.status === "cancelled" || job.status === "completed_with_errors";

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Opposite-side Slide-Over Drawer (right in LTR, left in RTL via justify-end) */}
      <aside className="relative z-10 w-full max-w-xl h-full bg-[#0e1528] border-s border-white/10 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-white/10 bg-[#131b2e]/90 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-sm font-bold text-[#4cd7f6]" dir="ltr">
                  #{job.job_uuid.slice(0, 8)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-white/10 text-white">
                  {job.status.replace(/_/g, " ")}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 truncate">
                {job.mode} · {job.target_type} {job.target_identifier ? `(${job.target_identifier})` : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t("common.close")}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium capitalize">{job.stage}</span>
              <span className="font-mono font-bold text-[#4cd7f6]" dir="ltr">
                {job.progress}% · {job.records_scraped.toLocaleString()} {t("common.results")}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#4cd7f6] to-purple-500 transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(0, job.progress))}%` }}
              />
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {isRunning && job.mode === "sync" && (
              <button
                type="button"
                disabled={isPausing}
                onClick={handlePause}
                className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-sm">pause</span>
                {t("admin.scraper.pause", "Pause")}
              </button>
            )}
            {isPaused && (
              <button
                type="button"
                disabled={isResuming}
                onClick={handleResume}
                className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-sm rtl:rotate-180">play_arrow</span>
                {t("admin.scraper.resume", "Resume")}
              </button>
            )}
            {canRetry && (
              <button
                type="button"
                disabled={isRetrying}
                onClick={handleRetry}
                className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-sm">replay</span>
                {t("common.retry")}
              </button>
            )}
            {(isRunning || isPaused) && (
              <button
                type="button"
                disabled={isCancelling}
                onClick={handleCancel}
                className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-sm">stop</span>
                {t("common.cancel")}
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/10 bg-[#0b1122] px-4">
          {(["stages", "errors", "logs"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === tab
                  ? "border-[#4cd7f6] text-[#4cd7f6]"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              <span>
                {tab === "stages"
                  ? t("admin.scraper.tabs.stages", "Stages")
                  : tab === "errors"
                  ? t("admin.scraper.tabs.errors", "Errors")
                  : t("admin.scraper.tabs.logs", "Live Logs")}
              </span>
              {tab === "errors" && pendingErrors.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-rose-500/20 text-rose-300">
                  {pendingErrors.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {activeTab === "stages" && (
            <div className="space-y-2.5">
              {job.error_message && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200 font-mono break-words">
                  {job.error_message}
                </div>
              )}
              {stages.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">
                  {t("admin.scraper.noStages", "Stage breakdown is available for checkpointed sync jobs.")}
                </p>
              ) : (
                stages.map(([stageKey, info]) => (
                  <div
                    key={stageKey}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06]"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`material-symbols-outlined text-lg ${
                          info.status === "completed"
                            ? "text-emerald-400"
                            : info.status === "running"
                            ? "text-[#4cd7f6] animate-spin"
                            : info.status === "failed"
                            ? "text-rose-400"
                            : info.status === "paused"
                            ? "text-amber-400"
                            : "text-slate-500"
                        }`}
                      >
                        {info.status === "completed"
                          ? "check_circle"
                          : info.status === "running"
                          ? "sync"
                          : info.status === "failed"
                          ? "error"
                          : info.status === "paused"
                          ? "pause_circle"
                          : "radio_button_unchecked"}
                      </span>
                      <div>
                        <div className="text-xs font-bold text-white capitalize">
                          {stageKey.replace(/_/g, " ")}
                        </div>
                        <div className="text-[11px] text-slate-400 capitalize">{info.status}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span className="text-slate-200">{info.processed.toLocaleString()}</span>
                      {info.errors > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 text-[10px]">
                          {info.errors} err
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "errors" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isRetryingErrors || pendingErrors.length === 0}
                    onClick={() =>
                      handleRetryErrors(selectedErrorIds.length > 0 ? selectedErrorIds : undefined)
                    }
                    className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-bold disabled:opacity-40"
                  >
                    {selectedErrorIds.length > 0
                      ? `${t("common.retry")} (${selectedErrorIds.length})`
                      : t("admin.scraper.retryAllErrors", "Retry All")}
                  </button>
                  <button
                    type="button"
                    disabled={isDismissingErrors || pendingErrors.length === 0}
                    onClick={() =>
                      handleDismissErrors(selectedErrorIds.length > 0 ? selectedErrorIds : undefined)
                    }
                    className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-xs font-bold disabled:opacity-40"
                  >
                    {t("admin.scraper.dismissErrors", "Dismiss")}
                  </button>
                </div>
                <a
                  href={`/api/v1/admin/scraper/jobs/${job.job_uuid}/errors/download`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-200 text-xs font-bold inline-flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-sm">download</span>
                  .jsonl
                </a>
              </div>

              {errors.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">
                  {t("admin.scraper.noErrors", "No skipped or failed records logged for this job.")}
                </p>
              ) : (
                <div className="space-y-2">
                  {errors.map((err) => (
                    <div
                      key={err.id}
                      className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07] space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label className="flex items-center gap-2 text-xs font-bold text-white cursor-pointer">
                          {err.status === "pending" && (
                            <input
                              type="checkbox"
                              checked={selectedErrorIds.includes(err.id)}
                              onChange={() => toggleSelectError(err.id)}
                              className="rounded border-white/20 bg-transparent text-[#4cd7f6]"
                            />
                          )}
                          <span className="uppercase text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-slate-300">
                            {err.entity_type}
                          </span>
                          <span className="truncate">{err.identifier || `#${err.id}`}</span>
                        </label>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] uppercase text-slate-400">{err.status}</span>
                          {err.status === "pending" && (
                            <button
                              type="button"
                              onClick={() => handleRetryErrors([err.id])}
                              className="text-[11px] font-bold text-[#4cd7f6] hover:underline"
                            >
                              {t("common.retry")}
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-[11px] text-rose-300/90 font-mono break-words">
                        {err.error_message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "logs" && (
            <pre
              dir="ltr"
              className="p-4 rounded-xl bg-[#060b18] border border-white/10 text-[11px] font-mono text-slate-300 whitespace-pre-wrap break-words max-h-[65vh] overflow-y-auto"
            >
              {job.log_output || t("common.noData")}
            </pre>
          )}
        </div>
      </aside>
    </div>
  );
};

export default JobInspectorDrawer;
