/**
 * Reset Password Page
 * Final step: uses the reset token saved by the OTP step.
 */

"use client";

import { useMemo, useSyncExternalStore } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { getApiErrorCode, getApiErrorMessage } from "@/lib/api";
import { clearResetSession, parseResetSession, RESET_KEY } from "@/lib/auth-flow";
import { useResetPasswordMutation } from "@/hooks/useAuthMutations";

const resetPasswordSchema = z
  .object({
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

// The reset token is written once by the OTP step; nothing to subscribe to.
const noopSubscribe = () => () => {};

export default function ResetPasswordPage() {
  const resetPassword = useResetPasswordMutation();
  const router = useRouter();
  // sessionStorage only exists in the browser: the server snapshot is `undefined` (still loading).
  const raw = useSyncExternalStore(
    noopSubscribe,
    () => sessionStorage.getItem(RESET_KEY),
    () => undefined,
  );
  const session = useMemo(() => (raw === undefined ? undefined : parseResetSession(raw)), [raw]);

  const form = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });
  const isLoading = form.formState.isSubmitting;

  async function onSubmit(data: ResetPasswordFormData) {
    if (!session) return;
    try {
      const response = await resetPassword.mutateAsync({ email: session.email, token: session.token, ...data });
      clearResetSession();
      toast.success(response.message);
      router.replace("/login");
    } catch (error) {
      if (getApiErrorCode(error) === "RESET_TOKEN_INVALID") {
        clearResetSession();
        toast.error(getApiErrorMessage(error));
        router.replace("/forgot-password");
        return;
      }
      toast.error(getApiErrorMessage(error, "Failed to reset password"));
    }
  }

  if (session === undefined) {
    return (
      <div className="flex justify-center py-10">
        <Loader2 className="size-6 animate-spin text-[#00EAFF]" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="space-y-4 text-center">
        <h1 className="text-2xl font-bold">Reset session expired</h1>
        <p className="text-gray-600">Please request a new code to reset your password.</p>
        <Button asChild variant="primary" className="w-full h-12">
          <Link href="/forgot-password">Request a new code</Link>
        </Button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      <div className="space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Set New Password</h1>
          <p className="text-gray-600 mt-2">
            For <span className="font-medium text-white">{session.email}</span>
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormField
              control={form.control}
              name="newPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Password</FormLabel>
                  <FormControl>
                    <Input placeholder="••••••••" type="password" autoComplete="new-password" disabled={isLoading} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm Password</FormLabel>
                  <FormControl>
                    <Input placeholder="••••••••" type="password" autoComplete="new-password" disabled={isLoading} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" variant="primary" disabled={isLoading} className="w-full h-12">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Resetting...
                </>
              ) : (
                "Reset Password"
              )}
            </Button>
          </form>
        </Form>
      </div>
    </motion.div>
  );
}
