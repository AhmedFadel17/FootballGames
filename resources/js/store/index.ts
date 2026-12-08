import { configureStore } from "@reduxjs/toolkit";
import bingoReducer from "./slices/games/bingoSlice";
import careerGameReducer from "./slices/games/careerGameSlice";
import gridGameReducer from "./slices/games/gridGameSlice";
import topListGameReducer from "./slices/topListGameSlice";
import adminTopListReducer from "./slices/admin/adminTopListSlice";
import guessThePlayerReducer from "./slices/games/geussThePlayerSlice";
import roomReducer from "./slices/roomSlice";
import { api } from "@/services/api";
import { combineReducers } from "redux";
import { rtkQueryErrorLogger } from "@/middleware/rtkQueryErrorLogger";
import { mainApi } from "./apis";
import authReducer from "./slices/authSlice";

/**
 * Redux store.
 *
 * Auth state (`auth` slice) is hydrated from GET /api/auth/me via Sanctum
 * HttpOnly session cookies — zero tokens are stored in Redux or localStorage.
 */
const rootReducer = combineReducers({
    auth: authReducer,
    room: roomReducer,
    bingo: bingoReducer,
    guessThePlayer: guessThePlayerReducer,
    toplist: topListGameReducer,
    career: careerGameReducer,
    grid: gridGameReducer,
    [mainApi.reducerPath]: mainApi.reducer,
});

export const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(mainApi.middleware, rtkQueryErrorLogger),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

