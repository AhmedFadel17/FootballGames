import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { GameResultStatus, Player } from "@/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

import {
  useGetCareerGameByIdQuery,
  useRevealNextCareerGameStepMutation,
  useGuessCareerGameStepMutation,
  useGameInstanceResultsMutation,
  useLeaveGameInstanceMutation,
} from "@/store/apis";

import {
  setCareerGame,
  revealNextStep,
  updateAttempts,
  finishCareerGame,
  resetCareerGame,
} from "@/store/slices/games/careerGameSlice";

import CareerHeader from "./CareerHeader";
import CareerStepsGrid from "./CareerStepsGrid";
import CareerGuessInput from "./CareerGuessInput";
import CareerResult from "./CareerResult";
import GameResultModal from "@/components/ui/Modals/GameResultModal";
import GamesNav from "@/components/games/GamesNav";

interface CareerGameProps {
  isActive: boolean;
}

export default function CareerGame({ isActive }: CareerGameProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  // Redux State
  const { game, attemptsLeft, isFinished } = useAppSelector(
    (state) => state.career
  );
  const gameId = game?.id;
  const steps = game?.steps;

  const [showResultModal, setShowResultModal] = useState(false);
  const [guessErrorMsg, setGuessErrorMsg] = useState<string | null>(null);

  // 1. Fetch initial Game Data & Career Steps
  const {
    data: fetchedGameData,
    isLoading: isGameLoading,
    refetch,
  } = useGetCareerGameByIdQuery(gameId!, { skip: !gameId });

  // 2. Mutations
  const [revealStep, { isLoading: isRevealing }] = useRevealNextCareerGameStepMutation();
  const [submitGuess, { isLoading: isGuessing }] = useGuessCareerGameStepMutation();
  const [cancelGame] = useLeaveGameInstanceMutation();
  const [getResults, { data: results, isLoading: isResultsLoading, error: resultsError }] =
    useGameInstanceResultsMutation();

  // Load game state into Redux on fetch
  useEffect(() => {
    if (fetchedGameData?.data) {
      dispatch(setCareerGame(fetchedGameData.data));
    }
  }, [fetchedGameData, dispatch]);

  // When game finishes, fetch results & refetch instance to ensure all steps + player are revealed
  useEffect(() => {
    if (isFinished && game?.game_instance_id) {
      getResults(game.game_instance_id);
      refetch();
    }
  }, [isFinished, game?.game_instance_id, getResults, refetch]);

  // Handle revealing the next team step
  const handleRevealStep = async () => {
    if (!gameId || isFinished || isRevealing) return;

    try {
      const response = await revealStep({ gameId }).unwrap();
      dispatch(revealNextStep(response.data));
    } catch (error) {
      console.error("Failed to reveal next step:", error);
    }
  };

  // Handle cancelling / ending game early
  const handleCancelClick = async () => {
    try {
      if (game?.game_instance_id) {
        await cancelGame(game.game_instance_id).unwrap();
      }
      dispatch(finishCareerGame());
    } catch (error) {
      console.error("Failed to cancel career game:", error);
      dispatch(finishCareerGame());
    }
  };

  // Handle guessing the player
  const handleGuessSubmit = async (guessedPlayerId: number) => {
    if (!gameId || isFinished || isGuessing) return;
    setGuessErrorMsg(null);

    try {
      const response = await submitGuess({ gameId, guessedPlayerId }).unwrap();
      const { correct, attempts_left } = response.data;

      if (correct) {
        dispatch(finishCareerGame());
      } else {
        dispatch(updateAttempts(attempts_left));
        if (attempts_left <= 0) {
          dispatch(finishCareerGame());
        } else {
          setGuessErrorMsg(t("games.career.wrongPlayer"));
        }
      }
    } catch (error) {
      console.error("Player guess submission failed:", error);
    }
  };

  // Determine if winner
  const isWinner =
    results?.data?.is_winner === true ||
    results?.data?.status === GameResultStatus.WON ||
    (isFinished && attemptsLeft > 0);

  // Fallback inactive state
  if (!isActive || !game) {
    return (
      <div className="flex items-center justify-center text-center p-4 border-2 border-emerald-200 min-h-[20rem] rounded">
        <p className="text-xl font-[900]">{t("games.career.title")}</p>
      </div>
    );
  }

  return (
    <>
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-20 py-4 sm:py-6">
        <div className="mb-6">
          {/* Ongoing Header: Bingo-style card with hearts/lives */}
          {!isFinished && (
            <CareerHeader
              attemptsLeft={attemptsLeft}
              maxAttempts={3}
              onCancelGame={handleCancelClick}
            />
          )}

          {/* Finished Header Result: Compact, creative banner like BingoResult */}
          {isFinished && (
            <CareerResult
              isWinner={isWinner}
              player={game?.player}
              isResultsLoading={isResultsLoading}
              setShowResultModal={setShowResultModal}
            />
          )}
        </div>

        {/* Steps Grid */}
        {isGameLoading ? (
          <div className="text-center p-8 text-on-surface-variant font-medium">
            {t("games.career.loadingSteps")}
          </div>
        ) : (
          <div className="space-y-6">
            <CareerStepsGrid
              steps={steps ?? []}
              revealedCount={game?.revealed_steps || 0}
              totalSteps={game?.total_steps || 0}
              onReveal={handleRevealStep}
              isRevealing={isRevealing}
              isFinished={isFinished}
            />

            {/* Guess Input Component */}
            {!isFinished ? (
              <div className="mt-6 sm:mt-8 relative z-40">
                <CareerGuessInput
                  onGuess={handleGuessSubmit}
                  isLoading={isGuessing}
                  errorMessage={guessErrorMsg}
                />
              </div>
            ) : (
              <GamesNav onPlayAgain={() => {
                setShowResultModal(false);
                dispatch(resetCareerGame());
              }}
                onExploreGames={() => {
                  setShowResultModal(false);
                  dispatch(resetCareerGame());
                  navigate("/dashboard");
                }} />
            )}
          </div>
        )}
      </div>

      {/* Generic Result Modal (opened from header button or end of match) */}
      <GameResultModal
        isOpen={showResultModal}
        isLoading={isResultsLoading}
        error={resultsError}
        results={results?.data}
        player={game?.player}
        gameTitle={t("games.career.modalTitle")}
        onPlayAgain={() => {
          setShowResultModal(false);
          dispatch(resetCareerGame());
        }}
        onExploreGames={() => {
          setShowResultModal(false);
          dispatch(resetCareerGame());
          navigate("/dashboard");
        }}
        onClose={() => setShowResultModal(false)}
      />
    </>
  );
}