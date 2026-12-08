/**
 * Strongly typed client-side environment configuration.
 * Reads from Vite environment variables (`import.meta.env`).
 */

export type Environment = "development" | "staging" | "production";

const rawEnv = (import.meta.env.VITE_APP_ENV || import.meta.env.MODE || "development").toLowerCase();

export const APP_ENV: Environment =
  rawEnv.includes("prod") ? "production" : rawEnv.includes("stag") ? "staging" : "development";

export const IS_DEV = APP_ENV === "development";
export const IS_STAGING = APP_ENV === "staging";
export const IS_PROD = APP_ENV === "production";

export const APP_NAME = import.meta.env.VITE_APP_NAME || "Football Games";
export const API_URL = import.meta.env.VITE_API_URL || (IS_DEV ? "http://localhost:8000" : "");

export const REVERB_CONFIG = {
  key: import.meta.env.VITE_REVERB_APP_KEY || "footballgames_key",
  host: import.meta.env.VITE_REVERB_HOST || window.location.hostname,
  port: parseInt(import.meta.env.VITE_REVERB_PORT || "8080", 10),
  scheme: import.meta.env.VITE_REVERB_SCHEME || "http",
};

