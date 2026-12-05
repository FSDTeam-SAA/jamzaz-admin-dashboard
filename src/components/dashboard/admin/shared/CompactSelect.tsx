"use client";

import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface CompactSelectProps<T extends string> {
  value: T;
  options: { label: string; value: T }[];
  onChange: (value: T) => void;
  /** Text shown in the trigger; defaults to the selected option's label. */
  display?: string;
  ariaLabel: string;
  className?: string;
}

/** Small grey dropdown used in chart / card headers ("Sort By: Last 7 days ▾"). */
export function CompactSelect<T extends string>({
  value,
  options,
  onChange,
  display,
  ariaLabel,
  className,
}: CompactSelectProps<T>) {
  const selected = options.find((option) => option.value === value);

  return (
    <Select value={value} onValueChange={(next) => onChange(next as T)}>
      <SelectTrigger
        aria-label={ariaLabel}
        size="sm"
        className={cn(
          "h-9 data-[size=sm]:h-9 gap-1.5 rounded-lg border-0 bg-white/10 px-3 text-xs font-medium text-gray-200 sm:text-sm",
          "dark:bg-white/10 dark:hover:bg-white/15 [&_svg]:text-gray-300 [&_svg]:opacity-100",
          className,
        )}
      >
        <span className="truncate">{display ?? selected?.label}</span>
      </SelectTrigger>
      <SelectContent position="popper" align="end" sideOffset={6} className="border-white/10 bg-[#111826] text-white">
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value} className="text-xs text-gray-200 sm:text-sm">
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
