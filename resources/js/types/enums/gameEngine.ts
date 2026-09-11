export enum GameDifficulty {
    BEGINNER = 1,
    AMATEUR = 2,
    PRO = 3,
    WORLD_CLASS = 4,
    LEGENDARY = 5,
}

export const GameDifficultyHelper = {
    label(difficulty: GameDifficulty): string {
        switch (difficulty) {
            case GameDifficulty.BEGINNER: return 'Beginner';
            case GameDifficulty.AMATEUR: return 'Amateur';
            case GameDifficulty.PRO: return 'Pro';
            case GameDifficulty.WORLD_CLASS: return 'World Class';
            case GameDifficulty.LEGENDARY: return 'Legendary';
        }
    },

    icon(difficulty: GameDifficulty): string {
        switch (difficulty) {
            case GameDifficulty.BEGINNER: return 'star_half';
            case GameDifficulty.AMATEUR: return 'star';
            case GameDifficulty.PRO: return 'military_tech';
            case GameDifficulty.WORLD_CLASS: return 'public';
            case GameDifficulty.LEGENDARY: return 'local_fire_department';
        }
    },

    multiplier(difficulty: GameDifficulty): number {
        switch (difficulty) {
            case GameDifficulty.BEGINNER: return 1.0;
            case GameDifficulty.AMATEUR: return 1.25;
            case GameDifficulty.PRO: return 1.5;
            case GameDifficulty.WORLD_CLASS: return 2.0;
            case GameDifficulty.LEGENDARY: return 2.5;
        }
    },
};
export enum GameStatus {
    PENDING = 'pending',
    ACTIVE = 'active',
    COMPLETED = 'completed',
    CANCELLED = 'cancelled',
}

export enum GameResultStatus {
    PLAYING = 'playing',
    WON = 'won',
    LOST = 'lost',
}
