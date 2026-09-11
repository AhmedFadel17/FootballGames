import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { userManager } from "@/api/authConfig";
import { setUser, clearAuth } from "@/store/slices/authSlice";
import type { User } from "oidc-client-ts";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL,
  prepareHeaders: (headers, { getState }) => {
    headers.set("Accept", "application/json");

    const stateToken = (getState() as any).auth?.token;
    const token = stateToken || localStorage.getItem("guest_access_token");
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

let refreshPromise: Promise<User | null> | null = null;

/**
 * Custom RTK Query base query that:
 *  1. Attaches the Bearer access token to every outgoing request.
 *  2. Catches 401 Unauthorized responses.
 *  3. Uses a shared promise lock to perform a silent refresh via userManager.signinSilent().
 *  4. Syncs the renewed access token into the Redux auth state.
 *  5. Automatically retries the failed request with the new token.
 *  6. If renewal fails, dispatches clearAuth().
 */
export const customBaseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    const user = await userManager.getUser();

    // Only attempt silent renewal if there is an OIDC user with a refresh token
    if (user?.refresh_token) {
      if (!refreshPromise) {
        refreshPromise = userManager
          .signinSilent()
          .catch((err) => {
            console.warn("Silent token renewal failed:", err);
            return null;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const renewedUser = await refreshPromise;

      if (renewedUser?.access_token) {
        // Sync renewed user to Redux store
        api.dispatch(setUser(renewedUser));

        // Retry the original request with the fresh token
        result = await rawBaseQuery(args, api, extraOptions);
      } else {
        // Renewal failed - clean up auth state
        api.dispatch(clearAuth());
      }
    } else if (user) {
      api.dispatch(clearAuth());
    }
  }

  return result;
};
