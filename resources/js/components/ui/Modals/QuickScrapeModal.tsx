import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Modal from "./index";
import { useTriggerTargetedUpdateMutation } from "@/store/apis/admin/dataHealth.api";
import { showToast } from "@/utils/toast";

export type QuickScrapeEntityType = "competition" | "team" | "player";

export interface QuickScrapeTarget {
    entityType: QuickScrapeEntityType;
    entityId: number;
    name: string;
    subtitle?: string;
    imageUrl?: string;
}

interface QuickScrapeModalProps {
    isOpen: boolean;
    onClose: () => void;
    target: QuickScrapeTarget | null;
    onDispatched?: () => void;
}

const SCOPE_OPTIONS: Record<
    QuickScrapeEntityType,
    Array<{ value: string; labelKey: string; icon: string; descKey: string }>
> = {
    competition: [
        { value: "standings", labelKey: "common.quickScrape.scopes.standings", icon: "leaderboard", descKey: "common.quickScrape.scopes.standingsDesc" },
        { value: "squad", labelKey: "common.quickScrape.scopes.squad", icon: "groups", descKey: "common.quickScrape.scopes.squadDesc" },
        { value: "metadata", labelKey: "common.quickScrape.scopes.metadata", icon: "info", descKey: "common.quickScrape.scopes.metadataDesc" },
        { value: "all", labelKey: "common.quickScrape.scopes.all", icon: "bolt", descKey: "common.quickScrape.scopes.allCompDesc" },
    ],
    team: [
        { value: "squad", labelKey: "common.quickScrape.scopes.teamSquad", icon: "groups", descKey: "common.quickScrape.scopes.teamSquadDesc" },
        { value: "honours", labelKey: "common.quickScrape.scopes.honours", icon: "emoji_events", descKey: "common.quickScrape.scopes.honoursDesc" },
        { value: "all", labelKey: "common.quickScrape.scopes.all", icon: "bolt", descKey: "common.quickScrape.scopes.allTeamDesc" },
    ],
    player: [
        { value: "stats", labelKey: "common.quickScrape.scopes.stats", icon: "monitoring", descKey: "common.quickScrape.scopes.statsDesc" },
        { value: "transfers", labelKey: "common.quickScrape.scopes.transfers", icon: "swap_horiz", descKey: "common.quickScrape.scopes.transfersDesc" },
        { value: "all", labelKey: "common.quickScrape.scopes.all", icon: "bolt", descKey: "common.quickScrape.scopes.allPlayerDesc" },
    ],
};

