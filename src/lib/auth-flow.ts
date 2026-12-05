/**
 * Helpers shared by the auth pages.
 */

import type { User } from "@/types/auth.types";

export const HOME_PATH = "/dashboard";

/** Pages that work without a session (also excluded in proxy.ts). */
export const AUTH_PATHS = ["/login", "/forgot-password", "/verify-otp", "/reset-password", "/invalid-otp", "/success"];

/** The public website, for "back to website" links. Empty when not configured. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "";

/** Only same-site paths are allowed as ?next= targets (prevents open redirects). */
export function safeNextPath(next: string | null | undefined) {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null;
  return next;
}

export function isAdmin(user: Pick<User, "role"> | null | undefined) {
  return user?.role === "admin";
}

/** Where an admin lands after logging in: the page they asked for, else the overview. */
export function homePath(next?: string | null) {
  const target = safeNextPath(next);
  if (!target || target === "/" || AUTH_PATHS.some((p) => target.startsWith(p))) return HOME_PATH;
  return target;
}

// --- Password reset hand-off ---------------------------------------------------
// After the OTP is verified, the short-lived reset token is kept in
// sessionStorage (not the URL, so it never lands in history or logs).

export const RESET_KEY = "tb_password_reset";

export interface ResetSession {
  email: string;
  token: string;
}

export function saveResetSession(session: ResetSession) {
  sessionStorage.setItem(RESET_KEY, JSON.stringify(session));
}

export function parseResetSession(raw: string | null): ResetSession | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<ResetSession>;
    return value.email && value.token ? { email: value.email, token: value.token } : null;
  } catch {
    return null;
  }
}

export function clearResetSession() {
  sessionStorage.removeItem(RESET_KEY);
}

export function verifyOtpPath(email: string, purpose: "verify" | "reset") {
  return `/verify-otp?${new URLSearchParams({ email, purpose }).toString()}`;
}
