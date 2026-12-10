
import PageMeta from "@/components/common/PageMeta";
import { useTranslation } from "react-i18next";
import GridGameMaker from "./components/GridGameMaker";
import { useAppSelector } from "@/store/hooks";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { PageHeader } from "@/components/ui/PageHeader";
import GridGame from "./components/GridGame";

export default function GridGamePage() {
  const { t } = useTranslation();
  const gridIsActive = useAppSelector((state) => state.grid.isActive);
  return (
    <>
      <PageMeta
        title={t("nav.grid")}
        description={t("main.home.games.grid.description")}
      />
      <div className="flex flex-col h-full overflow-hidden">
        <div>
          <Breadcrumbs items={[
            { label: t("common.home"), path: '/dashboard' },
            { label: t("nav.grid") }
          ]} />

          <div className="py-5 flex justify-between gap-6">
            <PageHeader
              chipText={t("gamesHub.liveStage")}
              titlePrefix={t("nav.grid")}
              gradientText=""
              description={t("main.home.games.grid.description")}
            />

          </div>
        </div>
        {gridIsActive ?
          <GridGame isActive={gridIsActive} />
          :
          <GridGameMaker />
        }



      </div>

    </>
  );
}
