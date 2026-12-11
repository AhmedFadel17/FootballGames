import React from 'react';
import { Link } from 'react-router-dom';

export interface EntityTabItem {
  id: string;
  label: string;
  icon?: string;
  count?: number;
}

interface EntityDetailsShellProps {
  backTo: string;
  backLabel: string;
  entityMeta?: string;
  hero: React.ReactNode;
  tabs?: EntityTabItem[];
  activeTab?: string;
  onTabChange?: (tabId: string) => void;
  tabActions?: React.ReactNode;
  children: React.ReactNode;
}

export const EntityDetailsShell: React.FC<EntityDetailsShellProps> = ({
  backTo,
  backLabel,
  entityMeta,
  hero,
  tabs,
  activeTab,
  onTabChange,
  tabActions,
  children,
}) => {
  return (
    <div className="space-y-6 pb-16 antialiased text-slate-900 dark:text-on-surface">
      {/* Top Back Action Bar (Stitch Design) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={backTo}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <span className="material-symbols-outlined text-lg rtl:rotate-180">arrow_back</span>
          <span>{backLabel}</span>
        </Link>
        {entityMeta && (
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
            {entityMeta}
          </span>
        )}
      </div>

      {/* Entity Hero Card */}
      <section className="rounded-xl bg-white dark:bg-surface-container border border-slate-200 dark:border-white/10 p-6 shadow-sm">
        {hero}
      </section>

      {/* Tabbed / Sectioned Content Panel */}
      {tabs && tabs.length > 0 && onTabChange ? (
        <section className="rounded-xl bg-white dark:bg-surface-container border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 border-b border-slate-200 dark:border-white/10">
            <div className="flex flex-wrap items-center gap-6 -mb-px">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onTabChange(tab.id)}
                    className={`inline-flex items-center gap-2 py-3.5 text-sm font-semibold border-b-2 transition-colors ${
                      isActive
                        ? 'border-primary text-primary'
                        : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-white/20'
                    }`}
                  >
                    {tab.icon && (
                      <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
                    )}
                    <span>{tab.label}</span>
                    {typeof tab.count === 'number' && (
                      <span
                        className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold tabular-nums ${
                          isActive
                            ? 'bg-primary/15 text-primary'
                            : 'bg-slate-100 dark:bg-surface-container-high text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {tabActions && <div className="py-2">{tabActions}</div>}
          </div>
          <div className="p-6">{children}</div>
        </section>
      ) : (
        <div className="space-y-6">{children}</div>
      )}
    </div>
  );
};

export default EntityDetailsShell;
