"use client";

import * as React from "react";
import * as Recharts from "recharts";

import { cn } from "@/lib/utils";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { ACCENT_GRADIENT_STOPS, SvgLinearGradient } from "@/components/layout/chart-gradients";

export interface StatCardProps {
  title: string;
  value: string;
  trend: {
    direction: "up" | "down";
    value: string;
    label: string;
  };
  /** Small series driving the sparkline — any relative values, doesn't need to match `value`. */
  sparkline: number[];
  className?: string;
}

const chartConfig = {
  value: { label: "Trend", color: "#00C9FF" },
} satisfies ChartConfig

const CARD_CLASS =
  "rounded-2xl border border-white/10 bg-[#0d1420]/85 p-5 shadow-[0_8px_30px_rgba(0,0,0,0.35)] backdrop-blur-md";

export function StatCard({ title, value, trend, sparkline, className }: StatCardProps) {
  const gradientId = React.useId();
  const data = React.useMemo(
    () => sparkline.map((point, index) => ({ index, value: point })),
    [sparkline]
  );

  return (
    <div className={cn(CARD_CLASS, className)}>
      <p className="text-sm font-medium text-gray-300">{title}</p>

      <div className="mt-3 flex items-end justify-between gap-3 md:flex-col md:items-start xl:flex-row xl:items-end">
        <div className="min-w-0">
          <p className="truncate text-2xl font-bold text-white sm:text-[28px]">{value}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-semibold",
                trend.direction === "up"
                  ? "bg-emerald-500/10 text-emerald-400"
                  : "bg-red-500/10 text-red-400"
              )}
            >
              {trend.direction === "up" ? "↗" : "↘"} {trend.value}
            </span>
            <span className="text-muted-foreground">{trend.label}</span>
          </div>
        </div>

        <ChartContainer config={chartConfig} className="h-12 w-24 shrink-0">
          <Recharts.AreaChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <SvgLinearGradient id={gradientId} stops={ACCENT_GRADIENT_STOPS} />
            </defs>
            <Recharts.Area
              type="monotone"
              dataKey="value"
              stroke={`url(#${gradientId})`}
              strokeWidth={2}
              fill="transparent"
              isAnimationActive={false}
            />
          </Recharts.AreaChart>
        </ChartContainer>
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className={CARD_CLASS} aria-hidden>
      <div className="h-4 w-24 animate-pulse rounded bg-white/10" />
      <div className="mt-4 h-8 w-32 animate-pulse rounded bg-white/10" />
      <div className="mt-3 h-4 w-28 animate-pulse rounded bg-white/5" />
    </div>
  );
}
