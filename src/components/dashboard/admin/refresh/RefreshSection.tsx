"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CalendarClock, CheckCircle2, ChevronDown, Loader2, RefreshCw, XCircle } from "lucide-react";

import { QueryError } from "@/components/dashboard/admin/shared/QueryError";
import { adminKeys, useRefreshStatus, useStartRefresh } from "@/hooks/useAdmin";
import { formatTimeAgo } from "@/lib/format";
import type { RefreshRun, RefreshStatus } from "@/types/admin.types";

const MARKETPLACE_LABEL: Record<string, string> = { amazon: "Amazon", ebay: "eBay", walmart: "Walmart" };
const TRIGGER_LABEL: Record<RefreshRun["trigger"], string> = { schedule: "Automatic", manual: "By an admin", script: "Server script" };

const STATUS_STYLE: Record<RefreshStatus, { label: string; className: string }> = {
  running: { label: "Running", className: "border-[#00D3F380] bg-[#00D3F333] text-[#00D3F3]" },
  success: { label: "Success", className: "border-[#00C95080] bg-[#00C95033] text-[#05DF72]" },
  partial: { label: "Partly failed", className: "border-[#F59E0B80] bg-[#F59E0B33] text-[#FBBF24]" },
  failed: { label: "Failed", className: "border-[#FB2C364D] bg-[#FB2C361A] text-[#FD0053]" },
};

const dateTime = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function formatUntil(value: string | null) {
  if (!value) return "After the first refresh";
  const hours = (new Date(value).getTime() - Date.now()) / 3_600_000;
  if (hours <= 0) return "Due now";
  if (hours < 1) return `In ${Math.ceil(hours * 60)} minutes`;
  if (hours < 48) return `In ${Math.round(hours)} hours`;
  return `In ${Math.round(hours / 24)} days`;
}

