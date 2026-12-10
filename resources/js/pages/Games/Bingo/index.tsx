import EcommerceMetrics from "@/components/ecommerce/EcommerceMetrics";
import MonthlySalesChart from "@/components/ecommerce/MonthlySalesChart";
import StatisticsChart from "@/components/ecommerce/StatisticsChart";
import MonthlyTarget from "@/components/ecommerce/MonthlyTarget";
import RecentOrders from "@/components/ecommerce/RecentOrders";
import DemographicCard from "@/components/ecommerce/DemographicCard";
import PageMeta from "@/components/common/PageMeta";
import { useTranslation } from "react-i18next";
import BingoGrid from "./components/BingoGrid";
import BingoSelector from "./components/BingoSelector";
import BingoMaker from "./components/BingoMaker";
import { useAppSelector } from "@/store/hooks";
import { useEffect, useState } from "react";
import BingoGame from "./components/BingoGame";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { PageHeader } from "@/components/ui/PageHeader";

export default function BingoPage() {
  const { t } = useTranslation();
  const bingoIsActive = useAppSelector((state) => state.bingo.isActive);
  return (
    <>
      <PageMeta
        title={t("nav.bingo")}
        description={t("main.home.games.bingo.description")}
      />
      <div className="flex flex-col h-full overflow-hidden">
        <div>
          <Breadcrumbs items={[
            { label: t("common.home"), path: '/dashboard' },
            { label: t("nav.bingo") }
          ]} />

          <div className="py-5 flex justify-between gap-6">
            <PageHeader
              chipText={t("gamesHub.liveStage")}
              titlePrefix={t("nav.bingo")}
              gradientText=""
              description={t("main.home.games.bingo.description")}
            />

          </div>
        </div>
        {bingoIsActive ?
          <BingoGame isActive={bingoIsActive} />
          :
          <BingoMaker />
        }



      </div>

    </>
  );
}
