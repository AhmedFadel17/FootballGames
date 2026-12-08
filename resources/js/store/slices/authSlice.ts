import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface AuthUser {
    id: number;
    first_name: string;
    last_name: string;
    username: string;
    email: string;
    role: 'admin' | 'user' | 'guest' | string;
    avatar?: string | null;
    favorite_team?: string | null;
    [key: string]: unknown;
}

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
    user: AuthUser | null;
    status: AuthStatus;
    isAuthenticated: boolean;
}

const initialState: AuthState = {
    user: null,
    status: 'idle',
    isAuthenticated: false,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setAuthLoading: (state) => {
            state.status = 'loading';
        },
        setUser: (state, action: PayloadAction<AuthUser | null>) => {
            state.user = action.payload;
            state.isAuthenticated = !!action.payload;
            state.status = action.payload ? 'authenticated' : 'unauthenticated';
        },
        clearAuth: (state) => {
            state.user = null;
            state.isAuthenticated = false;
            state.status = 'unauthenticated';
        },
    },
});

export const { setAuthLoading, setUser, clearAuth } = authSlice.actions;
export default authSlice.reducer;