function StatusPill({ status }: { status: RefreshStatus }) {
  const style = STATUS_STYLE[status];
  return <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap ${style.className}`}>{style.label}</span>;
}

function InfoCard({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl border-2 border-white/15 bg-black p-5">
      <p className="flex items-center gap-2 text-sm text-gray-400">
        {icon} {label}
      </p>
      <p className="mt-2 text-2xl font-bold text-white">{value}</p>
      {sub && <p className="mt-1 text-sm text-gray-400">{sub}</p>}
    </div>
  );
}

function RunRow({ run }: { run: RefreshRun }) {
  const [open, setOpen] = useState(false);
  const products = run.stats.reduce((sum, s) => sum + (s.products ?? 0), 0);

  return (
    <>
      <tr className="border-t border-white/10">
        <td className="px-5 py-3 whitespace-nowrap text-white">{dateTime.format(new Date(run.startedAt))}</td>
        <td className="px-5 py-3 text-gray-300">{TRIGGER_LABEL[run.trigger] ?? run.trigger}</td>
        <td className="px-5 py-3">
          <StatusPill status={run.status} />
        </td>
        <td className="px-5 py-3 text-gray-300">{run.durationSeconds != null ? `${run.durationSeconds}s` : "—"}</td>
        <td className="px-5 py-3 text-gray-300">{products || "—"}</td>
        <td className="px-5 py-3">
          {run.errorCount === 0 ? (
            <span className="text-gray-500">None</span>
          ) : (
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              className="inline-flex items-center gap-1 text-[#FBBF24] hover:underline"
            >
              {run.errorCount} {run.errorCount === 1 ? "problem" : "problems"}
              <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>
          )}
        </td>
      </tr>
      {open && (
        <tr>
          <td colSpan={6} className="bg-white/[0.03] px-5 py-3">
            <ul className="space-y-1 text-sm">
              {run.errors.map((e, i) => (
                <li key={i} className="text-gray-300">
                  {(e.marketplace || e.category) && (
                    <b className="text-white">
                      {[MARKETPLACE_LABEL[e.marketplace ?? ""] ?? e.marketplace, e.category].filter(Boolean).join(" · ")}:{" "}
                    </b>
                  )}
                  {e.message}
                </li>
              ))}
              {run.errorCount > run.errors.length && <li className="text-gray-500">…and {run.errorCount - run.errors.length} more</li>}
            </ul>
          </td>
        </tr>
      )}
    </>
  );
}

/**
 * Where the product data comes from and when it was last updated. The admin
 * can start an update by hand; the page polls until it is done.
 */
export function RefreshSection() {
  const queryClient = useQueryClient();
  const { data, isLoading, error, refetch } = useRefreshStatus();
  const start = useStartRefresh();

  // When a run finishes, product lists and stats elsewhere are out of date.
  const wasRunning = useRef(false);
  useEffect(() => {
    const running = Boolean(data?.running);
    if (wasRunning.current && !running) {
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    }
    wasRunning.current = running;
  }, [data?.running, queryClient]);

  const running = data?.running;
  const last = data?.lastSuccess;

  return (
    <section className="space-y-6 pt-2">
      <div className="space-y-2 px-1">
        <h2 className="text-2xl font-bold text-white sm:text-[32px]">Product Data</h2>
        <p className="max-w-3xl text-sm text-gray-400">
          TrendBurst collects the best-selling products from Amazon, eBay and Walmart every 48 hours and builds each Top 10 list.
          Here you can see when that last happened and start it by hand.
        </p>
      </div>

      {error ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : isLoading || !data ? (
        <div className="h-64 animate-pulse rounded-2xl bg-white/5" />
      ) : (
        <>
          {data.isDemoData && (
            <div className="flex gap-3 rounded-2xl border border-[#F59E0B80] bg-[#F59E0B1A] p-4 text-sm text-[#FCD34D]">
              <AlertTriangle className="size-5 shrink-0" />
              <p>
                <b>Demo data.</b> Users currently see made-up example products. Real products start once the product data
                API key is added on the server (setting <code className="rounded bg-black/40 px-1">DATA_PROVIDER</code>).
              </p>
            </div>
          )}
          {!data.schedulerOn && (
            <div className="flex gap-3 rounded-2xl border border-white/20 bg-white/5 p-4 text-sm text-gray-300">
              <CalendarClock className="size-5 shrink-0" />
              <p>
                Automatic refresh is switched off on this server. A scheduled job must run{" "}
                <code className="rounded bg-black/40 px-1">npm run refresh</code> every 48 hours.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <InfoCard
              icon={<CheckCircle2 className="size-4 text-[#05DF72]" />}
              label="Last update"
              value={last ? formatTimeAgo(last.startedAt) : "Never"}
              sub={last ? dateTime.format(new Date(last.startedAt)) : "No update has finished yet"}
            />
            <InfoCard
              icon={<CalendarClock className="size-4 text-[#00EAFF]" />}
              label="Next automatic update"
              value={formatUntil(data.nextRefreshAt)}
              sub={data.nextRefreshAt ? dateTime.format(new Date(data.nextRefreshAt)) : undefined}
            />
            <div className="flex flex-col justify-between rounded-2xl border-2 border-[#00EAFF]/50 bg-black p-5">
              <p className="text-sm text-gray-400">Update now</p>
              {running ? (
                <p className="mt-2 flex items-center gap-2 text-lg font-semibold text-[#00EAFF]">
                  <Loader2 className="size-5 animate-spin" /> Updating… started {formatTimeAgo(running.startedAt)}
                </p>
              ) : (
                <p className="mt-2 text-sm text-gray-400">Takes a minute or two. Users keep seeing the old lists until it is done.</p>
              )}
              <button
                type="button"
                onClick={() => start.mutate()}
                disabled={Boolean(running) || start.isPending}
                className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl bg-[#00EAFF] px-4 py-2.5 font-semibold text-black transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw className={`size-4 ${running ? "animate-spin" : ""}`} />
                {running ? "Updating…" : "Refresh now"}
              </button>
            </div>
          </div>

          {last && last.stats.length > 0 && (
            <div className="rounded-2xl border-2 border-white/15 bg-black p-5">
              <h3 className="font-semibold text-white">What the last update found</h3>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {last.stats.map((s) => (
                  <div key={s.marketplace} className="rounded-xl border border-white/10 p-4">
                    <p className="font-semibold text-white">{MARKETPLACE_LABEL[s.marketplace] ?? s.marketplace}</p>
                    <p className="mt-1 text-sm text-gray-300">
                      {s.lists} Top 10 lists · {s.products} products
                    </p>
                    {s.failedLists > 0 ? (
                      <p className="mt-1 flex items-center gap-1 text-sm text-[#FBBF24]">
                        <XCircle className="size-4" /> {s.failedLists} lists failed
                      </p>
                    ) : (
                      <p className="mt-1 flex items-center gap-1 text-sm text-[#05DF72]">
                        <CheckCircle2 className="size-4" /> All lists updated
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border-2 border-white/25 bg-black">
            <h3 className="px-5 pt-5 font-semibold text-white">Recent updates</h3>
            {data.recent.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-gray-400">No updates yet. Press “Refresh now” to run the first one.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="mt-3 w-full min-w-[720px] text-left text-sm">
                  <thead className="bg-[#0B1C1D] text-gray-400">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Started</th>
                      <th className="px-5 py-3 font-semibold">Started by</th>
                      <th className="px-5 py-3 font-semibold">Result</th>
                      <th className="px-5 py-3 font-semibold">Took</th>
                      <th className="px-5 py-3 font-semibold">Products</th>
                      <th className="px-5 py-3 font-semibold">Problems</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recent.map((run) => (
                      <RunRow key={run.id} run={run} />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
