"use client";

import * as React from "react";
import * as Recharts from "recharts";

import { cn } from "@/lib/utils";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { HEADER_GRADIENT_STOPS, SvgLinearGradient } from "@/components/layout/chart-gradients";
import { QueryError } from "@/components/dashboard/admin/shared/QueryError";
import { useRevenueTrend } from "@/hooks/useAdmin";
import { formatCompactCurrency, formatCurrency } from "@/lib/format";
import type { RevenueRange } from "@/types/admin.types";

const RANGE_OPTIONS: { label: string; value: RevenueRange }[] = [
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
  { label: "Yearly", value: "yearly" },
];

const chartConfig = {
  value: { label: "Revenue", color: "#5B5DF9" },
} satisfies ChartConfig

export interface RevenueTrendChartProps {
  className?: string;
}

export function RevenueTrendChart({ className }: RevenueTrendChartProps) {
  const [range, setRange] = React.useState<RevenueRange>("yearly");
  const gradientId = React.useId();
  const glowId = React.useId();
  const { data, isLoading, isFetching, error, refetch } = useRevenueTrend(range);

  return (
    <div className={cn("min-w-0 rounded-2xl border border-white/5 bg-[#0a0f16] p-5 sm:p-6", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold text-white">Revenue Trend</h3>
        <div className="flex items-center gap-1 rounded-lg bg-white/5 p-1" role="tablist" aria-label="Revenue range">
          {RANGE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={range === option.value}
              onClick={() => setRange(option.value)}
              className={cn(
                "rounded-md px-2 py-1.5 text-xs font-medium transition-colors sm:px-2.5 sm:text-sm",
                range === option.value ? "bg-white/10 text-white" : "text-muted-foreground hover:text-white"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <QueryError error={error} onRetry={() => refetch()} className="mt-6 h-[280px]" />
      ) : isLoading || !data ? (
        <div className="mt-6 h-[280px] w-full animate-pulse rounded-xl bg-white/5" />
      ) : (
        <ChartContainer
          config={chartConfig}
          className={cn("mt-6 h-[240px] w-full transition-opacity sm:h-[280px]", isFetching && "opacity-60")}
        >
          <Recharts.LineChart data={data.points} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <SvgLinearGradient id={gradientId} stops={HEADER_GRADIENT_STOPS} />
              <filter id={glowId} x="-10%" y="-50%" width="120%" height="200%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <Recharts.CartesianGrid vertical={false} stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
            <Recharts.XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6b7280", fontSize: 12 }}
              interval="preserveStartEnd"
              minTickGap={12}
            />
            <Recharts.YAxis
              axisLine={false}
              tickLine={false}
              width={56}
              tick={{ fill: "#6b7280", fontSize: 12 }}
              tickFormatter={(value: number) => formatCompactCurrency(value)}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value) => (
                    <div className="flex w-full items-center justify-between gap-4">
                      <span className="text-muted-foreground">Revenue</span>
                      <span className="font-mono font-medium text-foreground">{formatCurrency(Number(value))}</span>
                    </div>
                  )}
                />
              }
            />
            <Recharts.Line
              type="monotone"
              dataKey="value"
              stroke={`url(#${gradientId})`}
              strokeWidth={3}
              dot={false}
              style={{ filter: `url(#${glowId})` }}
              activeDot={{ r: 5, fill: "#fff", stroke: "#5B5DF9", strokeWidth: 2 }}
            />
          </Recharts.LineChart>
        </ChartContainer>
      )}
    </div>
  );
}
