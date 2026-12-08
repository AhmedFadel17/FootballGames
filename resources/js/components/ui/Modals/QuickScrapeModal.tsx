import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
    Array<{ value: string; label: string; icon: string; desc: string }>
> = {
    competition: [
        { value: "standings", label: "Standings", icon: "leaderboard", desc: "League table & points" },
        { value: "squad", label: "Squads", icon: "groups", desc: "All club rosters & staff" },
        { value: "metadata", label: "Metadata", icon: "info", desc: "Competition profile" },
        { value: "all", label: "Full Sync", icon: "bolt", desc: "Complete league pipeline" },
    ],
    team: [
        { value: "squad", label: "Squad & Staff", icon: "groups", desc: "Players & manager" },
        { value: "honours", label: "Honours", icon: "emoji_events", desc: "Trophies & titles" },
        { value: "all", label: "Full Sync", icon: "bolt", desc: "Complete team update" },
    ],
    player: [
        { value: "stats", label: "Stats & Career", icon: "monitoring", desc: "Bio, value & career stats" },
        { value: "transfers", label: "Transfers", icon: "swap_horiz", desc: "Transfer history" },
        { value: "all", label: "Full Sync", icon: "bolt", desc: "Full player profile" },
    ],
};

export const QuickScrapeModal: React.FC<QuickScrapeModalProps> = ({
    isOpen,
    onClose,
    target,
    onDispatched,
}) => {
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
            showToast.error("Invalid Range", "Start year must be less than or equal to end year.");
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
                "Scrape Job Queued",
                `Dispatched ${scope} update for ${target.name}. Monitor live progress in Scraper Hub.`
            );
            onDispatched?.();
            onClose();
        } catch (err: any) {
            showToast.error("Scrape Failed", err?.data?.message || "Failed to dispatch targeted scrape job.");
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            size="md"
            title={`Quick Scrape — ${target.name}`}
            subtitle={target.subtitle || `Targeted ${target.entityType} update`}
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
                        <span>Open Scraper Hub</span>
                        <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                    </button>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                            className="px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] rounded-xl transition-all cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={handleLaunch}
                            disabled={isLoading}
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#003640] bg-gradient-to-r from-[#4cd7f6] to-[#38bdf8] hover:brightness-110 rounded-xl shadow-[0_0_20px_rgba(76,215,246,0.28)] transition-all disabled:opacity-50 cursor-pointer"
                        >
                            <span
                                className={`material-symbols-outlined text-[16px] ${
                                    isLoading ? "animate-spin" : ""
                                }`}
                            >
                                {isLoading ? "sync" : "play_arrow"}
                            </span>
                            <span>{isLoading ? "Queuing..." : "Launch Scrape"}</span>
                        </button>
                    </div>
                </div>
            }
        >
            <div className="space-y-4">
                {/* Scope Selection */}
                <div className="space-y-2">
                    <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-400">
                        Update Scope
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                        {scopes.map((opt) => {
                            const active = scope === opt.value;
                            return (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => setScope(opt.value)}
                                    className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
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
                                        <span className="text-xs font-bold">{opt.label}</span>
                                    </div>
                                    <p className="text-[10px] text-slate-400 mt-1">{opt.desc}</p>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Season Range */}
                {showsSeasonRange && (
                    <div className="rounded-xl bg-[#171f33]/55 border border-white/[0.05] p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between">
                            <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                                Season Range (Ending Year)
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
                                    Current ({currentYear})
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
                                    Last 5 yrs
                                </button>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <span className="block text-[10px] text-slate-400 mb-1">Start Year</span>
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
                                <span className="block text-[10px] text-slate-400 mb-1">End Year</span>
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

                {/* Auto-Sync Toggle */}
                <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#171f33]/55 border border-white/[0.05] cursor-pointer">
                    <div>
                        <div className="text-xs font-semibold text-[#dae2fd]">
                            Auto-sync to PostgreSQL
                        </div>
                        <div className="text-[11px] text-slate-400">
                            Automatically format and upsert scraped data into the database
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
                                autoSync ? "translate-x-5" : "translate-x-0"
                            }`}
                        />
                    </button>
                </label>
            </div>
        </Modal>
    );
};

export default QuickScrapeModal;
