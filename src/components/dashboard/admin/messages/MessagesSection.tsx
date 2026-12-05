"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, ChevronDown, Mail, Phone, Reply, Trash2 } from "lucide-react";

import { AdminPagination } from "@/components/dashboard/admin/shared/AdminPagination";
import { AdminSelectFilter, type AdminSelectOption } from "@/components/dashboard/admin/shared/AdminSelectFilter";
import { ClearFiltersButton } from "@/components/dashboard/admin/shared/ClearFiltersButton";
import { ConfirmDialog } from "@/components/dashboard/admin/shared/ConfirmDialog";
import { QueryError } from "@/components/dashboard/admin/shared/QueryError";
import { SearchParamsInput } from "@/components/shared/SearchParamsInput";
import { useContactMessages, useDeleteMessage, useSetMessageStatus } from "@/hooks/useAdmin";
import { formatTimeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ContactMessage, ContactStatus } from "@/types/admin.types";

const PAGE_SIZE = 10;

const STATUS_OPTIONS: AdminSelectOption[] = [
  { label: "All", value: "all" },
  { label: "New", value: "new" },
  { label: "Read", value: "read" },
  { label: "Replied", value: "replied" },
];

const STATUS_STYLE: Record<ContactStatus, string> = {
  new: "border-[#00D3F380] bg-[#00D3F333] text-[#00D3F3]",
  read: "border-white/20 bg-white/5 text-gray-300",
  replied: "border-[#00C95080] bg-[#00C95033] text-[#05DF72]",
};

const dateTime = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

