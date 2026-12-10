import React, { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Search, Loader2, Send, X, ArrowUpRight } from "lucide-react";
import { useGetPlayersLookupQuery } from "@/store/apis";
import { LookupOption } from "@/types";

interface CareerGuessInputProps {
  onGuess: (playerId: number) => void;
  isLoading: boolean;
  errorMessage?: string | null;
}

const PLAYER_PLACEHOLDER = "https://via.placeholder.com/60/171f33/00F2FF?text=Player";

export default function CareerGuessInput({
  onGuess,
  isLoading,
  errorMessage,
}: CareerGuessInputProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [selectedPlayer, setSelectedPlayer] = useState<LookupOption | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Search API hook
  const { data: searchResults, isFetching } = useGetPlayersLookupQuery(
    { query, limit: 10 },
    { skip: query.trim().length < 2 }
  );

  const players: LookupOption[] = searchResults?.data || [];

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Direct Submit on Click
  const handleSelectAndSubmit = (player: LookupOption) => {
    if (isLoading) return;
    setSelectedPlayer(player);
    setQuery(player.label);
    setIsOpen(false);
    onGuess(Number(player.value));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    if (selectedPlayer) {
      onGuess(Number(selectedPlayer.value));
    } else if (players.length > 0) {
      // If user typed and pressed Enter, pick first match and submit
      const topMatch = players[0];
      setSelectedPlayer(topMatch);
      setQuery(topMatch.label);
      setIsOpen(false);
      onGuess(Number(topMatch.value));
    }
  };

  return (
    <div
      ref={containerRef}
      className="bg-surface-container/90 backdrop-blur-xl p-3.5 sm:p-4 rounded-2xl border border-outline/30 space-y-3 relative z-40 shadow-lg"
    >
      <div className="flex items-center justify-between">
        <label className="text-xs uppercase tracking-wider text-on-surface-variant font-extrabold block">
          {t("games.career.guessLabel")}
        </label>
        <span className="text-[11px] text-on-surface-variant/70 font-medium">
          {t("games.career.guessHint")}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2">
        <div className="flex gap-2">
          {/* Search Input Container with Dropdown opening towards the TOP */}
          <div className="relative flex-1">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant/60 z-10" />

            <input
              ref={inputRef}
              type="text"
              placeholder={t("games.career.searchPlaceholder")}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedPlayer(null);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              className="w-full bg-surface border border-outline/40 rounded-xl ps-9 pe-9 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary transition-all"
            />

            {/* Clear button */}
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedPlayer(null);
                  setIsOpen(false);
                }}
                className="absolute end-3 top-1/2 -translate-y-1/2 p-0.5 text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer z-10"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {/* Dropdown Suggestions: Opens to the TOP so it's never hidden on mobile */}
            {isOpen && query.trim().length >= 2 && (
              <div className="absolute bottom-[calc(100%+8px)] start-0 w-full bg-surface-container-high/95 backdrop-blur-2xl border border-outline/50 rounded-2xl shadow-2xl max-h-64 sm:max-h-72 overflow-y-auto z-50 divide-y divide-outline/10">
                {isFetching ? (
                  <div className="p-4 text-center text-xs text-on-surface-variant flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    <span>{t("games.career.searchingPlayers")}</span>
                  </div>
                ) : players.length > 0 ? (
                  <>
                    <div className="px-3 py-2 bg-surface-container text-[10px] uppercase font-bold text-on-surface-variant/80 tracking-wider">
                      {t("games.career.tapToSubmit")}
                    </div>
                    {players.map((player) => (
                      <button
                        key={player.value}
                        type="button"
                        onClick={() => handleSelectAndSubmit(player)}
                        className="w-full flex items-center justify-between gap-3 p-2.5 sm:p-3 text-start hover:bg-surface-variant/90 transition-colors cursor-pointer group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-full bg-surface-container-highest p-0.5 border border-outline/30 overflow-hidden shrink-0 flex items-center justify-center">
                            <img
                              src={player.img_src || PLAYER_PLACEHOLDER}
                              alt={player.label}
                              className="w-full h-full object-cover rounded-full"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = PLAYER_PLACEHOLDER;
                              }}
                            />
                          </div>
                          <span className="text-sm font-semibold text-on-surface group-hover:text-primary transition-colors truncate">
                            {player.label}
                          </span>
                        </div>

                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-primary opacity-80 group-hover:opacity-100 shrink-0">
                          <span>{t("games.career.guessBtn")}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </span>
                      </button>
                    ))}
                  </>
                ) : (
                  <div className="p-4 text-center text-xs text-on-surface-variant">
                    {t("games.career.noPlayersFound", { query })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Error Feedback */}
        {errorMessage && (
          <p className="text-xs font-semibold text-error mt-1 px-1 flex items-center gap-1">
            <span>⚠️</span>
            <span>{errorMessage}</span>
          </p>
        )}
      </form>
    </div>
  );
}