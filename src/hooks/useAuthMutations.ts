/**
 * Every auth call that changes something goes through TanStack Query
 * (useMutation), so loading and error states work the same way everywhere.
 */

"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ME_QUERY_KEY } from "@/lib/api";
import { authService } from "@/services/auth.service";
import type { User } from "@/types/auth.types";

export function useSignupMutation() {
  return useMutation({ mutationFn: authService.signup, retry: false });
}

export function useVerifyOtpMutation() {
  return useMutation({ mutationFn: authService.verifyOTP, retry: false });
}

export function useResendOtpMutation() {
  return useMutation({ mutationFn: authService.resendOTP, retry: false });
}

export function useForgotPasswordMutation() {
  return useMutation({ mutationFn: authService.forgotPassword, retry: false });
}

export function useResetPasswordMutation() {
  return useMutation({ mutationFn: authService.resetPassword, retry: false });
}

/** Saves the name and updates the signed-in user everywhere on screen. */
export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authService.updateProfile,
    retry: false,
    onSuccess: (user: User) => queryClient.setQueryData(ME_QUERY_KEY, user),
  });
}

export function useChangePasswordMutation() {
  return useMutation({ mutationFn: authService.changePassword, retry: false });
}
