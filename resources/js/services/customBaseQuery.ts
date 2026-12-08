import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { clearAuth } from "@/store/slices/authSlice";
import { disconnectEcho } from "@/lib/echo";

function resolveApiBaseUrl(): string {
  const configured = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
  if (typeof window === "undefined") return configured;
  if (!configured) return "";

  try {
    const configuredUrl = new URL(configured);
    const currentUrl = new URL(window.location.origin);
    const isLocalHost = (host: string) => host === "localhost" || host === "127.0.0.1";

    // Always use same-origin relative URLs in local dev to avoid localhost vs 127.0.0.1
    // cookie/CSRF domain mismatches (e.g. php artisan serve on 127.0.0.1:8000).
    if (isLocalHost(configuredUrl.hostname) && isLocalHost(currentUrl.hostname)) {
      return "";
    }
  } catch {
    return "";
  }

  return configured;
}

const API_BASE_URL = resolveApiBaseUrl();

export function getXsrfToken(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(^|;\s*)XSRF-TOKEN=([^;]*)/);
  return match ? decodeURIComponent(match[2]) : null;
}

export async function ensureCsrfCookie(force = false): Promise<void> {
  if (!force && getXsrfToken()) {
    return;
  }
  await fetch(`${API_BASE_URL}/sanctum/csrf-cookie`, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "X-Requested-With": "XMLHttpRequest",
    },
  });
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  credentials: "include",
  prepareHeaders: (headers) => {
    headers.set("Accept", "application/json");
    headers.set("X-Requested-With", "XMLHttpRequest");

    const xsrf = getXsrfToken();
    if (xsrf) {
      headers.set("X-XSRF-TOKEN", xsrf);
    }

    return headers;
  },
});

const AUTH_BOOTSTRAP_PATHS = [
  "/api/auth/me",
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/guest",
];

function extractUrl(args: string | FetchArgs): string {
  return typeof args === "string" ? args : args.url;
}

function isMutatingRequest(args: string | FetchArgs): boolean {
  if (typeof args === "string") return false;
  const method = (args.method || "GET").toUpperCase();
  return method !== "GET" && method !== "HEAD" && method !== "OPTIONS";
}

const FRESH_CSRF_PATHS = [
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/guest",
];

/**
 * Custom RTK Query base query for Sanctum stateful cookie auth:
 *  1. Sends HttpOnly session cookies (credentials: 'include') and X-XSRF-TOKEN.
 *  2. Always refreshes /sanctum/csrf-cookie before login/register/guest mutations,
 *     ensures a CSRF cookie exists before other mutating requests, and retries once on HTTP 419.
 *  3. On HTTP 401 (excluding auth bootstrap/login endpoints), clears Redux auth state
 *     and disconnects Reverb/Echo cleanly.
 */
export const customBaseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const url = extractUrl(args);

  if (isMutatingRequest(args)) {
    const needsFreshCsrf = FRESH_CSRF_PATHS.some((path) => url.includes(path));
    if (needsFreshCsrf || !getXsrfToken()) {
      await ensureCsrfCookie(needsFreshCsrf);
    }
  }

  let result = await rawBaseQuery(args, api, extraOptions);

  // Retry once on CSRF token mismatch (HTTP 419)
  if (result.error && result.error.status === 419) {
    await ensureCsrfCookie(true);
    result = await rawBaseQuery(args, api, extraOptions);
  }

  if (result.error && result.error.status === 401) {
    const isAuthEndpoint = AUTH_BOOTSTRAP_PATHS.some((path) => url.includes(path));

    if (!isAuthEndpoint) {
      disconnectEcho();
      api.dispatch(clearAuth());
    }
  }

  return result;
};
