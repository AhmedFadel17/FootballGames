import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { clearAuth, setUser, type AuthUser } from '@/store/slices/authSlice';
import {
    useGuestLoginMutation,
    useLazyFetchMeQuery,
    useLoginMutation,
    useLogoutAllMutation,
    useLogoutMutation,
    useRegisterMutation,
    useUpgradeGuestMutation,
    type LoginPayload,
    type RegisterPayload,
} from '@/store/apis/infra/auth.api';
import { mainApi } from '@/store/apis/mainApi';
import { disconnectEcho } from '@/lib/echo';

export function useAppAuth() {
    const dispatch = useAppDispatch();
    const { user, status, isAuthenticated } = useAppSelector((state) => state.auth);

    const [loginMutation] = useLoginMutation();
    const [registerMutation] = useRegisterMutation();
    const [guestLoginMutation] = useGuestLoginMutation();
    const [upgradeGuestMutation] = useUpgradeGuestMutation();
    const [logoutMutation] = useLogoutMutation();
    const [logoutAllMutation] = useLogoutAllMutation();
    const [triggerFetchMe] = useLazyFetchMeQuery();

    const isLoading = status === 'idle' || status === 'loading';
    const isAdmin = isAuthenticated && user?.role === 'admin';
    const isGuest = isAuthenticated && user?.role === 'guest';

    const login = useCallback(
        async (payload: LoginPayload): Promise<AuthUser> => {
            const response = await loginMutation(payload).unwrap();
            dispatch(setUser(response.user));
            return response.user;
        },
        [dispatch, loginMutation]
    );

    const register = useCallback(
        async (payload: RegisterPayload): Promise<AuthUser> => {
            const response = await registerMutation(payload).unwrap();
            dispatch(setUser(response.user));
            return response.user;
        },
        [dispatch, registerMutation]
    );

    const loginAsGuest = useCallback(async (): Promise<AuthUser> => {
        const response = await guestLoginMutation().unwrap();
        dispatch(setUser(response.user));
        return response.user;
    }, [dispatch, guestLoginMutation]);

    const upgradeGuest = useCallback(
        async (payload: RegisterPayload): Promise<AuthUser> => {
            const response = await upgradeGuestMutation(payload).unwrap();
            dispatch(setUser(response.user));
            return response.user;
        },
        [dispatch, upgradeGuestMutation]
    );

    const logout = useCallback(async (): Promise<void> => {
        try {
            await logoutMutation().unwrap();
        } finally {
            disconnectEcho();
            dispatch(clearAuth());
            dispatch(mainApi.util.resetApiState());
        }
    }, [dispatch, logoutMutation]);

    const logoutAll = useCallback(async (): Promise<void> => {
        try {
            await logoutAllMutation().unwrap();
        } finally {
            disconnectEcho();
            dispatch(clearAuth());
            dispatch(mainApi.util.resetApiState());
        }
    }, [dispatch, logoutAllMutation]);

    const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
        try {
            const response = await triggerFetchMe().unwrap();
            const fetchedUser = response?.data ?? null;
            dispatch(setUser(fetchedUser));
            return fetchedUser;
        } catch {
            dispatch(clearAuth());
            return null;
        }
    }, [dispatch, triggerFetchMe]);

    return {
        user,
        status,
        isLoading,
        isAuthenticated,
        isAdmin,
        isGuest,
        login,
        register,
        loginAsGuest,
        upgradeGuest,
        logout,
        logoutAll,
        refreshUser,
    };
}
