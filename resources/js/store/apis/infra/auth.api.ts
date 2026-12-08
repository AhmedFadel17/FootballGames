import { mainApi } from '../mainApi';
import type { AuthUser } from '@/store/slices/authSlice';

export interface LoginPayload {
    email?: string;
    username?: string;
    login?: string;
    password: string;
    remember?: boolean;
}

export interface RegisterPayload {
    first_name: string;
    last_name: string;
    username: string;
    email: string;
    password: string;
}

export interface AuthResponse {
    message: string;
    user: AuthUser;
}

export interface MeResponse {
    data: AuthUser;
    message?: string;
}

export const authApi = mainApi.injectEndpoints({
    endpoints: (builder) => ({
        fetchMe: builder.query<MeResponse, void>({
            query: () => '/api/auth/me',
            providesTags: ['User'],
        }),
        login: builder.mutation<AuthResponse, LoginPayload>({
            query: (body) => ({
                url: '/api/auth/login',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['User'],
        }),
        register: builder.mutation<AuthResponse, RegisterPayload>({
            query: (body) => ({
                url: '/api/auth/register',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['User'],
        }),
        guestLogin: builder.mutation<AuthResponse, void>({
            query: () => ({
                url: '/api/auth/guest',
                method: 'POST',
            }),
            invalidatesTags: ['User'],
        }),
        upgradeGuest: builder.mutation<AuthResponse, RegisterPayload>({
            query: (body) => ({
                url: '/api/auth/upgrade-guest',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['User'],
        }),
        logout: builder.mutation<{ message: string }, void>({
            query: () => ({
                url: '/api/auth/logout',
                method: 'POST',
            }),
        }),
        logoutAll: builder.mutation<{ message: string }, void>({
            query: () => ({
                url: '/api/auth/logout-all',
                method: 'POST',
            }),
        }),
    }),
});

export const {
    useLazyFetchMeQuery,
    useLoginMutation,
    useRegisterMutation,
    useGuestLoginMutation,
    useUpgradeGuestMutation,
    useLogoutMutation,
    useLogoutAllMutation,
} = authApi;
