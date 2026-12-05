import { Suspense } from "react";

import { LoginForm } from "@/components/forms/LoginForm";

export const metadata = {
  title: "Admin Login | TrendBurst",
  description: "Sign in to your TrendBurst account",
};

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
