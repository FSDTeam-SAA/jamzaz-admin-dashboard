"use client";

import { FormEvent, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCategories, useUpdateProduct } from "@/hooks/useAdmin";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api";
import type { AdminProductRow } from "@/types/admin.types";

interface EditProductDialogProps {
  product: AdminProductRow;
  onClose: () => void;
}

const FIELD =
  "h-14 w-full rounded-xl border border-white/15 bg-[#0D1A1B] px-5 text-base text-white outline-none transition focus:border-[#00EAFF]/70 focus:ring-2 focus:ring-[#00EAFF]/20";

/** Mounted fresh for each product, so the form state always starts from that product. */
export function EditProductDialog({ product, onClose }: EditProductDialogProps) {
  const [name, setName] = useState(product.name);
  const [category, setCategory] = useState(product.category ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const categories = useCategories();
  const updateProduct = useUpdateProduct();

  // Keep the product's current category selectable even if it is not in the list yet.
  const options = categories.data?.map((item) => item.name) ?? [];
  if (product.category && !options.includes(product.category)) options.unshift(product.category);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) nextErrors.name = "Product name must be at least 2 characters";
    if (!category) nextErrors.category = "Choose a category";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    updateProduct.mutate(
      { id: product.id, name: name.trim(), category },
      {
        onSuccess: onClose,
        onError: (error) => {
          setErrors(getApiFieldErrors(error) ?? {});
          toast.error(getApiErrorMessage(error, "Could not save the product"));
        },
      },
    );
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !updateProduct.isPending && onClose()}>
      <DialogContent className="gap-0 rounded-3xl border-white/10 bg-[#0F0F0F] p-6 text-white sm:max-w-[630px] sm:p-12 [&>button]:right-6 [&>button]:top-6 [&>button]:text-white [&>button]:opacity-100 sm:[&>button]:right-12 sm:[&>button]:top-12">
        <DialogHeader className="text-left">
          <DialogTitle className="text-2xl font-bold text-white sm:text-[28px]">Edit Product</DialogTitle>
          <DialogDescription className="sr-only">Change the product name or category</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6" noValidate>
          <div className="space-y-3">
            <label htmlFor="product-name" className="text-lg text-gray-400 sm:text-xl">
              Product Name
            </label>
            <input
              id="product-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={FIELD}
              aria-invalid={Boolean(errors.name)}
              autoFocus
            />
            {errors.name && <p className="text-sm text-red-400">{errors.name}</p>}
          </div>

          <div className="space-y-3">
            <label htmlFor="product-category" className="text-lg text-gray-400 sm:text-xl">
              Category
            </label>
            <Select value={category} onValueChange={setCategory} disabled={categories.isLoading}>
              <SelectTrigger
                id="product-category"
                aria-invalid={Boolean(errors.category)}
                className="h-14 data-[size=default]:h-14 w-full rounded-xl border-white/15 bg-[#0D1A1B] px-5 text-base text-white dark:bg-[#0D1A1B] dark:hover:bg-[#0D1A1B] [&_svg]:size-6 [&_svg]:text-gray-300 [&_svg]:opacity-100"
              >
                <SelectValue placeholder={categories.isLoading ? "Loading categories…" : "Select category"} />
              </SelectTrigger>
              <SelectContent position="popper" sideOffset={6} className="max-h-72 border-white/10 bg-[#0D1A1B] text-white">
                {options.map((option) => (
                  <SelectItem key={option} value={option} className="py-2 text-base text-white focus:bg-white/10">
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category && <p className="text-sm text-red-400">{errors.category}</p>}
          </div>

          <div className="space-y-3">
            <label htmlFor="product-platform" className="text-lg text-gray-400 sm:text-xl">
              Platform
            </label>
            <input
              id="product-platform"
              value={product.platform}
              readOnly
              title="The platform comes from the marketplace data and cannot be changed"
              className={`${FIELD} cursor-default text-white/90 focus:border-white/15 focus:ring-0`}
            />
          </div>

          <div className="flex justify-end gap-4 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={updateProduct.isPending}
              className="h-11 min-w-28 rounded-lg border border-[#FF2D2D] px-6 text-base font-semibold text-[#FF2D2D] transition hover:bg-[#FF2D2D]/10 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateProduct.isPending}
              className="flex h-11 min-w-28 items-center justify-center gap-2 rounded-lg bg-[#00FF41] px-6 text-base font-semibold text-black transition hover:brightness-110 disabled:opacity-60"
            >
              {updateProduct.isPending && <Loader2 className="size-4 animate-spin" />}
              Save
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
