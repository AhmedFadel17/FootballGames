import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Loader from "./Loader";
import UserProfilePic from "./UserProfilePic";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { resetRoom } from "@/store/slices/roomSlice";
import { useNavigate, useOutletContext } from "react-router-dom";
// import { useLazyGetDataQuery } from "@/services/api";
import { useAppAuth } from "@/hooks/useAppAuth";

export default function RoomInitializer() {
    const { t } = useTranslation();
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { isStarting } = useOutletContext<{ isStarting: boolean }>();

    const { game, currentInstance, onlineUsers } = useAppSelector(state => state.room);
    const { user } = useAppAuth();
    const userId = user?.id;
    const [triggerFetchGame] = useLazyGetDataQuery();

    const [countdown, setCountdown] = useState<number | null>(null);
    const maxPlayers = currentInstance?.max_players || 0;
    const emptySlotsCount = Math.max(0, maxPlayers - onlineUsers.length);
    const emptySlots = Array.from({ length: emptySlotsCount });
    const sortedOnlineUsers = [...onlineUsers].sort((a, b) => {
        if (a.id === userId) return -1;
        if (b.id === userId) return 1;
        return 0;
    });


    useEffect(() => {
        console.log("Current Status check:", currentInstance?.status);

        if (currentInstance?.status === 'active' && countdown === null) {
            console.log("Status is active! Starting countdown...");
            setCountdown(3);
        }
    }, [currentInstance?.status, countdown]);

    useEffect(() => {
        if (countdown === null) return;
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        } else {
            navigate(game?.route || "/");
        }
    }, [countdown, navigate, game?.route]);


    const handleOnCancel = async function () {
        let gameRoute = game?.route;
        try {
            const result = await triggerFetchGame({
                url: `/api/v1/u/rooms/${currentInstance.id}/leave`,
            }).unwrap();
            dispatch(resetRoom());
            navigate(gameRoute || "/");
        } catch (error) {
            console.error("Sync error:", error);
        }
    }

    if (!currentInstance) return <div className="text-center p-10 font-bold">{t("games.multi.lobbyNotActive")}</div>;

    return (
        <div className="items-center justify-center text-primary w-full min-h-[20rem] rounded text-center border-2 border-primary overflow-hidden bg-white shadow-xl">

            <div className="text-2xl font-bold mb-5 py-4 bg-primary text-secondary">
                <p>{t("games.multi.lobbyTitle")}</p>
                <p className="text-sm opacity-80">
                    {t("games.roomCode")}: <span dir="ltr" className="font-mono">{currentInstance.room_code}</span>
                </p>
            </div>

            <div className="p-4 text-center flex items-center justify-center gap-6 flex-wrap">
                <AnimatePresence>
                    {sortedOnlineUsers.map((u: any) => (
                        <motion.div key={u.id} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}>
                            <UserProfilePic user={u} isMe={u.id === user?.id} />
                        </motion.div>
                    ))}
                    {emptySlots.map((_, index) => (
                        <motion.div
                            key={`empty-${index}`}
                            layout
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="relative"
                        >
                            <UserProfilePic user={null} />
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            <div className="h-40 flex flex-col items-center justify-center">
                {countdown !== null ? (
                    <motion.div
                        key={countdown}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="flex flex-col items-center"
                    >
                        <span className="text-7xl font-black text-primary italic">
                            {countdown === 0 ? t("games.multi.go") : countdown}
                        </span>
                        <p className="text-primary font-bold animate-pulse">{t("games.multi.getReady")}</p>
                    </motion.div>
                ) : isStarting ? (
                    <div className="flex flex-col items-center">
                        <Loader height={80} width={80} />
                        <p className="text-sm animate-pulse">{t("games.multi.synchronizing")}</p>
                        <p dir="ltr" className="bolder text-4xl py-4 text-black">
                            <span className="text-gray-400 pe-2">{onlineUsers.length}</span>
                            /{currentInstance.max_players}
                        </p>
                    </div>
                ) : (
                    <div className="relative">
                        <Loader height={120} width={120} />
                        <p dir="ltr" className="bolder text-4xl py-2 text-black">
                            <span className="text-gray-400 pe-2">{onlineUsers.length}</span>
                            /{currentInstance.max_players}
                        </p>

                        {onlineUsers.length >= currentInstance.max_players && (
                            <p className="text-sm text-gray-500 animate-bounce mt-2">
                                {t("games.multi.waitingServer")}
                            </p>

                        )}
                    </div>
                )}
            </div>

            <div className="py-6 bg-gray-50 mt-4">
                <button onClick={handleOnCancel} disabled={countdown !== null} className={`rounded font-bold px-8 py-2 transition-colors ${countdown !== null ? "bg-gray-300 cursor-not-allowed" : "bg-red-500 text-white hover:bg-red-600"}`}>
                    {countdown !== null ? t("games.multi.starting") : t("games.multi.leaveRoom")}
                </button>
            </div>
        </div>
    );
}