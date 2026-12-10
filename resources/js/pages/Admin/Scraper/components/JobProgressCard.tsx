import React, { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ScrapingJobItem, useCancelScraperJobMutation } from "@/store/apis";
import { FaTerminal, FaTimes, FaCheckCircle, FaExclamationTriangle, FaSpinner } from "react-icons/fa";
import { showToast } from "@/utils/toast";

interface Props {
  job: ScrapingJobItem;
  onRefresh?: () => void;
  onJobUpdated?: (job: ScrapingJobItem) => void;
}

export const JobProgressCard: React.FC<Props> = ({ job, onRefresh, onJobUpdated }) => {
  const { t } = useTranslation();
  const [cancelJob, { isLoading: isCancelling }] = useCancelScraperJobMutation();
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [job.log_output]);

  const handleCancel = async () => {
    try {
      const res = await cancelJob(job.job_uuid).unwrap();
      showToast.info(res.message || t("admin.scraper.progress.jobCancelled"));
      if (res.job && onJobUpdated) {
        onJobUpdated(res.job);
      }
      onRefresh?.();
    } catch (err: any) {
      showToast.error(err?.data?.message || t("admin.scraper.progress.cancelFailed"));
    }
  };

  const localizedStage = job.stage
    ? t(`admin.scraper.stages.${job.stage}`, { defaultValue: job.stage })
    : "";

  const getStatusBadge = () => {
    switch (job.status) {
      case "completed":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <FaCheckCircle size={12} /> {t("admin.scraper.status.completed")}
          </span>
        );
      case "running":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 animate-pulse">
            <FaSpinner className="animate-spin" size={12} />{" "}
            {t("admin.scraper.progress.runningWithStage", { stage: localizedStage })}
          </span>
        );
      case "failed":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-400 border border-rose-500/30">
            <FaExclamationTriangle size={12} /> {t("admin.scraper.status.failed")}
          </span>
        );
      case "cancelled":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/30">
            {t("admin.scraper.status.cancelled")}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-gray-500/20 text-gray-400 border border-gray-500/30">
            {t(`admin.scraper.status.${job.status}`, { defaultValue: job.status })}
          </span>
        );
    }
  };

  const canCancel = job.status === "running" || job.status === "pending";

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900/90 via-slate-800/80 to-slate-900/90 border border-cyan-500/30 shadow-2xl backdrop-blur-xl p-6 mb-8">
      <div className="absolute top-0 end-0 -mt-10 -me-10 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-bold text-white tracking-wide">
              {t("admin.scraper.progress.jobLabel")}{" "}
              <span dir="ltr" className="font-mono text-cyan-400">#{job.job_uuid.substring(0, 8)}</span>
            </h3>
            {getStatusBadge()}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {t("admin.scraper.progress.target")}{" "}
            <span className="text-slate-200 font-medium capitalize">
              {t(`admin.scraper.targets.${job.target_type}`, { defaultValue: job.target_type })}
            </span>{" "}
            {job.target_identifier && <span dir="ltr">({job.target_identifier})</span>} •{" "}
            {t("admin.scraper.progress.mode")}{" "}
            <span className="text-slate-200 capitalize">
              {t(`admin.scraper.modes.${job.mode}`, { defaultValue: job.mode })}
            </span>{" "}
            • {t("admin.scraper.progress.records")}{" "}
            <span className="font-mono text-cyan-300">{job.records_scraped}</span>
          </p>
        </div>

        {canCancel && (
          <button
            onClick={handleCancel}
            disabled={isCancelling}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-all cursor-pointer disabled:opacity-50"
          >
            <FaTimes size={12} />{" "}
            {isCancelling ? t("admin.scraper.progress.cancelling") : t("admin.scraper.progress.cancelTask")}
          </button>
        )}
      </div>

      {/* Progress Bar */}
      <div className="mb-5">
        <div className="flex justify-between text-xs font-medium text-slate-300 mb-2">
          <span>{t("admin.scraper.progress.overallProgress", { stage: localizedStage })}</span>
          <span dir="ltr" className="font-mono text-cyan-400">{job.progress}%</span>
        </div>
        <div className="w-full h-3 rounded-full bg-slate-950/80 border border-slate-700/50 overflow-hidden relative">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500 transition-all duration-500 ease-out relative"
            style={{ width: `${Math.min(100, Math.max(0, job.progress))}%` }}
          >
            <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]" />
          </div>
        </div>
      </div>

      {/* Error Message Banner */}
      {job.error_message && (
        <div dir="ltr" className="mb-4 rounded-xl bg-rose-950/50 border border-rose-500/30 p-3 text-xs text-rose-300 font-mono whitespace-pre-wrap">
          {job.error_message}
        </div>
      )}

      {/* Live Terminal Output */}
      <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-4 font-mono text-xs text-slate-300">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800/80 text-slate-400 text-[11px]">
          <span className="flex items-center gap-2 font-sans">
            <FaTerminal className="text-cyan-400" /> {t("admin.scraper.progress.liveConsole")}
          </span>
          <span className="text-slate-500 font-sans">{t("admin.scraper.progress.stdoutStream")}</span>
        </div>
        <div dir="ltr" className="h-44 overflow-y-auto space-y-1 select-text scrollbar-thin scrollbar-thumb-slate-700">
          {job.log_output ? (
            job.log_output.split("\n").map((line, idx) => (
              <div key={idx} className="leading-relaxed font-mono">
                {line.includes("__JSON_EVENT__") ? null : (
                  <span
                    className={
                      line.includes("ERROR")
                        ? "text-rose-400 font-semibold"
                        : line.includes("WARN")
                        ? "text-amber-300"
                        : "text-slate-300"
                    }
                  >
                    {line}
                  </span>
                )}
              </div>
            ))
          ) : (
            <div className="text-slate-500 italic font-sans">{t("admin.scraper.progress.waitingLogs")}</div>
          )}
          <div ref={logEndRef} />
        </div>
      </div>
    </div>
  );
};
