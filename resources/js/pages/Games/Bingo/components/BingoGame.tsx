import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  useGetBingoConditionsQuery,
  useGetNextBingoMatchQuery,
  useCheckBingoConditionMutation,
  useSkipBingoMatchMutation,
  useGameInstanceResultsMutation,
  useLeaveGameInstanceMutation,
} from "@/store/apis";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  finishGame,
  recordGuess,
  resetBingo,
  setConditions,
  setCurrentMatch,
  setIsFinished,
} from "@/store/slices/games/bingoSlice";
import BingoGrid from "./BingoGrid";
import BingoSelector from "./BingoSelector";
import BingoResultModal from "@/components/ui/Modals/GameResultModal";
import { GameResultStatus } from "@/types";
import BingoResult from "./BingoResult";
import GamesNav from "@/components/games/GamesNav";

interface BingoGameProps {
  isActive: boolean;
}

export default function BingoGame({ isActive }: BingoGameProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const {
    bingoInstance,
    conditions,
    guesses,
    currentMatch,
    isFinished,
  } = useAppSelector((state) => state.bingo);

  const [showResultModal, setShowResultModal] = useState(false);

  const instanceId = bingoInstance?.id;
  const gameInstanceId = bingoInstance?.game_instance_id;
  const remainingAnswers = bingoInstance?.remaining_answers;

  const {
    data: fetchedConditions,
    isLoading: isConditionsLoading,
  } = useGetBingoConditionsQuery(instanceId!, {
    skip: !instanceId || conditions.length > 0,
  });

  const {
    data: nextMatchData,
    isLoading: isMatchLoading,
  } = useGetNextBingoMatchQuery(instanceId!, {
    skip: !instanceId || isFinished,
  });

  const [checkCondition] = useCheckBingoConditionMutation();
  const [skipMatch] = useSkipBingoMatchMutation();
  const [cancelGame] = useLeaveGameInstanceMutation();
  const [
    getResults,
    {
      data: results,
      isLoading: isResultsLoading,
      error: resultsError,
    },
  ] = useGameInstanceResultsMutation();

  /**
   * Fetch results when game finishes.
   */
  useEffect(() => {
    if (isFinished && (gameInstanceId || instanceId)) {
      getResults(gameInstanceId || instanceId!);
    }
  }, [
    isFinished,
    gameInstanceId,
    instanceId,
    getResults,
  ]);

  /**
   * Reset result modal when a new game starts.
   */
  useEffect(() => {
    if (!isFinished) {
      setShowResultModal(false);
    }
  }, [isFinished]);

  /**
   * Synchronize conditions into Redux.
   */
  useEffect(() => {
    if (fetchedConditions?.data && conditions.length === 0) {
      dispatch(setConditions(fetchedConditions.data));
    }
  }, [fetchedConditions, conditions.length, dispatch]);

  /**
   * Synchronize current match into Redux.
   */
  useEffect(() => {
    if (nextMatchData?.data) {
      dispatch(setCurrentMatch(nextMatchData.data));
    }
  }, [nextMatchData, dispatch]);

  /**
   * Handle clicking a grid cell.
   */
  const handleCellClick = async (pos: number): Promise<boolean> => {
    if (
      !instanceId ||
      isFinished ||
      remainingAnswers === undefined
    ) {
      return false;
    }

    if (remainingAnswers <= 0) {
      dispatch(finishGame());
      return false;
    }

    try {
      const response = await checkCondition({
        gameId: instanceId,
        pos,
      }).unwrap();

      const guessResult = response.data;

      dispatch(recordGuess(guessResult.guess));
      dispatch(setIsFinished(guessResult.is_complete));

      return guessResult.guess.is_correct;
    } catch (error) {
      console.error(
        "Failed to submit bingo condition check:",
        error
      );

      return false;
    }
  };
  const handleCancelClick = async () => {
    try {
      if (bingoInstance?.game_instance_id) {
        await cancelGame(bingoInstance.game_instance_id).unwrap();
      }
      dispatch(finishGame());
    } catch (error) {
      console.error(
        "Failed to cancel bingo game:",
        error
      );
    }
  };

  /**
   * Handle skipping the current match.
   */
  const handleSkipClick = async () => {
    if (!instanceId || remainingAnswers === undefined) {
      return;
    }

    if (remainingAnswers > 0) {
      try {
        const res = await skipMatch(instanceId).unwrap();

        if (res?.data) {
          dispatch(setCurrentMatch(res.data.match));
          dispatch(setIsFinished(res.data.is_complete));
        }
      } catch (error) {
        console.error(
          "Failed to skip match:",
          error
        );
      }
    } else {
      dispatch(finishGame());
    }
  };

  if (!isActive || !bingoInstance) {
    return (
      <div className="flex items-center justify-center text-center p-4 border-2 border-purple-200 min-h-[20rem] rounded">
        <p className="text-xl font-[900]">{t("games.bingo.title")}</p>
      </div>
    );
  }


  const isWinner =
    results?.data?.is_winner === true ||
    results?.data?.status === GameResultStatus.WON;

  return (
    <>
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-20 py-6">
        <div className="mb-8">
          {!isFinished && !isMatchLoading && currentMatch?.player && (
            <>
              <div className="flex justify-end mb-2">
                <button
                  type="button"
                  onClick={handleCancelClick}
                  className="btn btn-error btn-sm underline text-xs font-bold text-red-400 hover:text-red-300 transition-colors cursor-pointer bg-transparent border-none p-0"
                >
                  {t("games.maker.endGame")}
                </button>
              </div>
              <BingoSelector
                matcher={currentMatch}
                remainingAnswers={remainingAnswers ?? 0}
                onSkip={handleSkipClick}
              />
            </>
          )}


          {isFinished && <BingoResult
            isWinner={isWinner}
            isResultsLoading={isResultsLoading}
            setShowResultModal={setShowResultModal}
          />}


        </div>

        {isConditionsLoading && conditions.length === 0 ? (
          <div className="text-center p-8 text-on-surface-variant font-medium">
            {t("games.bingo.loadingGrid")}
          </div>
        ) : (
          <BingoGrid
            width={
              bingoInstance.bingo_game?.size ??
              bingoInstance.size ??
              3
            }
            height={
              bingoInstance.bingo_game?.size ??
              bingoInstance.size ??
              3
            }
            conditions={conditions}
            guesses={guesses}
            onCellClick={handleCellClick}
          />
        )}

        {isFinished && <GamesNav onPlayAgain={() => {
          setShowResultModal(false);
          dispatch(resetBingo());
        }}
          onExploreGames={() => {
            setShowResultModal(false);
            dispatch(resetBingo());
            navigate("/dashboard");
          }} />}

      </div >

      {/* Result modal only opens after clicking View Result */}
      < BingoResultModal
        isOpen={showResultModal}
        isLoading={isResultsLoading}
        error={resultsError}
        results={results?.data}
        onPlayAgain={() => {
          setShowResultModal(false);
          dispatch(resetBingo());
        }}
        onExploreGames={() => {
          setShowResultModal(false);
          dispatch(resetBingo());
          navigate("/dashboard");
        }}
      />
    </>
  );
}