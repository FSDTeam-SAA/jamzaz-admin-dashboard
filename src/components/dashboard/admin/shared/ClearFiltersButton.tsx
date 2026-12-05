"use client";

import { X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/** "Clear filters" link, shown only while one of `params` is in the URL. */
export function ClearFiltersButton({ params }: { params: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  if (!params.some((name) => searchParams.has(name))) return null;

  function clear() {
    const next = new URLSearchParams(searchParams.toString());
    for (const name of [...params, "page"]) next.delete(name);
    const query = next.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <button
      type="button"
      onClick={clear}
      className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-medium text-gray-300 hover:bg-white/5 hover:text-white"
    >
      <X className="size-4" /> Clear filters
    </button>
  );
}
