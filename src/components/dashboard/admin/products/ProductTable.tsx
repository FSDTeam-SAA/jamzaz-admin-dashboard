"use client";

import { SquarePen } from "lucide-react";

import { formatCurrency, formatTimeAgo } from "@/lib/format";
import type { AdminProductRow } from "@/types/admin.types";

const HEADERS = ["Product Name", "Category", "Platform", "Price", "Rating", "Trend", "Last checked", "Action"];

function price(product: AdminProductRow) {
  return product.price != null ? formatCurrency(product.price, product.currency || "GBP") : "—";
}

/** 0–100 trend score as a small coloured bar. */
function TrendCell({ score }: { score: number }) {
  const color = score >= 75 ? "#05DF72" : score >= 55 ? "#00EAFF" : score >= 35 ? "#FBBF24" : "#828282";
  return (
    <div className="flex items-center gap-2" title={`Trend score ${Math.round(score)} out of 100`}>
      <div className="h-1.5 w-14 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full" style={{ width: `${Math.max(score, 3)}%`, background: color }} />
      </div>
      <span className="text-sm text-white">{Math.round(score)}</span>
    </div>
  );
}

function CategoryChip({ category }: { category: string | null }) {
  if (!category) return <span className="text-xs text-gray-500">Uncategorised</span>;
  return (
    <span className="inline-flex whitespace-nowrap rounded-md border border-[#00EAFF]/80 px-2 py-1.5 text-[11px] font-medium text-[#00EAFF]">
      {category}
    </span>
  );
}

function EditButton({ product, onEdit }: { product: AdminProductRow; onEdit: (product: AdminProductRow) => void }) {
  return (
    <button
      type="button"
      onClick={() => onEdit(product)}
      aria-label={`Edit ${product.name}`}
      className="inline-flex items-center gap-2 rounded-md px-1.5 py-1 text-base font-medium text-[#00EAFF] transition hover:bg-[#00EAFF]/10 sm:text-lg"
    >
      <SquarePen className="size-5" />
      Edit
    </button>
  );
}

interface ProductTableProps {
  products: AdminProductRow[];
  isLoading: boolean;
  onEdit: (product: AdminProductRow) => void;
}

export function ProductTable({ products, isLoading, onEdit }: ProductTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3 p-6" aria-hidden>
        {Array.from({ length: 7 }, (_, index) => (
          <div key={index} className="h-10 animate-pulse rounded-lg bg-white/5" />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return <p className="px-6 py-14 text-center text-sm text-gray-400">No products found.</p>;
  }

  return (
    <>
      {/* Desktop / tablet: table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[980px] text-left">
          <thead className="bg-[#0B1C1D]">
            <tr>
              {HEADERS.map((header, index) => (
                <th
                  key={header}
                  scope="col"
                  className={`whitespace-nowrap px-5 py-6 text-base font-semibold text-gray-400 lg:px-6 ${
                    index === HEADERS.length - 1 ? "text-right" : ""
                  }`}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="[&_tr:first-child_td]:pt-7">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-white/[0.02]">
                <td className="max-w-xs px-5 py-3.5 text-base text-white lg:px-6">
                  <span className="line-clamp-2" title={product.name}>{product.name}</span>
                  {product.isEdited && <span className="mt-1 block text-xs text-[#FBBF24]">Edited by an admin</span>}
                </td>
                <td className="px-5 py-3.5 lg:px-6">
                  <CategoryChip category={product.category} />
                </td>
                <td className="whitespace-nowrap px-5 py-3.5 text-base text-white lg:px-6">{product.platform}</td>
                <td className="whitespace-nowrap px-5 py-3.5 text-white lg:px-6">{price(product)}</td>
                <td className="whitespace-nowrap px-5 py-3.5 text-white lg:px-6">
                  {product.rating != null ? `${product.rating.toFixed(1)} ★` : "—"}
                  {product.reviewCount != null && <span className="block text-xs text-gray-500">{product.reviewCount.toLocaleString("en-GB")} reviews</span>}
                </td>
                <td className="px-5 py-3.5 lg:px-6">
                  <TrendCell score={product.trendScore ?? 0} />
                </td>
                <td className="whitespace-nowrap px-5 py-3.5 text-sm text-gray-300 lg:px-6">{formatTimeAgo(product.lastSeenAt)}</td>
                <td className="px-5 py-3.5 text-right lg:px-6">
                  <EditButton product={product} onEdit={onEdit} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: cards */}
      <ul className="divide-y divide-white/10 md:hidden">
        {products.map((product) => (
          <li key={product.id} className="flex items-center justify-between gap-3 p-4">
            <div className="min-w-0 space-y-2">
              <p className="font-medium text-white">{product.name}</p>
              <div className="flex flex-wrap items-center gap-2">
                <CategoryChip category={product.category} />
                <span className="text-sm text-gray-300">{product.platform}</span>
                <span className="text-sm text-white">{price(product)}</span>
                <TrendCell score={product.trendScore ?? 0} />
              </div>
            </div>
            <EditButton product={product} onEdit={onEdit} />
          </li>
        ))}
      </ul>
    </>
  );
}
