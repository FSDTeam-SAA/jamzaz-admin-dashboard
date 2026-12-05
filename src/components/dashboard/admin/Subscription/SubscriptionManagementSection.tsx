"use client";

import { useSearchParams } from "next/navigation";

import { AdminPagination } from "@/components/dashboard/admin/shared/AdminPagination";
import { AdminSelectFilter, type AdminSelectOption } from "@/components/dashboard/admin/shared/AdminSelectFilter";
import { QueryError } from "@/components/dashboard/admin/shared/QueryError";
import { SearchParamsInput } from "@/components/shared/SearchParamsInput";
import { useAdminSubscriptions } from "@/hooks/useAdmin";
import { cn } from "@/lib/utils";
import type { PlanId, SubscriptionStatus } from "@/types/admin.types";
import { SubscriptionTable } from "./SubscriptionTable";

const PAGE_SIZE = 10;

const PLAN_OPTIONS: AdminSelectOption[] = [
  { label: "All Plans", value: "all" },
  { label: "Basic", value: "basic" },
  { label: "Basic + Add-on", value: "basic_addon" },
];

const STATUS_OPTIONS: AdminSelectOption[] = [
  { label: "All Status", value: "all" },
  { label: "Active", value: "active" },
  { label: "Trial", value: "trialing" },
  { label: "Cancel", value: "cancelled" },
  { label: "Expired", value: "expired" },
];

export function SubscriptionManagementSection() {
  const searchParams = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;
  const search = searchParams.get("search") ?? "";
  const plan = (searchParams.get("plan") as PlanId | null) ?? undefined;
  const status = (searchParams.get("status") as SubscriptionStatus | null) ?? undefined;

  const { data, isLoading, isFetching, error, refetch } = useAdminSubscriptions({
    page,
    limit: PAGE_SIZE,
    search,
    plan,
    status,
  });

  return (
    <section className="space-y-6 pt-2">
      <div className="space-y-2 px-1">
        <h2 className="text-2xl font-semibold tracking-[0.12em] text-white">Subscription</h2>
        <p className="text-base text-gray-400 sm:text-lg">View and manage user subscription plans and account status</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <SearchParamsInput
          paramName="search"
          placeholder="Search by name or email..."
          containerClassName="sm:max-w-md lg:max-w-[450px]"
          className="h-11 rounded-xl border-[#00EAFF]/30 bg-[#0B1A1C] pl-11 pr-4 text-sm text-white dark:bg-[#0B1A1C]"
          searchIconPosition="left"
        />
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <AdminSelectFilter label="Plan:" paramName="plan" options={PLAN_OPTIONS} />
          <AdminSelectFilter label="Status:" paramName="status" options={STATUS_OPTIONS} />
        </div>
      </div>

      {error ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : (
        <div className="space-y-5">
          <div
            className={cn(
              "overflow-hidden rounded-2xl border border-[#006577] bg-[#0A0F10] transition-opacity",
              isFetching && !isLoading && "opacity-70",
            )}
          >
            <SubscriptionTable rows={data?.data ?? []} isLoading={isLoading} />
          </div>
          {data && data.pagination.total > 0 && (
            <AdminPagination pagination={data.pagination} summary="page" className="rounded-xl bg-[#0A1214]" />
          )}
        </div>
      )}
    </section>
  );
}
