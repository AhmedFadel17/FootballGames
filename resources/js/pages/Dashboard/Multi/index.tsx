import PageMeta from "@/components/common/PageMeta";
import { useTranslation } from "react-i18next";
import { useAppSelector } from "@/store/hooks";
import RoomInitializer from "./components/RoomInitializer";

export default function Multi() {
    const { t } = useTranslation();
    const { currentInstance, isLoading } = useAppSelector((state) => state.room);
    return (
        <>
            <PageMeta
                title={t("gamesHub.multiplayerLobby")}
                description={t("gamesHub.multiplayerLobby")}
            />
            <div className="grid grid-cols-12 gap-4 md:gap-6">
                <div className="col-span-12">
                    {!isLoading && <RoomInitializer />}
                </div>
            </div>
        </>
    );
}
