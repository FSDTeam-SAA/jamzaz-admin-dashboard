"use client";

import { FormEvent, useState } from "react";
import { Check, Info, Pencil, Plus, X } from "lucide-react";
import { toast } from "sonner";

import { QueryError } from "@/components/dashboard/admin/shared/QueryError";
import { useCategories, useCreateCategory, useUpdateCategory } from "@/hooks/useAdmin";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api";
import type { Category } from "@/types/admin.types";

function ShownSwitch({ category }: { category: Category }) {
  const update = useUpdateCategory();
  const on = category.active;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={`Show ${category.name} to users`}
      disabled={update.isPending}
      onClick={() =>
        update.mutate({ id: category.id, active: !on }, { onError: (error) => toast.error(getApiErrorMessage(error)) })
      }
      className="inline-flex items-center gap-3 disabled:opacity-50"
    >
      <span className={`relative h-6 w-11 rounded-full transition-colors ${on ? "bg-[#05DF72]" : "bg-white/20"}`}>
        <span className={`absolute top-0.5 size-5 rounded-full bg-white transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
      </span>
      <span className={`text-sm ${on ? "text-[#05DF72]" : "text-gray-400"}`}>{on ? "Shown" : "Hidden"}</span>
    </button>
  );
}

function NameCell({ category }: { category: Category }) {
  const update = useUpdateCategory();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(category.name);
  const [error, setError] = useState<string | null>(null);

  function save(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || trimmed === category.name) {
      setEditing(false);
      return;
    }
    update.mutate(
      { id: category.id, name: trimmed },
      {
        onSuccess: () => {
          setEditing(false);
          setError(null);
        },
        onError: (e) => setError(getApiFieldErrors(e)?.name ?? getApiErrorMessage(e)),
      },
    );
  }

  if (!editing) {
    return (
      <div className="flex items-center gap-3">
        <span className="font-medium text-white">{category.name}</span>
        <button
          type="button"
          onClick={() => {
            setName(category.name);
            setEditing(true);
          }}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-sm text-[#00EAFF] hover:bg-[#00EAFF]/10"
          aria-label={`Rename ${category.name}`}
        >
          <Pencil className="size-4" /> Rename
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={save} className="space-y-1">
      <div className="flex items-center gap-2">
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          aria-label="New category name"
          className="w-56 rounded-lg border border-white/20 bg-[#0B1C1D] px-3 py-1.5 text-white outline-none focus:border-[#00EAFF]"
        />
        <button type="submit" disabled={update.isPending} className="rounded-lg bg-[#00EAFF] p-1.5 text-black disabled:opacity-50" aria-label="Save name">
          <Check className="size-4" />
        </button>
        <button type="button" onClick={() => setEditing(false)} className="rounded-lg border border-white/20 p-1.5 text-gray-300" aria-label="Cancel">
          <X className="size-4" />
        </button>
      </div>
      {error && <p className="text-xs text-[#FD0053]">{error}</p>}
    </form>
  );
}

function AddCategory() {
  const create = useCreateCategory();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    create.mutate(trimmed, {
      onSuccess: () => {
        setName("");
        setError(null);
      },
      onError: (e) => setError(getApiFieldErrors(e)?.name ?? getApiErrorMessage(e)),
    });
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border-2 border-white/15 bg-black p-5">
      <label htmlFor="new-category" className="font-semibold text-white">
        Add a category
      </label>
      <p className="text-sm text-gray-400">It gets its own Top 10 on Amazon, eBay and Walmart from the next update.</p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          id="new-category"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          placeholder="e.g. Baby Products"
          className="flex-1 rounded-xl border border-white/20 bg-[#0B1C1D] px-4 py-2.5 text-white outline-none placeholder:text-gray-500 focus:border-[#00EAFF]"
        />
        <button
          type="submit"
          disabled={create.isPending || !name.trim()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#00EAFF] px-5 py-2.5 font-semibold text-black disabled:opacity-50"
        >
          <Plus className="size-4" /> Add category
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-[#FD0053]">{error}</p>}
    </form>
  );
}

/** Product categories: each one is a Top 10 list per marketplace (Add-on plan). */
export function CategoriesSection() {
  const { data, isLoading, error, refetch } = useCategories();

  return (
    <section className="space-y-6 pt-2">
      <div className="space-y-2 px-1">
        <h2 className="text-2xl font-bold text-white sm:text-[32px]">Categories</h2>
        <p className="max-w-3xl text-sm text-gray-400">
          Each category has its own Top 10 list on every marketplace. Users on the Add-on plan can pick them.
        </p>
      </div>

      <AddCategory />

      <p className="flex items-start gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-gray-300">
        <Info className="mt-0.5 size-4 shrink-0 text-[#00EAFF]" />
        <span>
          <b>Hidden</b> categories are not shown to users and are skipped in the next update. <b>Renaming</b> keeps the
          existing lists and moves the products with it.
        </span>
      </p>

      {error ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : (
        <div className="overflow-hidden rounded-2xl border-2 border-white/25 bg-black">
          {isLoading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="h-10 animate-pulse rounded-lg bg-white/5" />
              ))}
            </div>
          ) : !data || data.length === 0 ? (
            <p className="px-6 py-14 text-center text-sm text-gray-400">No categories yet. Add the first one above.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left">
                <thead className="bg-[#0B1C1D] text-gray-400">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Category</th>
                    <th className="px-6 py-4 font-semibold">Shown to users</th>
                    <th className="px-6 py-4 font-semibold">Products</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((category) => (
                    <tr key={category.id} className="border-t border-white/10">
                      <td className="px-6 py-3">
                        <NameCell key={category.name} category={category} />
                      </td>
                      <td className="px-6 py-3">
                        <ShownSwitch category={category} />
                      </td>
                      <td className="px-6 py-3 text-gray-300">{category.productCount ?? 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
