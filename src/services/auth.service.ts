/**
 * Authentication Service
 * Session cookies are set/cleared by the API; these calls never touch tokens.
 */

import api from "@/lib/api";
import type { ApiResponse } from "@/types/api.types";
import type {
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  ResendOTPRequest,
  ResetPasswordRequest,
  SignupRequest,
  UpdateProfileRequest,
  User,
  VerifyOTPRequest,
  VerifyOTPResult,
} from "@/types/auth.types";

export const authService = {
  login: async (data: LoginRequest) => {
    const response = await api.post<ApiResponse<User>>("/auth/login", data);
    return response.data.data;
  },

  /** Creates the account and emails a verification code. Does not log in. */
  signup: async (data: SignupRequest) => {
    const response = await api.post<ApiResponse<{ email: string }>>("/auth/signup", data);
    return response.data;
  },

  verifyOTP: async (data: VerifyOTPRequest) => {
    const response = await api.post<ApiResponse<VerifyOTPResult>>("/auth/verify-otp", data);
    return response.data.data;
  },

  resendOTP: async (data: ResendOTPRequest) => {
    const response = await api.post<ApiResponse<null>>("/auth/resend-otp", data);
    return response.data;
  },

  forgotPassword: async (data: ForgotPasswordRequest) => {
    const response = await api.post<ApiResponse<null>>("/auth/forgot-password", data);
    return response.data;
  },

  resetPassword: async (data: ResetPasswordRequest) => {
    const response = await api.post<ApiResponse<null>>("/auth/reset-password", data);
    return response.data;
  },

  logout: async () => {
    await api.post("/auth/logout");
  },

  getCurrentUser: async () => {
    const response = await api.get<ApiResponse<User>>("/auth/me");
    return response.data.data;
  },

  updateProfile: async (data: UpdateProfileRequest) => {
    const response = await api.patch<ApiResponse<User>>("/users/me", data);
    return response.data.data;
  },

  changePassword: async (data: ChangePasswordRequest) => {
    const response = await api.patch<ApiResponse<null>>("/users/me/password", data);
    return response.data;
  },
};
