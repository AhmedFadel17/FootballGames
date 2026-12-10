import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PageMeta from "@/components/common/PageMeta";
import { useGetMyProgressQuery } from "@/store/apis";
import { PlayerHud } from "./components/PlayerHud";
import { HeroMatchBanner } from "./components/HeroMatchBanner";
import { GamesList } from "./components/GamesList";
import { ArenaSidebar } from "./components/ArenaSidebar";
import { JoinRoomModal } from "./components/JoinRoomModal";
import { Game } from "@/types";
import { showToast } from "@/utils/toast";

export default function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: userProgressData } = useGetMyProgressQuery();
  const userProgress = userProgressData?.data;

  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [modalInitialPin, setModalInitialPin] = useState("");

  const handleJoinPin = (roomCode: string) => {
    // Navigate to room join or multiplayer lobby
    showToast.success(t("gamesHub.toasts.joiningRoom", { code: roomCode }));
    navigate(`/games/bingo-football?room=${roomCode}`);
  };

  const handleOpenRoomModal = () => {
    setModalInitialPin("");
    setIsRoomModalOpen(true);
  };

  const handleHostRoom = (game: Game) => {
    setModalInitialPin("");
    setIsRoomModalOpen(true);
  };

  const handleCreateRoom = (gameSlug: string) => {
    showToast.success(t("gamesHub.toasts.roomCreated"));
    navigate(`/games/${gameSlug}`);
  };

  const handleRechargeStamina = () => {
    showToast.success(t("gamesHub.toasts.staminaRecharged"));
  };

  return (
    <>
      <PageMeta
        title={t("gamesHub.metaTitle")}
        description={t("gamesHub.metaDescription")}
      />

      <div className="space-y-6 pb-12 max-w-[1440px] mx-auto animate-fadeIn">
        {/* TOP STATUS ROW: TACTICAL PLAYER HUD */}
        <PlayerHud
          userProgress={userProgress}
          onJoinRoom={handleJoinPin}
          onCreateRoom={handleOpenRoomModal}
        />

        {/* HERO FEATURED BANNER: UCL SEMI-FINAL SHOWDOWN */}
        <HeroMatchBanner
          onEnterMatch={() => navigate("/games/bingo-football")}
          onViewRules={() => navigate("/how-to-play")}
        />

        {/* MAIN DASHBOARD LAYOUT: 8 COLS GAMES + 4 COLS SIDEBAR */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT 8 COLUMNS: 5 CORE REFACTORED GAME MODES */}
          <main className="lg:col-span-8 w-full">
            <GamesList onHostRoom={handleHostRoom} />
          </main>

          {/* RIGHT 4 COLUMNS: COMPETITIVE SIDEBAR */}
          <aside className="lg:col-span-4 w-full">
            <ArenaSidebar
              onRechargeStamina={handleRechargeStamina}
              onViewLeaderboard={() => navigate("/leaderboard")}
            />
          </aside>
        </div>
      </div>

      {/* QUICK JOIN & CREATE ROOM MODAL */}
      <JoinRoomModal
        isOpen={isRoomModalOpen}
        onClose={() => setIsRoomModalOpen(false)}
        initialPin={modalInitialPin}
        onJoin={handleJoinPin}
        onCreate={handleCreateRoom}
      />
    </>
  );
}
