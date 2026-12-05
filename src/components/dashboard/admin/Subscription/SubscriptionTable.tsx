"use client";

import { StatusBadge } from "@/components/shared/status-badge";
import { ActionButton } from "@/components/shared/table-action-button";
import { capitalize, formatDate } from "@/lib/format";
import type { AdminSubscriptionRow, SubscriptionStatus } from "@/types/admin.types";

const HEADERS = ["User", "Email", "Plan", "Billing Cycle", "Status", "Start Date", "End Date", "Actions"];
const BORDER = "border-[#006577]";

const BADGE_STATUS: Record<SubscriptionStatus, "active" | "trial" | "cancelled" | "expired"> = {
  active: "active",
  trialing: "trial",
  cancelled: "cancelled",
  expired: "expired",
};

/** Block / unblock is decided later (with Stripe), so the buttons are shown but disabled. */
function SubscriptionAction({ row }: { row: AdminSubscriptionRow }) {
  const isLive = row.status === "active" || row.status === "trialing";
  return (
    <ActionButton
      variant={isLive ? "block" : "unblock"}
      label={`${isLive ? "Block" : "Unblock"} subscription — coming soon`}
      disabled
    />
  );
}

interface SubscriptionTableProps {
  rows: AdminSubscriptionRow[];
  isLoading: boolean;
}

export function SubscriptionTable({ rows, isLoading }: SubscriptionTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3 p-5" aria-hidden>
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="h-12 animate-pulse rounded-lg bg-white/5" />
        ))}
      </div>
    );
  }

  if (rows.length === 0) {
    return <p className="px-6 py-14 text-center text-sm text-gray-400">No subscriptions found.</p>;
  }

  return (
    <>
      {/* Desktop / tablet: table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[960px] text-left">
          <thead className={`border-b ${BORDER} bg-black/30`}>
            <tr>
              {HEADERS.map((header) => (
                <th
                  key={header}
                  scope="col"
                  className="whitespace-nowrap px-5 py-6 text-[15px] font-semibold text-[#00D3F3] first:pl-6 last:text-center"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className={`border-b ${BORDER} last:border-0 hover:bg-white/[0.02]`}>
                <td className="whitespace-nowrap px-5 py-6 pl-6 text-sm text-white">{row.name}</td>
                <td className="whitespace-nowrap px-5 py-6 text-sm text-gray-300">{row.email ?? "—"}</td>
                <td className="px-5 py-6 text-sm font-medium text-[#3B9EFF]">{row.planLabel}</td>
                <td className="whitespace-nowrap px-5 py-6 text-[15px] text-gray-200">{capitalize(row.billingCycle)}</td>
                <td className="px-5 py-6">
                  <StatusBadge status={BADGE_STATUS[row.status]} />
                </td>
                <td className="whitespace-nowrap px-5 py-6 text-[15px] text-gray-200">{formatDate(row.startDate)}</td>
                <td className="whitespace-nowrap px-5 py-6 text-[15px] text-gray-200">{formatDate(row.endDate)}</td>
                <td className="px-5 py-6 text-center">
                  <SubscriptionAction row={row} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: cards */}
      <ul className={`divide-y ${BORDER} md:hidden`}>
        {rows.map((row) => (
          <li key={row.id} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold text-white">{row.name}</p>
                <p className="truncate text-xs text-gray-400">{row.email ?? "—"}</p>
              </div>
              <StatusBadge status={BADGE_STATUS[row.status]} />
            </div>
            <dl className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <dt className="text-gray-500">Plan</dt>
                <dd className="font-medium text-[#3B9EFF]">{row.planLabel}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Billing</dt>
                <dd className="text-gray-200">{capitalize(row.billingCycle)}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Start</dt>
                <dd className="text-gray-200">{formatDate(row.startDate)}</dd>
              </div>
              <div>
                <dt className="text-gray-500">End</dt>
                <dd className="text-gray-200">{formatDate(row.endDate)}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
