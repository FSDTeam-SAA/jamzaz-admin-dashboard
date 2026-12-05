"use client";

import { FormEvent, Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, Menu, Search } from "lucide-react";

import { ADMIN_NAV_GROUPS, ADMIN_SEARCHABLE_PATHS } from "./AdminNavItem";
import { LiveBadge } from "./RealtimeProvider";
import { HEADER_GRADIENT_STOPS, toCssGradient } from "./chart-gradients";

export interface AdminHeaderProps {
  onOpenMobileMenu?: () => void;
}

/**
 * On pages with a table (users / products / subscriptions) typing filters that
 * table via ?search=. Elsewhere, pressing Enter opens Users with that search.
 */
function HeaderSearch({ page }: { page: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isSearchablePage = ADMIN_SEARCHABLE_PATHS.includes(pathname);
  const urlValue = isSearchablePage ? (searchParams.get("search") ?? "") : "";

  const [value, setValue] = useState(urlValue);
  const [syncedUrlValue, setSyncedUrlValue] = useState(urlValue);

  // Follow the URL (back/forward, page change, the page's own search box).
  // Adjusted during render rather than in an effect, as React recommends.
  if (urlValue !== syncedUrlValue) {
    setSyncedUrlValue(urlValue);
    setValue(urlValue);
  }

  useEffect(() => {
    if (!isSearchablePage || value === urlValue) return;
    const timeout = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (value.trim()) params.set("search", value.trim());
      else params.delete("search");
      params.delete("page");
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname);
    }, 400);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isSearchablePage && value.trim()) {
      router.push(`/users?search=${encodeURIComponent(value.trim())}`);
    }
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="relative order-last w-full sm:order-none sm:w-72 lg:w-80"
    >
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={isSearchablePage ? `Search ${page.toLowerCase()}...` : "Search users..."}
        aria-label="Search"
        className="h-10 w-full rounded-xl border border-white/10 bg-white/5 pl-10 pr-4 text-sm text-white placeholder:text-gray-500 outline-none transition focus:border-[#00EAFF]/50 focus:bg-white/[0.07] focus:ring-2 focus:ring-[#00EAFF]/15"
      />
    </form>
  );
}

/** Finds the sidebar group and page for the current address, e.g. Website › Messages. */
function usePageLocation() {
  const pathname = usePathname();
  for (const group of ADMIN_NAV_GROUPS) {
    const item = group.items.find((i) => pathname === i.href || pathname.startsWith(`${i.href}/`));
    if (item) return { group: group.title, page: item.label };
  }
  return { group: undefined, page: "Dashboard" };
}

export function AdminHeader({ onOpenMobileMenu }: AdminHeaderProps) {
  const { group, page } = usePageLocation();
  const headerRef = useRef<HTMLElement>(null);

  // Shares the header height (it grows on phones) so sticky bars can sit just below it.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() => root.style.setProperty("--admin-header-h", `${el.offsetHeight}px`));
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--admin-header-h");
    };
  }, []);

  return (
    <header ref={headerRef} className="sticky top-0 z-30 border-b border-white/10 bg-[#0D181B]/85 backdrop-blur-md">
      {/* Thin brand line instead of a big colour banner */}
      <div aria-hidden className="h-0.5 w-full opacity-80" style={{ background: toCssGradient(HEADER_GRADIENT_STOPS, "90deg") }} />

      <div className="flex flex-wrap items-center gap-3 px-4 py-3 sm:flex-nowrap sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white hover:bg-white/10 lg:hidden"
        >
          <Menu className="size-5" />
        </button>

        <nav aria-label="You are here" className="flex min-w-0 flex-1 items-center gap-1.5 text-sm">
          {group && (
            <>
              <span className="hidden text-gray-500 sm:inline">{group}</span>
              <ChevronRight className="hidden size-4 shrink-0 text-gray-600 sm:block" aria-hidden />
            </>
          )}
          <span className="truncate font-semibold text-white" aria-current="page">
            {page}
          </span>
        </nav>

        <LiveBadge />

        <Suspense fallback={<div className="order-last h-10 w-full rounded-xl bg-white/5 sm:order-none sm:w-72 lg:w-80" />}>
          <HeaderSearch page={page} />
        </Suspense>
      </div>
    </header>
  );
}
