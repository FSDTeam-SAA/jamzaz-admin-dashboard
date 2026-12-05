/**
 * Authentication Types
 */

export type UserRole = "user" | "admin";
export type UserStatus = "active" | "suspended";
export type OtpPurpose = "verify" | "reset";

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface VerifyOTPRequest {
  email: string;
  otp: string;
  purpose: OtpPurpose;
}

export interface ResendOTPRequest {
  email: string;
  purpose: OtpPurpose;
}

/** purpose "verify" logs the user in; purpose "reset" returns a short-lived reset token. */
export interface VerifyOTPResult {
  user?: User;
  resetToken?: string;
}

export interface ResetPasswordRequest {
  email: string;
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UpdateProfileRequest {
  firstName: string;
  lastName: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}
