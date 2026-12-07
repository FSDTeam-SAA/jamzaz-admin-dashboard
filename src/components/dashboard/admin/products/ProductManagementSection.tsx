"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

import { AdminPagination } from "@/components/dashboard/admin/shared/AdminPagination";
import { AdminSelectFilter, type AdminSelectOption } from "@/components/dashboard/admin/shared/AdminSelectFilter";
import { ClearFiltersButton } from "@/components/dashboard/admin/shared/ClearFiltersButton";
import { SearchParamsInput } from "@/components/shared/SearchParamsInput";
import { QueryError } from "@/components/dashboard/admin/shared/QueryError";
import { useAdminProducts, useCategories } from "@/hooks/useAdmin";
import { cn } from "@/lib/utils";
import type { AdminProductRow, ProductListParams, ProductSort } from "@/types/admin.types";
import { EditProductDialog } from "./EditProductDialog";
import { ProductTable } from "./ProductTable";

const PAGE_SIZE = 10;

const MARKETPLACE_OPTIONS: AdminSelectOption[] = [
  { label: "All", value: "all" },
  { label: "Amazon", value: "amazon" },
  { label: "eBay", value: "ebay" },
  { label: "Walmart", value: "walmart" },
];

const EDITED_OPTIONS: AdminSelectOption[] = [
  { label: "All", value: "all" },
  { label: "Edited by an admin", value: "yes" },
  { label: "Not edited", value: "no" },
];

const SORT_OPTIONS: AdminSelectOption[] = [
  { label: "Hottest first", value: "trend" },
  { label: "Newest first", value: "newest" },
  { label: "Price: high to low", value: "price_high" },
  { label: "Price: low to high", value: "price_low" },
  { label: "Name A–Z", value: "name" },
];

const FILTER_PARAMS = ["search", "marketplace", "category", "edited", "sort"];

export function ProductManagementSection() {
  const searchParams = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;
  const search = searchParams.get("search") ?? "";
  const marketplace = (searchParams.get("marketplace") ?? undefined) as ProductListParams["marketplace"];
  const category = searchParams.get("category") ?? undefined;
  const edited = (searchParams.get("edited") ?? undefined) as ProductListParams["edited"];
  const sort = (searchParams.get("sort") ?? undefined) as ProductSort | undefined;

  const { data, isLoading, isFetching, error, refetch } = useAdminProducts({
    page,
    limit: PAGE_SIZE,
    search,
    marketplace,
    category,
    edited,
    sort,
  });
  const { data: categories } = useCategories();
  const categoryOptions: AdminSelectOption[] = [
    { label: "All", value: "all" },
    ...(categories ?? []).map((c) => ({ label: c.name, value: c.name })),
  ];
  const [editing, setEditing] = useState<AdminProductRow | null>(null);

  return (
    <section className="space-y-6 pt-2">
      <div className="space-y-2 px-1">
        <h2 className="text-2xl font-bold text-white sm:text-[32px]">Products</h2>
        <p className="max-w-3xl text-sm text-gray-400">
          Every product that has appeared in a Top 10 list. Use Edit to fix a confusing name or move a product to another
          category; the next data update will not undo your change.
        </p>
      </div>

      <div className="flex flex-col gap-3 xl:flex-row xl:flex-wrap xl:items-center">
        <SearchParamsInput
          paramName="search"
          placeholder="Search by product name..."
          containerClassName="xl:max-w-sm"
          className="h-11 rounded-xl border-[#00EAFF]/30 bg-[#0B1A1C] pl-11 pr-4 text-sm text-white dark:bg-[#0B1A1C]"
          searchIconPosition="left"
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:flex-wrap">
          <AdminSelectFilter label="Marketplace:" paramName="marketplace" options={MARKETPLACE_OPTIONS} />
          <AdminSelectFilter label="Category:" paramName="category" options={categoryOptions} />
          <AdminSelectFilter label="Edited:" paramName="edited" options={EDITED_OPTIONS} />
          <AdminSelectFilter label="Sort:" paramName="sort" options={SORT_OPTIONS} defaultValue="trend" />
        </div>
        <ClearFiltersButton params={FILTER_PARAMS} />
      </div>

      {data && (
        <p className="px-1 text-sm text-gray-400" aria-live="polite">
          {data.pagination.total === 0 ? "No products match these filters." : `${data.pagination.total} products`}
        </p>
      )}

      {error ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : (
        <div
          className={cn(
            "overflow-hidden rounded-2xl border-2 border-white/25 bg-black transition-opacity",
            isFetching && !isLoading && "opacity-70",
          )}
        >
          <ProductTable products={data?.data ?? []} isLoading={isLoading} onEdit={setEditing} />
          {data && data.pagination.pages > 1 && (
            <AdminPagination pagination={data.pagination} summary="range" className="border-t border-white/10" />
          )}
          {data && data.pagination.pages <= 1 && <div className="h-6" aria-hidden />}
        </div>
      )}

      {editing && <EditProductDialog key={editing.id} product={editing} onClose={() => setEditing(null)} />}
    </section>
  );
}
