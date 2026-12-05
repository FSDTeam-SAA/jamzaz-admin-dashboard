/**
 * Verify OTP Form
 * ?purpose=verify → confirms a new account's email and logs the user in.
 * ?purpose=reset  → exchanges the code for a reset token, then /reset-password.
 */

"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { getApiErrorCode, getApiErrorMessage } from "@/lib/api";
import { saveResetSession } from "@/lib/auth-flow";
import { useVerifyOtpMutation, useResendOtpMutation } from "@/hooks/useAuthMutations";
import type { OtpPurpose } from "@/types/auth.types";

const RESEND_COOLDOWN_SECONDS = 60;

export function VerifyOtpForm() {
  const verifyOtp = useVerifyOtpMutation();
  const resendOtp = useResendOtpMutation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();

  const purpose: OtpPurpose = searchParams.get("purpose") === "verify" ? "verify" : "reset";
  const emailFromUrl = searchParams.get("email") ?? "";

  const [email, setEmail] = useState(emailFromUrl);
  const [otp, setOtp] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  // A code was just sent by the previous step, so start with the cooldown running.
  const [cooldown, setCooldown] = useState(emailFromUrl ? RESEND_COOLDOWN_SECONDS : 0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function handleVerify(event: FormEvent) {
    event.preventDefault();
    if (!email || otp.length !== 6) {
      toast.error("Enter your email and the 6-digit code");
      return;
    }

    setIsVerifying(true);
    try {
      const result = await verifyOtp.mutateAsync({ email, otp, purpose });

      if (purpose === "verify" && result.user) {
        setUser(result.user);
        toast.success("Email verified");
        router.replace("/success");
        return;
      }
      if (result.resetToken) {
        saveResetSession({ email, token: result.resetToken });
        router.push("/reset-password");
      }
    } catch (error) {
      if (getApiErrorCode(error) === "OTP_EXPIRED") {
        router.push(`/invalid-otp?${new URLSearchParams({ email, purpose }).toString()}`);
        return;
      }
      setOtp("");
      toast.error(getApiErrorMessage(error, "Invalid code"));
    } finally {
      setIsVerifying(false);
    }
  }

  async function handleResend() {
    if (!email) {
      toast.error("Enter your email first");
      return;
    }
    setIsResending(true);
    try {
      const response = await resendOtp.mutateAsync({ email, purpose });
      toast.success(response.message);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not resend the code"));
    } finally {
      setIsResending(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      <form onSubmit={handleVerify} className="space-y-6" noValidate>
        <div className="text-center">
          <h1 className="text-2xl font-bold">{purpose === "verify" ? "Verify Your Email" : "Verify OTP"}</h1>
          <p className="text-gray-600 mt-2">
            {emailFromUrl ? (
              <>
                Enter the 6-digit code we sent to <span className="font-medium text-white">{emailFromUrl}</span>
              </>
            ) : (
              "Enter the 6-digit code sent to your email"
            )}
          </p>
        </div>

        <div className="space-y-4">
          {!emailFromUrl && (
            <div>
              <label htmlFor="otp-email" className="block text-sm font-medium mb-2">
                Email
              </label>
              <Input
                id="otp-email"
                placeholder="your@email.com"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value.trim().toLowerCase())}
                disabled={isVerifying}
              />
            </div>
          )}

          <div>
            <label htmlFor="otp-code" className="block text-sm font-medium mb-2">
              Code
            </label>
            <Input
              id="otp-code"
              placeholder="000000"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={otp}
              onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
              disabled={isVerifying}
              maxLength={6}
              autoFocus
              className="h-14 text-2xl tracking-[0.5em] text-center"
            />
          </div>

          <Button type="submit" variant="primary" disabled={isVerifying || otp.length !== 6} className="w-full h-12">
            {isVerifying ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Verifying...
              </>
            ) : (
              "Verify Code"
            )}
          </Button>

          <p className="text-center text-sm text-gray-400">
            Didn&apos;t get it?{" "}
            {cooldown > 0 ? (
              <span>Resend in {cooldown}s</span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending}
                className="font-medium text-[#00EAFF] hover:underline disabled:opacity-50"
              >
                {isResending ? "Sending..." : "Resend code"}
              </button>
            )}
          </p>
        </div>

        <Link
          href={purpose === "verify" ? "/login" : "/forgot-password"}
          className="flex items-center justify-center gap-2 text-blue-600 hover:underline"
        >
          <ArrowLeft size={16} />
          Go back
        </Link>
      </form>
    </motion.div>
  );
}
