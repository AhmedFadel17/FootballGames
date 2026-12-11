import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface BreadcrumbProps {
  pageTitle: string;
  items?: BreadcrumbItem[];
  rootTo?: string;
  rootLabel?: string;
  actions?: React.ReactNode;
}

const PageBreadcrumb: React.FC<BreadcrumbProps> = ({
  pageTitle,
  items,
  rootTo = "/dashboard",
  rootLabel,
  actions,
}) => {
  const { t } = useTranslation();
  const resolvedRootLabel =
    rootLabel ?? t("nav.dashboard", { defaultValue: t("common.home") });

  const trail: BreadcrumbItem[] =
    items && items.length > 0 ? items : [{ label: pageTitle }];

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
      <div className="space-y-1">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
            <li>
              <Link
                className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-primary dark:hover:text-primary transition-colors"
                to={rootTo}
              >
                {resolvedRootLabel}
              </Link>
            </li>
            {trail.map((item, idx) => {
              const isLast = idx === trail.length - 1;
              return (
                <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
                  <svg
                    className="stroke-slate-400 dark:stroke-slate-500 rtl:rotate-180"
                    width="15"
                    height="15"
                    viewBox="0 0 17 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M6.0765 12.667L10.2432 8.50033L6.0765 4.33366"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {item.to && !isLast ? (
                    <Link
                      to={item.to}
                      className="text-slate-500 dark:text-slate-400 hover:text-primary dark:hover:text-primary transition-colors"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span className="text-slate-900 dark:text-white font-semibold">
                      {item.label}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
        <h1 className="font-headline text-2xl sm:text-3xl font-bold uppercase tracking-wide text-slate-900 dark:text-white">
          {pageTitle}
        </h1>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
};

export default PageBreadcrumb;
