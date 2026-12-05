"use client";

import { ReactNode, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, ShieldAlert } from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { isAdmin, SITE_URL } from "@/lib/auth-flow";

/**
 * Renders its children only for a signed-in admin.
 *
 * - No session: go to /login (and come back afterwards).
 * - Signed in but not an admin (e.g. a website user, since the session cookie
 *   is shared with the website): show a "no access" screen instead of
 *   redirecting, so there is no redirect loop.
 *
 * The API enforces the admin role on every request; this is only the UI side.
 */
export function AuthGuard({ children }: { children: ReactNode }) {
  const { user, isLoading, isError, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    if (!isLoading && !isError && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [isLoading, isError, user, router, pathname]);

  if (isAdmin(user)) return <>{children}</>;

  async function switchAccount() {
    setIsSigningOut(true);
    try {
      await logout();
    } finally {
      router.replace("/login");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0D181B] p-6 text-center">
      {isError ? (
        <div className="space-y-3">
          <p className="text-white">Cannot reach the server.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="text-sm font-medium text-[#00EAFF] hover:underline"
          >
            Try again
          </button>
        </div>
      ) : user ? (
        <div className="max-w-sm space-y-5">
          <ShieldAlert className="mx-auto size-12 text-[#DF11EE]" />
          <div className="space-y-2">
            <h1 className="text-xl font-semibold text-white">No admin access</h1>
            <p className="text-sm text-gray-400">
              You are signed in as <span className="text-white">{user.email}</span>, which is not an admin account.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={switchAccount}
              disabled={isSigningOut}
              className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[#00EAFF] px-4 text-sm font-medium text-black transition hover:bg-[#00EAFF]/90 disabled:opacity-60"
            >
              {isSigningOut && <Loader2 className="size-4 animate-spin" />}
              Sign in as admin
            </button>
            {SITE_URL && (
              <a
                href={SITE_URL}
                className="flex h-10 items-center justify-center rounded-lg border border-white/20 px-4 text-sm font-medium text-white transition hover:bg-white/10"
              >
                Go to website
              </a>
            )}
          </div>
        </div>
      ) : (
        <Loader2 className="size-8 animate-spin text-[#00EAFF]" aria-label="Loading" />
      )}
    </div>
  );
}
