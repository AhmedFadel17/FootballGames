import { createApi } from '@reduxjs/toolkit/query/react';
import { customBaseQuery } from '@/services/customBaseQuery';

export const API_URL = '/api/v1';
export const mainApi = createApi({
  reducerPath: 'mainApi',
  baseQuery: customBaseQuery,
  tagTypes: [
    // Infra
    'User',
    'Admin',
    // Core
    'Season',
    'Country',
    'Continent',
    'Competition',
    'Team',
    'Player',
    'Manager',
    'CompetitionSeason',
    // GameEngine
    'Game',
    'GameInstance',
    'GamePrize',
    'GameEntry',
    'GameResult',
    // Packs
    'Pack',
    'PackDropRule',
    'PackOpening',
    'Cosmetic',
    'Powerup',
    'PlayerCard',
    'Event',
    'UserInventory',
    // Games List
    'GuessThePlayer',
    'BingoGame',
    'CareerGame',
    'TopListGame',
    'GridGame',
    // System
    'AppVersion'

  ],
  endpoints: () => ({}),
});
