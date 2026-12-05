/**
 * Axios instance shared by every service.
 *
 * Auth lives in httpOnly cookies set by the API (tb_access / tb_refresh), so
 * nothing is stored in localStorage: requests just send cookies
 * (`withCredentials`). When the short-lived access token expires, the first
 * 401 triggers one refresh call and the original request is retried.
 */

import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from "axios";

import { queryClient } from "@/lib/query-client";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export const ME_QUERY_KEY = ["auth", "me"] as const;

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// A 401 from these means "wrong credentials / no session", never "token expired".
const NO_REFRESH_PATHS = [
  "/auth/login",
  "/auth/signup",
  "/auth/refresh",
  "/auth/logout",
  "/auth/verify-otp",
  "/auth/resend-otp",
  "/auth/forgot-password",
  "/auth/reset-password",
];

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

// Shared so that many requests failing at once trigger a single refresh.
let refreshing: Promise<void> | null = null;

function refreshSession() {
  refreshing ??= api
    .post("/auth/refresh")
    .then(() => undefined)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined;
    const isRefreshable =
      error.response?.status === 401 &&
      config &&
      !config._retried &&
      !NO_REFRESH_PATHS.some((path) => config.url?.startsWith(path));

    if (!isRefreshable) return Promise.reject(error);

    config._retried = true;
    try {
      await refreshSession();
    } catch {
      // Session is over: the auth guard sees `null` and sends the user to /login.
      queryClient.setQueryData(ME_QUERY_KEY, null);
      return Promise.reject(error);
    }
    return api(config);
  },
);

interface ApiErrorBody {
  message?: string;
  code?: string;
  errors?: Record<string, string>;
}

function errorBody(error: unknown): ApiErrorBody | undefined {
  return axios.isAxiosError(error) ? (error.response?.data as ApiErrorBody | undefined) : undefined;
}

/** User-facing message from an API error, with a fallback for network failures. */
export function getApiErrorMessage(error: unknown, fallback = "Something went wrong. Please try again.") {
  if (axios.isAxiosError(error) && !error.response) {
    return "Cannot reach the server. Please check your connection.";
  }
  return errorBody(error)?.message || fallback;
}

/** Machine-readable error code, e.g. "EMAIL_NOT_VERIFIED". */
export function getApiErrorCode(error: unknown) {
  return errorBody(error)?.code;
}

/** Per-field validation messages, e.g. { email: "Invalid email address" }. */
export function getApiFieldErrors(error: unknown) {
  return errorBody(error)?.errors;
}

export default api;
