/**
 * Verify OTP Page
 */

import { Suspense } from "react";

import { VerifyOtpForm } from "@/components/forms/VerifyOtpForm";

export const metadata = {
  title: "Verify Code | TrendBurst",
};

export default function VerifyOTPPage() {
  return (
    <Suspense>
      <VerifyOtpForm />
    </Suspense>
  );
}
