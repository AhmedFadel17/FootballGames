export const NavbarRoutes = [
    { path: "/", label: "nav.home" },
    {
        label: "nav.games",
        path: "#",
        isDropdown: true,
        children: [
            { path: "/dashboard", label: "nav.allGameModes" },
            { path: "/games/top-list", label: "nav.topList", badge: "nav.hotBadge" },
            { path: "/games/guess-the-player", label: "nav.guessPlayer" },
            { path: "/games/football-grid", label: "nav.grid" },
            { path: "/games/bingo-football", label: "nav.footballBingo" },
        ],
    },
    { path: "/daily-challenge", label: "nav.dailyQuiz", badge: "nav.newBadge" },
    { path: "/leaderboard", label: "nav.globalRanks" },
    { path: "/how-to-play", label: "nav.howToPlay" },
];
