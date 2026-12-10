import React, { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useGetGamesQuery } from "@/store/apis";
import { Game } from "@/types";
import { GameCard } from "@/components/ui/Cards/GameCard";
import { Gamepad2, Sparkles, Filter } from "lucide-react";

interface GamesListProps {
  onHostRoom?: (game: Game) => void;
}

export const GamesList: React.FC<GamesListProps> = ({ onHostRoom }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<"all" | "multiplayer" | "solo">("all");

  const defaultArenaGames: Game[] = useMemo(
    () => [
      {
        id: 1,
        name: t("gamesHub.defaultGames.bingo.name"),
        slug: "bingo-football",
        description: t("gamesHub.defaultGames.bingo.description"),
        is_active: true,
        stamina_cost: 1,
        base_xp: 200,
        base_coins: 50,
        base_points: 20,
        min_players: 1,
        max_players: 8,
        img_src: "",
        time_limit_seconds: 5400,
      },
      {
        id: 2,
        name: t("gamesHub.defaultGames.topList.name"),
        slug: "top-list",
        description: t("gamesHub.defaultGames.topList.description"),
        is_active: true,
        stamina_cost: 1,
        base_xp: 300,
        base_coins: 75,
        base_points: 30,
        min_players: 1,
        max_players: 4,
        img_src: "",
        time_limit_seconds: 180,
      },
      {
        id: 3,
        name: t("gamesHub.defaultGames.guessPlayer.name"),
        slug: "guess-the-player",
        description: t("gamesHub.defaultGames.guessPlayer.description"),
        is_active: true,
        stamina_cost: 1,
        base_xp: 180,
        base_coins: 40,
        base_points: 15,
        min_players: 1,
        max_players: 2,
        img_src: "",
        time_limit_seconds: 120,
      },
      {
        id: 4,
        name: t("gamesHub.defaultGames.career.name"),
        slug: "player-career",
        description: t("gamesHub.defaultGames.career.description"),
        is_active: true,
        stamina_cost: 1,
        base_xp: 250,
        base_coins: 60,
        base_points: 25,
        min_players: 1,
        max_players: 1,
        img_src: "",
        time_limit_seconds: 300,
      },
      {
        id: 5,
        name: t("gamesHub.defaultGames.grid.name"),
        slug: "football-grid",
        description: t("gamesHub.defaultGames.grid.description"),
        is_active: true,
        stamina_cost: 1,
        base_xp: 350,
        base_coins: 100,
        base_points: 40,
        min_players: 1,
        max_players: 1,
        img_src: "",
        time_limit_seconds: 360,
      },
    ],
    [t]
  );

  const { data: response, isLoading } = useGetGamesQuery({
    page: 1,
    per_page: 50,
  });

  const getRouteForSlug = (slug: string) => {
    const s = slug.toLowerCase();
    if (s.includes("bingo")) return "/games/bingo-football";
    if (s.includes("top")) return "/games/top-list";
    if (s.includes("guess")) return "/games/guess-the-player";
    if (s.includes("career")) return "/games/player-career";
    if (s.includes("grid")) return "/games/football-grid";
    return `/games/${slug}`;
  };

  // Combine backend games or fallback to canonical 5 arena games
  const allGames = useMemo(() => {
    const apiItems = response?.data?.items || [];
    if (apiItems.length === 0) {
      return defaultArenaGames;
    }

    // Ensure our 5 core game modes are covered
    const merged = [...defaultArenaGames];
    apiItems.forEach((apiGame) => {
      const existingIdx = merged.findIndex(
        (g) => g.slug.toLowerCase() === apiGame.slug?.toLowerCase()
      );
      if (existingIdx >= 0) {
        merged[existingIdx] = { ...merged[existingIdx], ...apiGame };
      } else {
        merged.push(apiGame);
      }
    });

    return merged;
  }, [response, defaultArenaGames]);

  const filteredGames = useMemo(() => {
    if (filter === "all") return allGames;
    if (filter === "multiplayer") {
      return allGames.filter((g) => g.max_players > 1);
    }
    if (filter === "solo") {
      return allGames.filter((g) => g.max_players === 1 || g.slug.includes("career") || g.slug.includes("grid"));
    }
    return allGames;
  }, [allGames, filter]);

  const handlePlay = (game: Game) => {
    navigate(getRouteForSlug(game.slug));
  };

  return (
    <div className="space-y-4">
      {/* Section Header & Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 dark:border-white/10 pb-3">
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <Gamepad2 className="w-6 h-6 text-emerald-500" />
          <h2 className="font-black italic uppercase text-xl sm:text-2xl text-slate-900 dark:text-white tracking-wide">
            {t("gamesHub.arenaGameModes", "ARENA GAME MODES")}
          </h2>
          <span className="text-[11px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
            {t("gamesHub.activeCount", "5 ACTIVE")}
          </span>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-1.5 rtl:space-x-reverse text-xs">
          <button
            onClick={() => setFilter("all")}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
              filter === "all"
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            {t("gamesHub.allGames", "All Games")}
          </button>
          <button
            onClick={() => setFilter("multiplayer")}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
              filter === "multiplayer"
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            {t("gamesHub.multiplayer", "Multiplayer")}
          </button>
          <button
            onClick={() => setFilter("solo")}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
              filter === "solo"
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            {t("gamesHub.soloDaily", "Solo Daily")}
          </button>
        </div>
      </div>

      {/* Grid of Game Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredGames.map((game) => (
          <GameCard
            key={game.id || game.slug}
            game={game}
            onPlay={handlePlay}
            onHostRoom={onHostRoom}
          />
        ))}
      </div>
    </div>
  );
};

export default GamesList;
