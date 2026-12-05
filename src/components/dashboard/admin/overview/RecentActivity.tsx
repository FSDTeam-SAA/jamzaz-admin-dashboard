"use client";

import * as React from "react";

import { CompactSelect } from "@/components/dashboard/admin/shared/CompactSelect";
import { QueryError } from "@/components/dashboard/admin/shared/QueryError";
import { useRecentActivity } from "@/hooks/useAdmin";
import { formatTimeAgo } from "@/lib/format";

const SORT_OPTIONS: { label: string; value: "7" | "30" | "365" }[] = [
  { label: "Last 7 days", value: "7" },
  { label: "Last 30 days", value: "30" },
  { label: "Last 12 months", value: "365" },
];

export function RecentActivity() {
  const [days, setDays] = React.useState<"7" | "30" | "365">("7");
  const { data, isLoading, error, refetch } = useRecentActivity(Number(days));
  const selectedLabel = SORT_OPTIONS.find((option) => option.value === days)?.label;

  return (
    <div className="rounded-2xl border border-white/5 bg-[#0a0f16] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold text-white sm:text-xl">Recent Activity</h3>
        <CompactSelect
          ariaLabel="Activity period"
          value={days}
          options={SORT_OPTIONS}
          onChange={setDays}
          display={`Sort By: ${selectedLabel}`}
        />
      </div>

      <div className="mt-5">
        {error ? (
          <QueryError error={error} onRetry={() => refetch()} />
        ) : isLoading ? (
          <div className="space-y-5" aria-hidden>
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="space-y-2 border-b border-white/10 pb-4">
                <div className="h-4 w-40 animate-pulse rounded bg-white/10" />
                <div className="h-3 w-24 animate-pulse rounded bg-white/5" />
              </div>
            ))}
          </div>
        ) : !data?.length ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No activity in this period.</p>
        ) : (
          <ul className="divide-y divide-white/15">
            {data.map((item) => (
              <li key={item.id} className="flex items-end justify-between gap-4 py-4 first:pt-0">
                <div className="min-w-0">
                  <p className="font-semibold text-white sm:text-lg">{item.title}</p>
                  <p className="mt-1 truncate text-sm text-muted-foreground">{item.subtitle}</p>
                </div>
                <time dateTime={item.createdAt} className="shrink-0 text-xs text-muted-foreground sm:text-sm">
                  {formatTimeAgo(item.createdAt, "short")}
                </time>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
