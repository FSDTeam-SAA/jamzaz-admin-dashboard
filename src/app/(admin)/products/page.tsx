import { Suspense } from "react";

import { ProductManagementSection } from "@/components/dashboard/admin/products/ProductManagementSection";

export const metadata = {
  title: "Product Management | TrendBurst",
};

export default function ProductManagementPage() {
  return (
    <Suspense>
      <ProductManagementSection />
    </Suspense>
  );
}
