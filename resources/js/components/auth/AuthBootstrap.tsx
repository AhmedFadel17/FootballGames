import { useEffect } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { clearAuth, setAuthLoading, setUser } from '@/store/slices/authSlice';
import { useLazyFetchMeQuery } from '@/store/apis/infra/auth.api';

/**
 * AuthBootstrap hydrates Redux auth state once on SPA startup by querying
 * GET /api/auth/me using the HttpOnly Sanctum session cookie.
 */
const AuthBootstrap = () => {
    const dispatch = useAppDispatch();
    const [triggerFetchMe] = useLazyFetchMeQuery();

    useEffect(() => {
        // Clean up any legacy token keys from previous OIDC/guest implementations
        if (typeof window !== 'undefined') {
            window.localStorage.removeItem('guest_access_token');
        }

        let cancelled = false;
        dispatch(setAuthLoading());

        triggerFetchMe()
            .unwrap()
            .then((response) => {
                if (!cancelled) {
                    dispatch(setUser(response?.data ?? null));
                }
            })
            .catch(() => {
                if (!cancelled) {
                    dispatch(clearAuth());
                }
            });

        return () => {
            cancelled = true;
        };
    }, [dispatch, triggerFetchMe]);

    return null;
};

export default AuthBootstrap;
