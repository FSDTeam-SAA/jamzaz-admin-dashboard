"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, Loader2, RefreshCw } from "lucide-react";

import { useRefreshStatus } from "@/hooks/useAdmin";
import { formatTimeAgo } from "@/lib/format";

/** One line on the overview: is the product data fresh, and is it real? */
export function DataStatusStrip() {
  const { data } = useRefreshStatus();
  if (!data) return null;

  const failed = data.recent[0] && (data.recent[0].status === "failed" || data.recent[0].status === "partial");

  return (
    <Link
      href="/data-refresh"
      className="flex flex-col gap-2 rounded-2xl border border-white/15 bg-black px-5 py-3 text-sm transition-colors hover:border-[#00EAFF]/60 sm:flex-row sm:items-center sm:gap-5"
    >
      <span className="flex items-center gap-2 text-gray-300">
        {data.running ? <Loader2 className="size-4 animate-spin text-[#00EAFF]" /> : <RefreshCw className="size-4 text-[#00EAFF]" />}
        {data.running ? "Product data is updating now" : <>Product data updated <b className="text-white">{formatTimeAgo(data.lastSuccess?.startedAt)}</b></>}
      </span>
      {data.isDemoData && (
        <span className="flex items-center gap-2 text-[#FCD34D]">
          <AlertTriangle className="size-4" /> Demo data (API key not added yet)
        </span>
      )}
      {failed && (
        <span className="flex items-center gap-2 text-[#FD0053]">
          <AlertTriangle className="size-4" /> Last update had problems
        </span>
      )}
      <span className="flex items-center gap-1 font-medium text-[#00EAFF] sm:ml-auto">
        Details <ArrowRight className="size-4" />
      </span>
    </Link>
  );
}