export const QuickScrapeModal: React.FC<QuickScrapeModalProps> = ({
    isOpen,
    onClose,
    target,
    onDispatched,
}) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const currentYear = new Date().getFullYear();

    const [scope, setScope] = useState<string>("standings");
    const [startYear, setStartYear] = useState<number>(currentYear);
    const [endYear, setEndYear] = useState<number>(currentYear);
    const [autoSync, setAutoSync] = useState<boolean>(true);

    const [triggerUpdate, { isLoading }] = useTriggerTargetedUpdateMutation();

    useEffect(() => {
        if (!target) return;
        const firstScope = SCOPE_OPTIONS[target.entityType][0]?.value || "all";
        setScope(firstScope);
        setStartYear(currentYear);
        setEndYear(currentYear);
        setAutoSync(true);
    }, [target, currentYear]);

    if (!target) return null;

    const scopes = SCOPE_OPTIONS[target.entityType];
    const showsSeasonRange =
        target.entityType === "competition" ||
        (target.entityType === "team" && scope !== "honours");

    const handleLaunch = async () => {
        if (showsSeasonRange && startYear > endYear) {
            showToast.error(t("common.quickScrape.invalidRange"), t("common.quickScrape.invalidRangeDesc"));
            return;
        }

        try {
            await triggerUpdate({
                entity_type: target.entityType,
                entity_id: target.entityId,
                target_data: scope,
                start_year: showsSeasonRange ? startYear : undefined,
                end_year: showsSeasonRange ? endYear : undefined,
                auto_sync: autoSync,
            }).unwrap();

            showToast.success(
                t("common.quickScrape.jobQueued"),
                t("common.quickScrape.jobQueuedDesc", { scope, name: target.name })
            );
            onDispatched?.();
            onClose();
        } catch (err: any) {
            showToast.error(
                t("common.quickScrape.scrapeFailed"),
                err?.data?.message || t("common.quickScrape.scrapeFailedDesc")
            );
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            size="md"
            title={t("common.quickScrape.title", { name: target.name })}
            subtitle={target.subtitle || t("common.quickScrape.targetedUpdate", { type: target.entityType })}
            badge={target.entityType}
            badgeVariant="cyan"
            icon={
                target.imageUrl ? (
                    <img
                        src={target.imageUrl}
                        alt={target.name}
                        className="w-7 h-7 object-contain"
                    />
                ) : (
                    <span className="material-symbols-outlined text-[20px] text-[#4cd7f6]">
                        sync
                    </span>
                )
            }
            footer={
                <div className="w-full flex items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={() => {
                            onClose();
                            navigate("/dashboard/admin/scraper");
                        }}
                        className="text-[11px] font-semibold text-slate-400 hover:text-[#4cd7f6] inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                        <span>{t("common.quickScrape.openHub")}</span>
                        <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                    </button>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                            className="px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] rounded-xl transition-all cursor-pointer"
                        >
                            {t("common.cancel")}
                        </button>
                        <button
                            type="button"
                            onClick={handleLaunch}
                            disabled={isLoading}
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#003640] bg-gradient-to-r from-[#4cd7f6] to-[#38bdf8] hover:brightness-110 rounded-xl shadow-[0_0_20px_rgba(76,215,246,0.28)] transition-all disabled:opacity-50 cursor-pointer"
                        >
                            <span
                                className={`material-symbols-outlined text-[16px] ${
                                    isLoading ? "animate-spin" : "rtl:rotate-180"
                                }`}
                            >
                                {isLoading ? "sync" : "play_arrow"}
                            </span>
                            <span>{isLoading ? t("common.quickScrape.queuing") : t("common.quickScrape.launch")}</span>
                        </button>
                    </div>
                </div>
            }
        >
            <div className="space-y-4">
                <div className="space-y-2">
                    <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-400">
                        {t("common.quickScrape.updateScope")}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                        {scopes.map((opt) => {
                            const active = scope === opt.value;
                            return (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => setScope(opt.value)}
                                    className={`text-start p-3 rounded-xl border transition-all cursor-pointer ${
                                        active
                                            ? "bg-[#4cd7f6]/12 border-[#4cd7f6]/45 text-white shadow-[0_0_16px_rgba(76,215,246,0.12)]"
                                            : "bg-[#171f33]/60 border-white/[0.06] text-slate-300 hover:border-white/15"
                                    }`}
                                >
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`material-symbols-outlined text-[16px] ${
                                                active ? "text-[#4cd7f6]" : "text-slate-400"
                                            }`}
                                        >
                                            {opt.icon}
                                        </span>
                                        <span className="text-xs font-bold">{t(opt.labelKey)}</span>
                                    </div>
                                    <p className="text-[10px] text-slate-400 mt-1">{t(opt.descKey)}</p>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {showsSeasonRange && (
                    <div className="rounded-xl bg-[#171f33]/55 border border-white/[0.05] p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between">
                            <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                                {t("common.quickScrape.seasonRange")}
                            </label>
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setStartYear(currentYear);
                                        setEndYear(currentYear);
                                    }}
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border transition cursor-pointer ${
                                        startYear === currentYear && endYear === currentYear
                                            ? "bg-[#4cd7f6]/15 text-[#4cd7f6] border-[#4cd7f6]/35"
                                            : "bg-white/[0.04] text-slate-400 border-white/[0.08] hover:text-white"
                                    }`}
                                >
                                    {t("common.quickScrape.currentYear", { year: currentYear })}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setStartYear(currentYear - 4);
                                        setEndYear(currentYear);
                                    }}
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border transition cursor-pointer ${
                                        startYear === currentYear - 4 && endYear === currentYear
                                            ? "bg-purple-500/20 text-[#ddb7ff] border-purple-400/40"
                                            : "bg-white/[0.04] text-slate-400 border-white/[0.08] hover:text-white"
                                    }`}
                                >
                                    {t("common.quickScrape.last5Years")}
                                </button>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <span className="block text-[10px] text-slate-400 mb-1">{t("common.quickScrape.startYear")}</span>
                                <input
                                    type="number"
                                    min={1950}
                                    max={2035}
                                    value={startYear}
                                    onChange={(e) => setStartYear(parseInt(e.target.value, 10) || currentYear)}
                                    className="w-full bg-[#060e20]/70 border border-white/[0.08] focus:border-[#4cd7f6]/50 rounded-xl px-3 py-2 text-xs font-mono text-center text-[#dae2fd] focus:outline-none"
                                />
                            </div>
                            <div>
                                <span className="block text-[10px] text-slate-400 mb-1">{t("common.quickScrape.endYear")}</span>
                                <input
                                    type="number"
                                    min={1950}
                                    max={2035}
                                    value={endYear}
                                    onChange={(e) => setEndYear(parseInt(e.target.value, 10) || currentYear)}
                                    className="w-full bg-[#060e20]/70 border border-white/[0.08] focus:border-[#4cd7f6]/50 rounded-xl px-3 py-2 text-xs font-mono text-center text-[#dae2fd] focus:outline-none"
                                />
                            </div>
                        </div>
                    </div>
                )}

                <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#171f33]/55 border border-white/[0.05] cursor-pointer">
                    <div>
                        <div className="text-xs font-semibold text-[#dae2fd]">
                            {t("common.quickScrape.autoSyncTitle")}
                        </div>
                        <div className="text-[11px] text-slate-400">
                            {t("common.quickScrape.autoSyncDesc")}
                        </div>
                    </div>
                    <button
                        type="button"
                        role="switch"
                        aria-checked={autoSync}
                        onClick={() => setAutoSync(!autoSync)}
                        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${
                            autoSync ? "bg-[#4cd7f6]" : "bg-white/10"
                        }`}
                    >
                        <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                                autoSync ? "translate-x-5 rtl:-translate-x-5" : "translate-x-0"
                            }`}
                        />
                    </button>
                </label>
            </div>
        </Modal>
    );
};

export default QuickScrapeModal;
