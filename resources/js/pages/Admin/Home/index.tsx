import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Button from "@/components/ui/Buttons/Button";

export default function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const kpis = [
    {
      label: t("admin.home.kpiPlayers", { defaultValue: "Players & Entities" }),
      value: "Core DB",
      meta: t("admin.home.kpiPlayersMeta", { defaultValue: "Players, teams, competitions & seasons" }),
      icon: "sports_soccer",
      accent: "text-primary bg-primary/10 border-primary/25",
      to: "/dashboard/admin/players",
    },
    {
      label: t("admin.home.kpiGames", { defaultValue: "Games Catalog" }),
      value: "5 Modes",
      meta: t("admin.home.kpiGamesMeta", { defaultValue: "Bingo, Top List, Guess, Career & Grid" }),
      icon: "stadia_controller",
      accent: "text-amber-600 dark:text-tertiary bg-tertiary/15 border-tertiary/30",
      to: "/dashboard/admin/games",
    },
    {
      label: t("admin.home.kpiPacks", { defaultValue: "Packs & Store" }),
      value: "Economy",
      meta: t("admin.home.kpiPacksMeta", { defaultValue: "Cards, cosmetics, powerups & drop rules" }),
      icon: "inventory_2",
      accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/25",
      to: "/dashboard/admin/packs",
    },
    {
      label: t("admin.home.kpiScraper", { defaultValue: "Data Scraper" }),
      value: "Operational",
      meta: t("admin.home.kpiScraperMeta", { defaultValue: "Sync football data & monitor runs" }),
      icon: "sync",
      accent: "text-secondary bg-secondary/10 border-secondary/25",
      to: "/dashboard/admin/scraper",
    },
  ];

  const quickLinks = [
    { label: t("nav.competitions", { defaultValue: "Competitions" }), icon: "emoji_events", to: "/dashboard/admin/competitions" },
    { label: t("nav.teams", { defaultValue: "Teams" }), icon: "shield", to: "/dashboard/admin/teams" },
    { label: t("nav.players", { defaultValue: "Players" }), icon: "person", to: "/dashboard/admin/players" },
    { label: t("nav.managers", { defaultValue: "Managers" }), icon: "badge", to: "/dashboard/admin/managers" },
    { label: t("nav.countries", { defaultValue: "Countries" }), icon: "public", to: "/dashboard/admin/countries" },
    { label: t("nav.appVersions", { defaultValue: "App Versions" }), icon: "deployed_code", to: "/dashboard/admin/app-versions" },
  ];

  return (
    <>
      <PageMeta
        title={t("admin.home.metaTitle", { defaultValue: "Admin Overview - FotFun" })}
        description={t("admin.home.metaDesc", { defaultValue: "FotFun Admin Overview and Management Hub" })}
      />

      <PageBreadcrumb
        pageTitle={t("admin.home.title", { defaultValue: "Admin Overview" })}
        items={[{ label: t("admin.home.overview", { defaultValue: "Overview" }) }]}
        actions={
          <>
            <Button
              variant="secondary"
              size="md"
              startIcon={<span className="material-symbols-outlined text-[18px]">stadia_controller</span>}
              onClick={() => navigate("/dashboard/admin/games")}
            >
              {t("admin.home.manageGames", { defaultValue: "Manage Games" })}
            </Button>
            <Button
              variant="primary"
              size="md"
              startIcon={<span className="material-symbols-outlined text-[18px]">sync</span>}
              onClick={() => navigate("/dashboard/admin/scraper")}
            >
              {t("admin.home.runDataSync", { defaultValue: "Run Data Sync" })}
            </Button>
          </>
        }
      />

      <div className="space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-5">
          {kpis.map((kpi) => (
            <button
              key={kpi.label}
              type="button"
              onClick={() => navigate(kpi.to)}
              className="text-start group rounded-xl bg-white dark:bg-surface-container border border-slate-200 dark:border-white/10 p-5 transition-all duration-200 hover:border-primary/50 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {kpi.label}
                  </p>
                  <p className="font-headline text-2xl font-bold uppercase text-slate-900 dark:text-white tabular-nums">
                    {kpi.value}
                  </p>
                </div>
                <span className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border ${kpi.accent}`}>
                  <span className="material-symbols-outlined text-xl">{kpi.icon}</span>
                </span>
              </div>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
                <span className="truncate">{kpi.meta}</span>
                <span className="material-symbols-outlined text-sm text-slate-400 group-hover:text-primary transition-colors rtl:rotate-180">
                  arrow_forward
                </span>
              </p>
            </button>
          ))}
        </div>

        {/* Lower Operational Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Quick Management Directory */}
          <div className="xl:col-span-7 rounded-xl bg-white dark:bg-surface-container border border-slate-200 dark:border-white/10 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-headline text-lg font-bold uppercase tracking-wide text-slate-900 dark:text-white">
                  {t("admin.home.quickAccess", { defaultValue: "Quick Management" })}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t("admin.home.quickAccessDesc", { defaultValue: "Jump directly to core FotFun data tables and configuration." })}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {quickLinks.map((item) => (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => navigate(item.to)}
                  className="flex items-center gap-3 p-3.5 rounded-lg bg-slate-50 dark:bg-surface-container-high/60 border border-slate-200 dark:border-white/10 hover:border-primary/50 hover:bg-primary/5 dark:hover:bg-primary/10 transition-all text-start"
                >
                  <span className="material-symbols-outlined text-xl text-primary">
                    {item.icon}
                  </span>
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* System & Scraper Operations Card */}
          <div className="xl:col-span-5 rounded-xl bg-white dark:bg-surface-container border border-slate-200 dark:border-white/10 p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-lg font-bold uppercase tracking-wide text-slate-900 dark:text-white">
                  {t("admin.home.operations", { defaultValue: "Operations Console" })}
                </h2>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {t("admin.home.ready", { defaultValue: "Ready" })}
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {t("admin.home.operationsDesc", {
                  defaultValue:
                    "Monitor football data ingestion, manage push notifications, and keep mobile app versions up to date from one place.",
                })}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 pt-2 border-t border-slate-200 dark:border-white/10">
              <Button
                variant="primary"
                size="sm"
                startIcon={<span className="material-symbols-outlined text-[16px]">sync</span>}
                onClick={() => navigate("/dashboard/admin/scraper")}
              >
                {t("nav.scraper", { defaultValue: "Open Scraper" })}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                startIcon={<span className="material-symbols-outlined text-[16px]">notifications_active</span>}
                onClick={() => navigate("/dashboard/admin/push-notifications")}
              >
                {t("nav.pushNotifications", { defaultValue: "Push Notifications" })}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
