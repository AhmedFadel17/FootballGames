
import PageMeta from "@/components/common/PageMeta";
import { useTranslation } from "react-i18next";
import CareerGameMaker from "./components/CareerGameMaker";
import { useAppSelector } from "@/store/hooks";
import CareerGame from "./components/CareerGame";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { PageHeader } from "@/components/ui/PageHeader";

export default function PlayerCareerGame() {
  const { t } = useTranslation();
  const careerIsActive = useAppSelector((state) => state.career.isActive);
  return (
    <>
      <PageMeta
        title={t("nav.careerPath")}
        description={t("gamesHub.solveJourney")}
      />
      <div className="flex flex-col h-full overflow-hidden">
        <div>
          <Breadcrumbs items={[
            { label: t("common.home"), path: '/dashboard' },
            { label: t("nav.careerPath") }
          ]} />

          <div className="py-5 flex justify-between gap-6">
            <PageHeader
              chipText={t("gamesHub.liveStage")}
              titlePrefix={t("nav.careerPath")}
              gradientText=""
              description={t("gamesHub.solveJourney")}
            />

          </div>
        </div>
        {careerIsActive ?
          <CareerGame isActive={careerIsActive} />
          :
          <CareerGameMaker />
        }



      </div>

    </>
  );
}
