import { Suspense } from "react";

import { SubscriptionManagementSection } from "@/components/dashboard/admin/Subscription/SubscriptionManagementSection";

export const metadata = {
  title: "Subscriptions | TrendBurst",
};

export default function SubscriptionPage() {
  return (
    <Suspense>
      <SubscriptionManagementSection />
    </Suspense>
  );
}
