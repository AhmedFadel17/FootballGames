import React from "react";
import { useTranslation } from "react-i18next";
import { ScrapingJobItem } from "@/store/apis";
import { FaCheckCircle, FaExclamationTriangle, FaSpinner, FaHistory, FaBan } from "react-icons/fa";

interface Props {
  jobs: ScrapingJobItem[];
  onSelectJob: (job: ScrapingJobItem) => void;
  selectedJobUuid?: string;
}

export const JobHistoryTable: React.FC<Props> = ({ jobs, onSelectJob, selectedJobUuid }) => {
  const { t } = useTranslation();

  const renderStatus = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <FaCheckCircle size={10} /> {t("admin.scraper.status.completed")}
          </span>
        );
      case "running":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 animate-pulse">
            <FaSpinner className="animate-spin" size={10} /> {t("admin.scraper.status.running")}
          </span>
        );
      case "failed":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <FaExclamationTriangle size={10} /> {t("admin.scraper.status.failed")}
          </span>
        );
      case "cancelled":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <FaBan size={10} /> {t("admin.scraper.status.cancelled")}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-500/10 text-slate-400 border border-slate-500/20">
            {t(`admin.scraper.status.${status}`, { defaultValue: status })}
          </span>
        );
    }
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-800/80 border border-slate-700/60 p-6 backdrop-blur-xl shadow-xl">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
        <FaHistory className="text-cyan-400" />
        <h4 className="text-base font-bold text-white">{t("admin.scraper.history.title")}</h4>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-start text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
              <th className="pb-3 px-3">{t("admin.scraper.history.colJobId")}</th>
              <th className="pb-3 px-3">{t("admin.scraper.history.colModeTarget")}</th>
              <th className="pb-3 px-3">{t("admin.scraper.history.colIdentifier")}</th>
              <th className="pb-3 px-3">{t("admin.scraper.history.colStatus")}</th>
              <th className="pb-3 px-3">{t("admin.scraper.history.colProgress")}</th>
              <th className="pb-3 px-3">{t("admin.scraper.history.colRecords")}</th>
              <th className="pb-3 px-3">{t("admin.scraper.history.colCreated")}</th>
              <th className="pb-3 px-3 text-end">{t("admin.scraper.history.colAction")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {jobs.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-6 text-center text-slate-500 italic">
                  {t("admin.scraper.history.empty")}
                </td>
              </tr>
            ) : (
              jobs.map((j) => {
                const isSelected = j.job_uuid === selectedJobUuid;
                return (
                  <tr
                    key={j.id}
                    className={`hover:bg-slate-800/40 transition-colors cursor-pointer ${
                      isSelected ? "bg-cyan-500/10 border-s-2 border-cyan-400" : ""
                    }`}
                    onClick={() => onSelectJob(j)}
                  >
                    <td dir="ltr" className="py-3 px-3 font-mono text-cyan-300">
                      #{j.job_uuid.substring(0, 8)}
                    </td>
                    <td className="py-3 px-3 font-medium text-white capitalize">
                      {t(`admin.scraper.modes.${j.mode}`, { defaultValue: j.mode })}{" "}
                      <span className="text-slate-400">
                        ({t(`admin.scraper.targets.${j.target_type}`, { defaultValue: j.target_type })})
                      </span>
                    </td>
                    <td dir="ltr" className="py-3 px-3 text-slate-300">
                      {j.target_identifier || j.competition || j.season_range || "-"}
                    </td>
                    <td className="py-3 px-3">{renderStatus(j.status)}</td>
                    <td dir="ltr" className="py-3 px-3 font-mono text-slate-300">{j.progress}%</td>
                    <td className="py-3 px-3 font-mono text-slate-300">{j.records_scraped}</td>
                    <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                      {new Date(j.created_at).toLocaleString([], {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="py-3 px-3 text-end">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectJob(j);
                        }}
                        className="px-2.5 py-1 rounded text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-cyan-300 transition"
                      >
                        {t("admin.scraper.history.inspect")}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
