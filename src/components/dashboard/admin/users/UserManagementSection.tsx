"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

import { AdminPagination } from "@/components/dashboard/admin/shared/AdminPagination";
import { AdminSelectFilter, type AdminSelectOption } from "@/components/dashboard/admin/shared/AdminSelectFilter";
import { ClearFiltersButton } from "@/components/dashboard/admin/shared/ClearFiltersButton";
import { SearchParamsInput } from "@/components/shared/SearchParamsInput";
import { ConfirmDialog } from "@/components/dashboard/admin/shared/ConfirmDialog";
import { QueryError } from "@/components/dashboard/admin/shared/QueryError";
import { useAdminUsers, useSetUserBanned } from "@/hooks/useAdmin";
import { cn } from "@/lib/utils";
import type { AdminUserRow } from "@/types/admin.types";
import type { UserStatus } from "@/types/auth.types";
import { UserTable } from "./UserTable";

const PAGE_SIZE = 10;

const STATUS_OPTIONS: AdminSelectOption[] = [
  { label: "All users", value: "all" },
  { label: "Active", value: "active" },
  { label: "Banned", value: "suspended" },
];

export function UserManagementSection() {
  const searchParams = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;
  const search = searchParams.get("search") ?? "";
  const status = (searchParams.get("status") as UserStatus | null) ?? undefined;

  const { data, isLoading, isFetching, error, refetch } = useAdminUsers({ page, limit: PAGE_SIZE, search, status });
  const setBanned = useSetUserBanned();
  const [userToBan, setUserToBan] = useState<AdminUserRow | null>(null);

  function handleToggle(user: AdminUserRow) {
    if (user.status === "suspended") {
      setBanned.mutate({ id: user.id, banned: false });
    } else {
      setUserToBan(user);
    }
  }

  return (
    <section className="space-y-5 pt-2">
      <div className="space-y-2 px-1">
        <h2 className="text-2xl font-bold text-white sm:text-[32px]">Users</h2>
        <p className="max-w-3xl text-sm text-gray-400">
          Everyone who has signed up. Search by name or email, and ban a user to block their login right away.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <SearchParamsInput
          paramName="search"
          placeholder="Search by name or email..."
          containerClassName="sm:max-w-md lg:max-w-[450px]"
          className="h-11 rounded-xl border-[#00EAFF]/30 bg-[#0B1A1C] pl-11 pr-4 text-sm text-white dark:bg-[#0B1A1C]"
          searchIconPosition="left"
        />
        <AdminSelectFilter label="Status:" paramName="status" options={STATUS_OPTIONS} />
        <ClearFiltersButton params={["search", "status"]} />
      </div>

      {data && (
        <p className="px-1 text-sm text-gray-400" aria-live="polite">
          {data.pagination.total === 0
            ? "No users match these filters."
            : `${data.pagination.total} ${data.pagination.total === 1 ? "user" : "users"}`}
        </p>
      )}

      {error ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : (
        <div
          className={cn(
            "overflow-hidden rounded-2xl border border-white/5 bg-[#0A0D0F] transition-opacity",
            isFetching && !isLoading && "opacity-70",
          )}
        >
          <UserTable users={data?.data ?? []} isLoading={isLoading} onToggleBan={handleToggle} />
          {data && data.pagination.total > 0 && (
            <AdminPagination pagination={data.pagination} summary="range" className="border-t border-white/5" />
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(userToBan)}
        title={`Ban ${userToBan?.name ?? "user"}?`}
        description="They will be signed out right away and cannot log in until you unban them."
        confirmLabel="Ban user"
        isPending={setBanned.isPending}
        onOpenChange={(open) => !open && setUserToBan(null)}
        onConfirm={() => {
          if (!userToBan) return;
          setBanned.mutate({ id: userToBan.id, banned: true }, { onSettled: () => setUserToBan(null) });
        }}
      />
    </section>
  );
}
