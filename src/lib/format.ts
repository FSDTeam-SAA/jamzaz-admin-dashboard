/**
 * Display formatting (en-GB, GBP).
 */

const currencyFormatters = new Map<string, Intl.NumberFormat>();

function currencyFormatter(currency: string, fractionDigits: number) {
  const key = `${currency}-${fractionDigits}`;
  if (!currencyFormatters.has(key)) {
    currencyFormatters.set(
      key,
      new Intl.NumberFormat("en-GB", {
        style: "currency",
        currency,
        minimumFractionDigits: fractionDigits,
        maximumFractionDigits: fractionDigits,
      }),
    );
  }
  return currencyFormatters.get(key)!;
}

/** £24.98 for small amounts, £15,000 once pennies stop mattering. */
export function formatCurrency(value: number, currency = "GBP") {
  return currencyFormatter(currency, Math.abs(value) >= 1000 ? 0 : 2).format(value);
}

const compactCurrency = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  notation: "compact",
  maximumFractionDigits: 1,
});

/** £1.5K — for chart axes. */
export function formatCompactCurrency(value: number) {
  return compactCurrency.format(value);
}

const numberFormatter = new Intl.NumberFormat("en-GB");

export function formatNumber(value: number) {
  return numberFormatter.format(value);
}

/** "2024-01-15" — the date format used in the admin tables. */
export function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toISOString().slice(0, 10);
}

const UNITS: [Intl.RelativeTimeFormatUnit, number, string][] = [
  ["year", 365 * 24 * 3600, "y"],
  ["month", 30 * 24 * 3600, "mo"],
  ["week", 7 * 24 * 3600, "w"],
  ["day", 24 * 3600, "d"],
  ["hour", 3600, "h"],
  ["minute", 60, "m"],
];

const relativeFormatter = new Intl.RelativeTimeFormat("en-GB", { numeric: "always" });

/** "5 hours ago" (long) or "5h Ago" (short). */
export function formatTimeAgo(value: string | null | undefined, style: "long" | "short" = "long") {
  if (!value) return "Never";
  const seconds = Math.max(0, (Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return "Just now";

  for (const [unit, size, short] of UNITS) {
    if (seconds >= size) {
      const amount = Math.floor(seconds / size);
      return style === "short" ? `${amount}${short} Ago` : relativeFormatter.format(-amount, unit);
    }
  }
  return "Just now";
}

export function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
