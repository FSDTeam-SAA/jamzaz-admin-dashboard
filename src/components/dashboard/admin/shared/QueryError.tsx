"use client";

import { AlertTriangle } from "lucide-react";

import { getApiErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";

interface QueryErrorProps {
  error: unknown;
  onRetry?: () => void;
  className?: string;
}

/** Inline error state for a failed admin query, with a retry button. */
export function QueryError({ error, onRetry, className }: QueryErrorProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 px-6 py-10 text-center",
        className,
      )}
    >
      <AlertTriangle className="size-6 text-red-400" />
      <p className="text-sm text-gray-300">{getApiErrorMessage(error, "Could not load this data.")}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="text-sm font-medium text-[#00EAFF] hover:underline">
          Try again
        </button>
      )}
    </div>
  );
}
