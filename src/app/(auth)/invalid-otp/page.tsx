/**
 * Invalid OTP Page — the code expired or ran out of attempts.
 */

"use client";

import { Suspense, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, XCircle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api";
import { verifyOtpPath } from "@/lib/auth-flow";
import { useResendOtpMutation } from "@/hooks/useAuthMutations";

function InvalidOtp() {
  const resendOtp = useResendOtpMutation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const purpose = searchParams.get("purpose") === "verify" ? "verify" : "reset";
  const [isSending, setIsSending] = useState(false);

  async function requestNewCode() {
    if (!email) {
      router.push(purpose === "verify" ? "/login" : "/forgot-password");
      return;
    }
    setIsSending(true);
    try {
      const response = await resendOtp.mutateAsync({ email, purpose });
      toast.success(response.message);
      router.push(verifyOtpPath(email, purpose));
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not send a new code"));
    } finally {
      setIsSending(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="text-center space-y-6"
    >
      <XCircle size={64} className="mx-auto text-red-600" />
      <div>
        <h1 className="text-2xl font-bold">Invalid Code</h1>
        <p className="text-gray-600 mt-2">This code has expired or was entered incorrectly too many times.</p>
      </div>
      <Button variant="primary" onClick={requestNewCode} disabled={isSending} className="w-full h-12">
        {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        Request New Code
      </Button>
      <Button variant="ghost" onClick={() => router.push("/login")} className="w-full">
        Back to login
      </Button>
    </motion.div>
  );
}

export default function InvalidOTPPage() {
  return (
    <Suspense>
      <InvalidOtp />
    </Suspense>
  );
}