function MessageRow({ message, onDelete }: { message: ContactMessage; onDelete: (m: ContactMessage) => void }) {
  const [open, setOpen] = useState(false);
  const setStatus = useSetMessageStatus();
  const isNew = message.status === "new";

  function toggle() {
    setOpen((o) => !o);
    // Opening a new message marks it as read.
    if (!open && isNew) setStatus.mutate({ id: message.id, status: "read" });
  }

  const replyHref = `mailto:${message.email}?subject=${encodeURIComponent("Re: your message to TrendBurst")}&body=${encodeURIComponent(
    `\n\n---\nOn ${dateTime.format(new Date(message.createdAt))} you wrote:\n${message.message}`,
  )}`;

  return (
    <li className={cn("border-t border-white/10 first:border-t-0", isNew && "bg-[#00EAFF]/[0.03]")}>
      <button type="button" onClick={toggle} aria-expanded={open} className="flex w-full items-start gap-3 px-4 py-4 text-left hover:bg-white/[0.03] sm:px-6">
        <span className={cn("mt-2 size-2 shrink-0 rounded-full", isNew ? "bg-[#00EAFF]" : "bg-transparent")} aria-hidden />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className={cn("text-white", isNew ? "font-bold" : "font-medium")}>{message.name}</span>
            <span className="truncate text-sm text-gray-400">{message.email}</span>
            <span className={cn("rounded-full border px-2 py-0.5 text-xs font-semibold capitalize", STATUS_STYLE[message.status])}>{message.status}</span>
          </div>
          {open ? (
            <p className="mt-1 text-xs text-gray-500">Sent {dateTime.format(new Date(message.createdAt))}</p>
          ) : (
            <p className="mt-1 line-clamp-1 text-sm text-gray-300">{message.message}</p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2 text-xs text-gray-500">
          <time dateTime={message.createdAt} title={dateTime.format(new Date(message.createdAt))}>
            {formatTimeAgo(message.createdAt)}
          </time>
          <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
        </div>
      </button>

      {open && (
        <div className="space-y-4 px-4 pb-5 pl-9 sm:px-6 sm:pl-11">
          <p className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed whitespace-pre-line text-gray-200">{message.message}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-400">
            <span className="inline-flex items-center gap-1.5">
              <Mail className="size-4" /> {message.email}
            </span>
            {message.phone && (
              <a href={`tel:${message.phone}`} className="inline-flex items-center gap-1.5 hover:text-white">
                <Phone className="size-4" /> {message.phone}
              </a>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={replyHref}
              onClick={() => message.status !== "replied" && setStatus.mutate({ id: message.id, status: "replied" })}
              className="inline-flex items-center gap-2 rounded-xl bg-[#00EAFF] px-4 py-2 text-sm font-semibold text-black hover:opacity-90"
            >
              <Reply className="size-4" /> Reply by email
            </a>
            {message.status !== "replied" && (
              <button
                type="button"
                onClick={() => setStatus.mutate({ id: message.id, status: "replied" })}
                disabled={setStatus.isPending}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2 text-sm font-semibold text-white hover:bg-white/5 disabled:opacity-50"
              >
                <Check className="size-4" /> Mark as replied
              </button>
            )}
            {message.status !== "new" && (
              <button
                type="button"
                onClick={() => setStatus.mutate({ id: message.id, status: "new" })}
                disabled={setStatus.isPending}
                className="rounded-xl border border-white/20 px-4 py-2 text-sm font-semibold text-gray-300 hover:bg-white/5 disabled:opacity-50"
              >
                Mark as new
              </button>
            )}
            <button
              type="button"
              onClick={() => onDelete(message)}
              className="ml-auto inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-[#FD0053] hover:bg-[#FD0053]/10"
            >
              <Trash2 className="size-4" /> Delete
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

/** Messages sent from the website's Contact page. New ones appear live. */
export function MessagesSection() {
  const searchParams = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;
  const search = searchParams.get("search") ?? "";
  const status = (searchParams.get("status") as ContactStatus | null) ?? undefined;
  const { data, isLoading, isFetching, error, refetch } = useContactMessages({ page, limit: PAGE_SIZE, search, status });
  const remove = useDeleteMessage();
  const [toDelete, setToDelete] = useState<ContactMessage | null>(null);
  const unread = data?.pagination.unread ?? 0;

  return (
    <section className="space-y-5 pt-2">
      <div className="space-y-2 px-1">
        <h2 className="flex flex-wrap items-center gap-3 text-2xl font-bold text-white sm:text-[32px]">
          Messages
          {unread > 0 && <span className="rounded-full bg-[#00EAFF] px-3 py-1 text-sm font-bold text-black">{unread} new</span>}
        </h2>
        <p className="max-w-3xl text-sm text-gray-400">
          What visitors sent from the Contact page. Click a message to read it; new ones show up here straight away.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <SearchParamsInput
          paramName="search"
          placeholder="Search name, email or text..."
          containerClassName="sm:max-w-md lg:max-w-[450px]"
          className="h-11 rounded-xl border-[#00EAFF]/30 bg-[#0B1A1C] pl-11 pr-4 text-sm text-white dark:bg-[#0B1A1C]"
          searchIconPosition="left"
        />
        <AdminSelectFilter label="Show:" paramName="status" options={STATUS_OPTIONS} />
        <ClearFiltersButton params={["search", "status"]} />
      </div>

      {error ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : (
        <div className={cn("overflow-hidden rounded-2xl border-2 border-white/15 bg-black transition-opacity", isFetching && !isLoading && "opacity-70")}>
          {isLoading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 5 }, (_, i) => (
                <div key={i} className="h-14 animate-pulse rounded-lg bg-white/5" />
              ))}
            </div>
          ) : !data || data.data.length === 0 ? (
            <p className="px-6 py-14 text-center text-sm text-gray-400">
              {search || status ? "No messages match these filters." : "No messages yet. They appear here when someone uses the Contact page."}
            </p>
          ) : (
            <ul>
              {data.data.map((message) => (
                <MessageRow key={message.id} message={message} onDelete={setToDelete} />
              ))}
            </ul>
          )}
          {data && data.pagination.total > 0 && <AdminPagination pagination={data.pagination} summary="range" className="border-t border-white/10" />}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this message?"
        description={`The message from ${toDelete?.name ?? "this visitor"} is removed for good.`}
        confirmLabel="Delete"
        isPending={remove.isPending}
        onOpenChange={(open) => !open && setToDelete(null)}
        onConfirm={() => toDelete && remove.mutate(toDelete.id, { onSettled: () => setToDelete(null) })}
      />
    </section>
  );
}
