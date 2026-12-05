"use client";

import { ReactNode, useState } from "react";

import { AuthGuard } from "@/components/auth/AuthGuard";
import { AdminSidebar } from "./AdminSidebar";
import { AdminHeader } from "./AdminHeader";
import { RealtimeProvider } from "./RealtimeProvider";

export interface AdminShellProps {
  children: ReactNode;
}

export function AdminShell({ children }: AdminShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <AuthGuard>
      <RealtimeProvider>
        <div className="flex min-h-screen items-start bg-[#0D181B]">
          <AdminSidebar
            isMobileOpen={isSidebarOpen}
            setIsMobileOpen={setIsSidebarOpen}
          />

          <div className="flex min-h-screen min-w-0 flex-1 flex-col">
            <AdminHeader onOpenMobileMenu={() => setIsSidebarOpen(true)} />

            <main className="relative z-10 w-full flex-1 px-4 pt-6 pb-10 sm:px-6 lg:px-8">
              {children}
            </main>
          </div>
        </div>
      </RealtimeProvider>
    </AuthGuard>
  );
}
