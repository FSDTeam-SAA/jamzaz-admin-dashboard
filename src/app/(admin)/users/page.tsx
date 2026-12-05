import { Suspense } from "react";

import { UserManagementSection } from "@/components/dashboard/admin/users/UserManagementSection";

export const metadata = {
  title: "User Management | TrendBurst",
};

export default function UserManagementPage() {
  return (
    <Suspense>
      <UserManagementSection />
    </Suspense>
  );
}
