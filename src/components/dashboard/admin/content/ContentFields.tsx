"use client";

/**
 * Small form pieces for the About page and FAQ editors: text boxes, and lists
 * where items can be added, removed and moved up or down.
 */

import { ReactNode, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Loader2, Plus, RotateCcw, Save, Trash2 } from "lucide-react";

import { ConfirmDialog } from "@/components/dashboard/admin/shared/ConfirmDialog";

const inputClass =
  "w-full rounded-xl border border-white/20 bg-[#0B1C1D] px-4 py-2.5 text-white outline-none placeholder:text-gray-500 focus:border-[#00EAFF]";

export function TextField({
  label,
  hint,
  value,
  onChange,
  maxLength,
  multiline,
  rows = 3,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  multiline?: boolean;
  rows?: number;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-semibold text-white">
        {label} {hint && <span className="font-normal text-gray-400">({hint})</span>}
      </span>
      {multiline ? (
        <textarea value={value} maxLength={maxLength} rows={rows} onChange={(e) => onChange(e.target.value)} className={`${inputClass} resize-y`} />
      ) : (
        <input value={value} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} className={inputClass} />
      )}
      {maxLength >= 200 && <span className="block text-right text-xs text-gray-500">{value.length}/{maxLength}</span>}
    </label>
  );
}

/** "Who" + "We Are": the second part is shown in colour on the website. */
export function HeadingFields({
  title,
  highlight,
  onChange,
}: {
  title: string;
  highlight: string;
  onChange: (next: { title: string; highlight: string }) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField label="Heading" value={title} maxLength={60} onChange={(v) => onChange({ title: v, highlight })} />
      <TextField label="Coloured words" hint="after the heading" value={highlight} maxLength={40} onChange={(v) => onChange({ title, highlight: v })} />
    </div>
  );
}

function move<T>(items: T[], from: number, to: number) {
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function ItemShell({
  index,
  count,
  min,
  label,
  onMove,
  onRemove,
  children,
}: {
  index: number;
  count: number;
  min: number;
  label: string;
  onMove: (to: number) => void;
  onRemove: () => void;
  children: ReactNode;
}) {
  const icon = "rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <li className="rounded-xl border border-white/10 bg-white/[0.02] p-3 sm:p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold tracking-wider text-gray-400 uppercase">
          {label} {index + 1}
        </span>
        <div className="flex items-center gap-1">
          <button type="button" className={icon} onClick={() => onMove(index - 1)} disabled={index === 0} aria-label="Move up">
            <ArrowUp className="size-4" />
          </button>
          <button type="button" className={icon} onClick={() => onMove(index + 1)} disabled={index === count - 1} aria-label="Move down">
            <ArrowDown className="size-4" />
          </button>
          <button
            type="button"
            className={`${icon} hover:text-[#FD0053]`}
            onClick={onRemove}
            disabled={count <= min}
            aria-label={`Remove ${label.toLowerCase()} ${index + 1}`}
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>
      {children}
    </li>
  );
}

function AddButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[#00EAFF]/50 px-4 py-2.5 text-sm font-semibold text-[#00EAFF] hover:bg-[#00EAFF]/10 disabled:opacity-40"
    >
      <Plus className="size-4" /> Add {label.toLowerCase()}
    </button>
  );
}

/** A list of single lines (badges, bullet points, paragraphs). */
export function StringListField({
  label,
  itemLabel,
  items,
  onChange,
  min,
  max,
  maxLength,
  multiline,
}: {
  label: string;
  itemLabel: string;
  items: string[];
  onChange: (items: string[]) => void;
  min: number;
  max: number;
  maxLength: number;
  multiline?: boolean;
}) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold text-white">
        {label} <span className="font-normal text-gray-400">({items.length} of max {max})</span>
      </legend>
      <ol className="space-y-3">
        {items.map((item, i) => (
          <ItemShell
            key={i}
            index={i}
            count={items.length}
            min={min}
            label={itemLabel}
            onMove={(to) => onChange(move(items, i, to))}
            onRemove={() => onChange(items.filter((_, j) => j !== i))}
          >
            {multiline ? (
              <textarea
                value={item}
                maxLength={maxLength}
                rows={3}
                aria-label={`${itemLabel} ${i + 1}`}
                onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))}
                className={`${inputClass} resize-y`}
              />
            ) : (
              <input
                value={item}
                maxLength={maxLength}
                aria-label={`${itemLabel} ${i + 1}`}
                onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))}
                className={inputClass}
              />
            )}
          </ItemShell>
        ))}
      </ol>
      <AddButton label={itemLabel} onClick={() => onChange([...items, ""])} disabled={items.length >= max} />
    </fieldset>
  );
}

