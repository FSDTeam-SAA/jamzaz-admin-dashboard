"use client";

import { DataStatusStrip } from "@/components/dashboard/admin/overview/DataStatusStrip";
import { RecentActivity } from "@/components/dashboard/admin/overview/RecentActivity";
import { RevenueTrendChart } from "@/components/dashboard/admin/overview/RevenueTrendChart";
import { StatCard, StatCardSkeleton } from "@/components/dashboard/admin/overview/StatCard";
import { UsersBarChart } from "@/components/dashboard/admin/overview/UsersBarChart";
import { QueryError } from "@/components/dashboard/admin/shared/QueryError";
import { useAdminStats } from "@/hooks/useAdmin";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { StatCardData } from "@/types/admin.types";

function trendOf(card: StatCardData) {
  return {
    direction: card.changePct >= 0 ? ("up" as const) : ("down" as const),
    value: `${Math.abs(card.changePct)}%`,
    label: card.changeLabel,
  };
}

export function AdminOverview() {
  const { data, isLoading, error, refetch } = useAdminStats();

  const cards = data
    ? [
        {
          title: "Total Revenue",
          value: formatCurrency(data.revenue.total, data.revenue.currency),
          trend: trendOf(data.revenue),
          sparkline: data.revenue.sparkline,
        },
        {
          title: "Total Products",
          value: formatNumber(data.products.total),
          trend: trendOf(data.products),
          sparkline: data.products.sparkline,
        },
        {
          title: "Product Views",
          value: formatNumber(data.clicks.total),
          trend: trendOf(data.clicks),
          sparkline: data.clicks.sparkline,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <DataStatusStrip />
      {error ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-5">
          {isLoading
            ? Array.from({ length: 3 }, (_, index) => <StatCardSkeleton key={index} />)
            : cards.map((card) => <StatCard key={card.title} {...card} />)}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
        <RevenueTrendChart />
        <UsersBarChart />
      </div>

      <RecentActivity />
    </div>
  );
}
