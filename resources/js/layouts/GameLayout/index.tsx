import { useEffect, useState, useCallback, useRef } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { connectEcho } from "@/lib/echo";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { setOnlineUsers, userJoined, userLeft, startGame } from "@/store/slices/roomSlice";
import { useWebRTC } from "@/hooks/useWebRTC";
import { useAppAuth } from "@/hooks/useAppAuth";
export default function GameLayout() {
    const { isAuthenticated, user } = useAppAuth();
    const userId = user?.id ? String(user.id) : undefined;
    const { currentInstance, game } = useAppSelector((state) => state.room);
    const dispatch = useAppDispatch();

    const [channel, setChannel] = useState<any>(null);
    const [isStarting, setIsStarting] = useState(false);
    const { startAudio, toggleMic } = useWebRTC(channel, userId);
    const [triggerFetchGame] = useLazyGetDataQuery();

    useEffect(() => {
        if (channel && userId) {
            startAudio();
        }
    }, [channel, userId, startAudio]);
    const initiateGameStart = useCallback(async () => {
        if (!currentInstance || isStarting) return;

        setIsStarting(true);
        try {
            const result = await triggerFetchGame({
                url: `/api/v1/u/games-list/guess-the-player/instance/${currentInstance.id}`,
            }).unwrap();

            dispatch(startGame(result.instance));
            if (game?.sliceName) {
                dispatch({ type: `${game.sliceName}/startGame`, payload: result });
            }

        } catch (error) {
            console.error("Sync error:", error);
            setIsStarting(false);
        }
    }, [currentInstance, game, dispatch, triggerFetchGame, isStarting]);

    const setGameFinished = async () => {
        if (!currentInstance || isStarting) return;
        setIsStarting(true);
        try {
            const result = await triggerFetchGame({
                url: `/api/v1/u/rooms/${currentInstance.id}/result`,
            }).unwrap();

            if (game?.sliceName) {
                dispatch({ type: `${game.sliceName}/finishGame`, payload: result });
            }

        } catch (error) {
            console.error("Sync error:", error);
            setIsStarting(false);
        }
    }
    useEffect(() => {
        if (currentInstance?.status === 'active' && !isStarting) {
            console.log("Game already active, triggering sync...");
            initiateGameStart();
        }
    }, [currentInstance?.status, initiateGameStart, isStarting]);
    useEffect(() => {
        if (!isAuthenticated || !currentInstance?.id) return;

        const echo = connectEcho();
        const channelName = `room.${currentInstance.id}`;

        const presenceChannel = echo.join(channelName)
            .here((users: any[]) => dispatch(setOnlineUsers(users)))
            .joining((u: any) => dispatch(userJoined(u)))
            .leaving((u: any) => dispatch(userLeft(u.id)));

        presenceChannel.listen('.game.started', () => {
            initiateGameStart();
        });

        presenceChannel.listen('.game.finished', () => {
            setGameFinished();
        });

        presenceChannel.listen('.game.action', (data: any) => {
            const { action, payload } = data;
            dispatch((dispatch, getState) => {
                const state = getState();
                const sliceName = state.room.game?.sliceName;
                if (action === 'assignment.solved' && sliceName) {
                    dispatch({
                        type: `${sliceName}/solveAssignment`,
                        payload: payload.assignment
                    });
                }
            });
        });

        setChannel(presenceChannel);

        return () => {
            console.log("Cleanup: Leaving channel", channelName);
            echo.leave(channelName);
        };
    }, [currentInstance?.id, isAuthenticated]);



    return (
        <div className="game-container">
            <Outlet context={{ channel, isStarting, toggleMic }} />
        </div>
    );
}