/** A list of items with two fields each (title + description, question + answer…). */
export function PairListField<T extends Record<string, string>>({
  label,
  itemLabel,
  items,
  onChange,
  min,
  max,
  fields,
  empty,
}: {
  label: string;
  itemLabel: string;
  items: T[];
  onChange: (items: T[]) => void;
  min: number;
  max: number;
  fields: { key: keyof T & string; label: string; maxLength: number; multiline?: boolean }[];
  empty: T;
}) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold text-white">
        {label} <span className="font-normal text-gray-400">({items.length} of max {max})</span>
      </legend>
      <ol className="space-y-3">
        {items.map((item, i) => (
          <ItemShell
            key={i}
            index={i}
            count={items.length}
            min={min}
            label={itemLabel}
            onMove={(to) => onChange(move(items, i, to))}
            onRemove={() => onChange(items.filter((_, j) => j !== i))}
          >
            <div className="grid gap-3">
              {fields.map((field) => (
                <TextField
                  key={field.key}
                  label={field.label}
                  value={item[field.key]}
                  maxLength={field.maxLength}
                  multiline={field.multiline}
                  onChange={(v) => onChange(items.map((x, j) => (j === i ? { ...x, [field.key]: v } : x)))}
                />
              ))}
            </div>
          </ItemShell>
        ))}
      </ol>
      <AddButton label={itemLabel} onClick={() => onChange([...items, { ...empty }])} disabled={items.length >= max} />
    </fieldset>
  );
}

export function SectionCard({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="space-y-5 rounded-2xl border-2 border-white/15 bg-black p-4 sm:p-6">
      <div>
        <h3 className="text-lg font-bold text-white">{title}</h3>
        {description && <p className="text-sm text-gray-400">{description}</p>}
      </div>
      {children}
    </section>
  );
}

const dateTime = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

/**
 * The bar at the top of an editor: when it was last saved, unsaved-changes
 * warning, View on website, Reset and Save. Sticks to the top while scrolling.
 */
export function SaveBar({
  updatedAt,
  updatedBy,
  dirty,
  saving,
  resetting,
  viewHref,
  error,
  onReset,
}: {
  updatedAt: string | null;
  updatedBy: { name: string } | null;
  dirty: boolean;
  saving: boolean;
  resetting: boolean;
  viewHref: string;
  error: string | null;
  onReset: () => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return (
    <div className="sticky top-[var(--admin-header-h,0px)] z-20 -mx-1 space-y-2 bg-[#0D181B]/95 px-1 py-2 backdrop-blur">
      <div className="flex flex-col gap-3 rounded-2xl border-2 border-white/15 bg-black p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm">
          {updatedAt ? (
            <p className="text-gray-300">
              Last saved <b className="text-white">{dateTime.format(new Date(updatedAt))}</b>
              {updatedBy && <> by {updatedBy.name}</>}
            </p>
          ) : (
            <p className="text-gray-300">The website shows the starter text. Change it and press Save.</p>
          )}
          {dirty && <p className="mt-1 font-medium text-[#FBBF24]">You have unsaved changes</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={viewHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/5"
          >
            <ExternalLink className="size-4" /> View on website
          </a>
          {updatedAt && (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              disabled={resetting}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-sm font-semibold text-gray-300 hover:bg-white/5 disabled:opacity-50"
            >
              <RotateCcw className="size-4" /> Reset
            </button>
          )}
          <button
            type="submit"
            disabled={saving || !dirty}
            className="inline-flex items-center gap-2 rounded-xl bg-[#00EAFF] px-5 py-2.5 text-sm font-semibold text-black transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {saving ? "Saving…" : "Save & publish"}
          </button>
        </div>
      </div>
      {error && <p className="rounded-xl border border-[#FB2C364D] bg-[#FB2C361A] px-4 py-3 text-sm text-[#FD0053]">{error}</p>}

      <ConfirmDialog
        open={confirmReset}
        title="Go back to the starter text?"
        description="Your saved text for this page is removed and the website shows the original text again."
        confirmLabel="Reset"
        isPending={resetting}
        onOpenChange={setConfirmReset}
        onConfirm={() => {
          onReset();
          setConfirmReset(false);
        }}
      />
    </div>
  );
}
