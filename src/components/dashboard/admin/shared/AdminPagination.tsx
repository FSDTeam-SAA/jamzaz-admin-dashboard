"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { getPageRange } from "@/components/shared/SearchParamsPagination";
import { cn } from "@/lib/utils";
import type { Pagination } from "@/types/api.types";

interface AdminPaginationProps {
  pagination: Pagination;
  /** "range" → "Showing 1 to 5 of 24 results" · "page" → "Page 1 of 2" */
  summary?: "range" | "page";
  className?: string;
}

/** Numbered pagination bound to ?page=, styled like the admin designs. */
export function AdminPagination({ pagination, summary = "range", className }: AdminPaginationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { page, pages, total, limit } = pagination;

  function goTo(target: number) {
    if (target < 1 || target > pages || target === page) return;
    const params = new URLSearchParams(searchParams.toString());
    if (target === 1) params.delete("page");
    else params.set("page", String(target));
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  const text = summary === "range" ? `Showing ${from} to ${to} of ${total} results` : `Page ${page} of ${pages}`;

  const box =
    "flex size-9 items-center justify-center rounded-md border text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-40";

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-between gap-4 px-4 py-4 sm:flex-row sm:px-6",
        className,
      )}
    >
      <p className="text-sm text-gray-400">{text}</p>

      {pages > 1 && (
        <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => goTo(page - 1)}
            disabled={page === 1}
            aria-label="Previous page"
            className={cn(box, "border-white/20 text-[#00EAFF] hover:border-[#00EAFF]/60")}
          >
            <ChevronLeft className="size-4" />
          </button>

          {getPageRange(page, pages, 1).map((item, index) =>
            item === "ellipsis" ? (
              <span key={`ellipsis-${index}`} className="px-1 text-gray-500">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => goTo(item)}
                aria-current={item === page ? "page" : undefined}
                className={cn(
                  box,
                  item === page
                    ? "border-[#00EAFF] bg-[#00EAFF]/10 text-[#00EAFF] shadow-[0_0_10px_rgba(0,234,255,0.45)]"
                    : "border-white/20 text-gray-300 hover:border-white/40 hover:text-white",
                )}
              >
                {item}
              </button>
            ),
          )}

          <button
            type="button"
            onClick={() => goTo(page + 1)}
            disabled={page === pages}
            aria-label="Next page"
            className={cn(box, "border-white/20 text-[#00EAFF] hover:border-[#00EAFF]/60")}
          >
            <ChevronRight className="size-4" />
          </button>
        </nav>
      )}
    </div>
  );
}
