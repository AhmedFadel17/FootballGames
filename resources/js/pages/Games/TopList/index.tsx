import PageMeta from "@/components/common/PageMeta";
import { useTranslation } from "react-i18next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAppSelector } from "@/store/hooks";
import TopListMaker from "./components/TopListMaker";
import TopListGame from "./components/TopListGame";

export default function TopListPage() {
  const { t } = useTranslation();
  const isActive = useAppSelector((state) => state.toplist.isActive);

  return (
    <>
      <PageMeta
        title={t("nav.topList")}
        description={t("main.home.games.toplist.description")}
      />
      <div className="flex flex-col h-full overflow-hidden">
        <div>
          <Breadcrumbs
            items={[
              { label: t("common.home"), path: "/dashboard" },
              { label: t("nav.topList") },
            ]}
          />

          <div className="py-5 flex justify-between gap-6">
            <PageHeader
              chipText={t("gamesHub.liveStage")}
              titlePrefix={t("nav.topList")}
              gradientText=""
              description={t("main.home.games.toplist.description")}
            />
          </div>
        </div>

        {isActive ? (
          <TopListGame isActive={isActive} />
        ) : (
          <TopListMaker />
        )}
      </div>
    </>
  );
}
