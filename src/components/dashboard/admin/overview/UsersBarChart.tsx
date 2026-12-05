"use client";

import * as React from "react";
import * as Recharts from "recharts";

import { cn } from "@/lib/utils";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { ACCENT_GRADIENT_STOPS, SvgLinearGradient } from "@/components/layout/chart-gradients";
import { CompactSelect } from "@/components/dashboard/admin/shared/CompactSelect";
import { QueryError } from "@/components/dashboard/admin/shared/QueryError";
import { useUsersChart } from "@/hooks/useAdmin";

const RANGE_OPTIONS: { label: string; value: "6" | "12" }[] = [
  { label: "Last 6 months", value: "6" },
  { label: "Last 12 months", value: "12" },
];

const chartConfig = {
  count: { label: "New users", color: "#00C9FF" },
} satisfies ChartConfig

interface HighlightLabelProps {
  x?: number | string;
  y?: number | string;
  width?: number | string;
  index?: number;
}

export interface UsersBarChartProps {
  className?: string;
}

export function UsersBarChart({ className }: UsersBarChartProps) {
  const [months, setMonths] = React.useState<"6" | "12">("6");
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);
  const highlightGradientId = React.useId();
  const dimGradientId = React.useId();
  const glowFilterId = React.useId();
  const { data, isLoading, isFetching, error, refetch } = useUsersChart(Number(months));
  const points = data?.points ?? [];

  // Percentage badge above the hovered bar: change vs the previous month.
  function renderHoverLabel({ x = 0, y = 0, width = 0, index = 0 }: HighlightLabelProps) {
    if (index !== hoveredIndex) return null;
    const entry = points[index];
    if (!entry) return null;
    const left = Number(x) + Number(width) / 2 - 24;
    return (
      <foreignObject x={left} y={Number(y) - 28} width={48} height={22}>
        <div className="flex items-center justify-center rounded-md bg-white/90 px-1.5 py-0.5 text-[11px] font-bold text-[#0a0f16]">
          {entry.changePct > 0 ? "+" : ""}
          {entry.changePct}%
        </div>
      </foreignObject>
    );
  }

  return (
    <div className={cn("min-w-0 rounded-2xl border border-white/5 bg-[#0a0f16] p-5 sm:p-6", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold text-white">Users</h3>
        <CompactSelect
          ariaLabel="Users chart range"
          value={months}
          options={RANGE_OPTIONS}
          onChange={setMonths}
          display={data?.rangeLabel}
        />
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
          <Recharts.BarChart data={points} margin={{ top: 28, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <SvgLinearGradient
                id={highlightGradientId}
                stops={ACCENT_GRADIENT_STOPS}
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              />
              <linearGradient id={dimGradientId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#00C9FF" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#00C9FF" stopOpacity={0.1} />
              </linearGradient>
              {/* Neon glow: blur a copy of the bar and merge it under the crisp original. */}
              <filter id={glowFilterId} x="-75%" y="-75%" width="250%" height="250%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <Recharts.CartesianGrid vertical={false} stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
            <Recharts.XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 12 }} />
            <Recharts.YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#6b7280", fontSize: 12 }} />
            <ChartTooltip content={<ChartTooltipContent />} cursor={false} />
            <Recharts.Bar
              dataKey="count"
              radius={[6, 6, 0, 0]}
              maxBarSize={28}
              onMouseEnter={(_data, index) => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {points.map((entry, index) => (
                <Recharts.Cell
                  key={entry.date}
                  fill={index === hoveredIndex ? `url(#${highlightGradientId})` : `url(#${dimGradientId})`}
                  style={{
                    filter: index === hoveredIndex ? `url(#${glowFilterId})` : undefined,
                    cursor: "pointer",
                    transition: "filter 150ms ease",
                  }}
                />
              ))}
              <Recharts.LabelList dataKey="count" content={renderHoverLabel} />
            </Recharts.Bar>
          </Recharts.BarChart>
        </ChartContainer>
      )}
    </div>
  );
}
