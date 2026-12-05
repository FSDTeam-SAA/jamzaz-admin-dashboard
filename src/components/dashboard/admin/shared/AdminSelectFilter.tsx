"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface AdminSelectOption {
  label: string;
  value: string;
}

interface AdminSelectFilterProps {
  /** Shown before the value, e.g. "Plan:" */
  label: string;
  paramName: string;
  options: AdminSelectOption[];
  /** The "no filter" value; removed from the URL instead of written. */
  defaultValue?: string;
  className?: string;
}

/** "Plan: All Plans ▾" dropdown bound to a URL search param (resets ?page). */
export function AdminSelectFilter({
  label,
  paramName,
  options,
  defaultValue = "all",
  className,
}: AdminSelectFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const active = searchParams.get(paramName) ?? defaultValue;
  const activeLabel = options.find((option) => option.value === active)?.label ?? options[0]?.label;

  function handleChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === defaultValue) params.delete(paramName);
    else params.set(paramName, value);
    params.delete("page");
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <Select value={active} onValueChange={handleChange}>
      <SelectTrigger
        aria-label={`${label} ${activeLabel}`}
        className={cn(
          "h-11 data-[size=default]:h-11 w-full gap-2 rounded-xl border border-[#AF28F9]/60 bg-[#0D1420] px-4 text-sm text-white sm:w-auto sm:min-w-44",
          "dark:bg-[#0D1420] dark:hover:bg-[#0D1420] hover:border-[#DF11EE] focus-visible:ring-[#DF11EE]/30 [&_svg]:text-white [&_svg]:opacity-90",
          className,
        )}
      >
        <span className="truncate">
          <span className="font-medium text-white">{label}</span>{" "}
          <span className="text-[#DF11EE]">{activeLabel}</span>
        </span>
      </SelectTrigger>
      <SelectContent
        position="popper"
        sideOffset={6}
        className="min-w-44 rounded-xl border border-[#00EAFF]/50 bg-[#10141A] p-1 text-white shadow-[0_0_18px_rgba(0,234,255,0.15)]"
      >
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            className={cn(
              "cursor-pointer rounded-md px-3 py-2 text-sm text-white",
              "focus:bg-[#DF11EE]/80 focus:text-white data-highlighted:bg-[#DF11EE]/80 data-highlighted:text-white",
              option.value === active && "bg-[#DF11EE] text-white",
            )}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
