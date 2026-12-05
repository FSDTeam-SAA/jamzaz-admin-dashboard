"use client";

import { FormEvent, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ExternalLink, FileText, Info, Loader2, Save, ShieldCheck } from "lucide-react";
import "react-quill-new/dist/quill.snow.css";

import { QueryError } from "@/components/dashboard/admin/shared/QueryError";
import { useLegalPage, useSaveLegalPage } from "@/hooks/useAdmin";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api";
import type { LegalPage, LegalPageKey } from "@/types/admin.types";

// Quill needs the browser (document/window), so it is never rendered on the server.
const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => <div className="h-[420px] animate-pulse rounded-xl bg-white/5" />,
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const PAGES: { key: LegalPageKey; label: string; path: string; icon: typeof FileText }[] = [
  { key: "terms", label: "Terms & Conditions", path: "/terms", icon: FileText },
  { key: "privacy", label: "Privacy Policy", path: "/privacy-policy", icon: ShieldCheck },
];

// Only what the website can show: the API removes anything else on save.
const TOOLBAR = {
  toolbar: [
    [{ header: [2, 3, false] }],
    ["bold", "italic", "underline"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["link", "blockquote"],
    ["clean"],
  ],
};
const FORMATS = ["header", "bold", "italic", "underline", "list", "link", "blockquote"];

const dateTime = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

function plainText(html: string) {
  return html.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim();
}

function PageEditor({ page, path, onDirtyChange }: { page: LegalPage; path: string; onDirtyChange: (dirty: boolean) => void }) {
  const save = useSaveLegalPage(page.key);
  const [title, setTitle] = useState(page.title);
  const [summary, setSummary] = useState(page.summary);
  const [content, setContent] = useState(page.content);
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function markDirty(value: boolean) {
    setDirty(value);
    onDirtyChange(value);
  }

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = "Add a page title";
    if (!plainText(content)) next.content = "The page cannot be empty";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    save.mutate(
      { title: title.trim(), summary: summary.trim(), content },
      {
        onSuccess: () => markDirty(false),
        onError: (error) => setErrors({ form: getApiErrorMessage(error), ...(getApiFieldErrors(error) ?? {}) }),
      },
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border-2 border-white/15 bg-black p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="text-sm">
          {page.updatedAt ? (
            <p className="text-gray-300">
              Last saved <b className="text-white">{dateTime.format(new Date(page.updatedAt))}</b>
              {page.updatedBy && <> by {page.updatedBy.name}</>}
            </p>
          ) : (
            <p className="text-gray-300">The website shows the starter text. Edit it and press Save to publish your own.</p>
          )}
          {dirty && <p className="mt-1 font-medium text-[#FBBF24]">You have unsaved changes</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={`${SITE_URL}${path}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/5"
          >
            <ExternalLink className="size-4" /> View on website
          </a>
          <button
            type="submit"
            disabled={save.isPending || !dirty}
            className="inline-flex items-center gap-2 rounded-xl bg-[#00EAFF] px-5 py-2.5 text-sm font-semibold text-black transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {save.isPending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {save.isPending ? "Saving…" : "Save & publish"}
          </button>
        </div>
      </div>

      {errors.form && <p className="rounded-xl border border-[#FB2C364D] bg-[#FB2C361A] px-4 py-3 text-sm text-[#FD0053]">{errors.form}</p>}

      <div className="grid gap-5 rounded-2xl border-2 border-white/15 bg-black p-4 sm:p-6">
        <div className="space-y-1.5">
          <label htmlFor="legal-title" className="font-semibold text-white">
            Page title
          </label>
          <input
            id="legal-title"
            value={title}
            maxLength={120}
            onChange={(e) => {
              setTitle(e.target.value);
              markDirty(true);
            }}
            className="w-full rounded-xl border border-white/20 bg-[#0B1C1D] px-4 py-2.5 text-white outline-none focus:border-[#00EAFF]"
          />
          {errors.title && <p className="text-sm text-[#FD0053]">{errors.title}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="legal-summary" className="font-semibold text-white">
            Short intro <span className="font-normal text-gray-400">(shown under the title)</span>
          </label>
          <textarea
            id="legal-summary"
            value={summary}
            maxLength={400}
            rows={3}
            onChange={(e) => {
              setSummary(e.target.value);
              markDirty(true);
            }}
            className="w-full resize-y rounded-xl border border-white/20 bg-[#0B1C1D] px-4 py-2.5 text-white outline-none focus:border-[#00EAFF]"
          />
          <p className="text-right text-xs text-gray-500">{summary.length}/400</p>
          {errors.summary && <p className="text-sm text-[#FD0053]">{errors.summary}</p>}
        </div>

        <div className="space-y-1.5">
          <p className="font-semibold text-white">Page text</p>
          <p className="text-sm text-gray-400">
            Use <b className="text-gray-200">Heading</b> for each section: the website lists them as “On this page” links.
          </p>
          <div className="legal-editor">
            <ReactQuill
              theme="snow"
              value={content}
              modules={TOOLBAR}
              formats={FORMATS}
              onChange={(value, _delta, source) => {
                setContent(value);
                // Quill also fires onChange when it first loads the text: only count real edits.
                if (source === "user") markDirty(true);
              }}
            />
          </div>
          {errors.content && <p className="text-sm text-[#FD0053]">{errors.content}</p>}
        </div>
      </div>
    </form>
  );
}

/** Lets the admin edit the website's Terms & Conditions and Privacy Policy. */
export function LegalPagesSection() {
  const [active, setActive] = useState<LegalPageKey>("terms");
  const [dirty, setDirty] = useState(false);
  const current = PAGES.find((p) => p.key === active)!;
  const { data, isLoading, error, refetch } = useLegalPage(active);

  function switchTo(key: LegalPageKey) {
    if (key === active) return;
    if (dirty && !window.confirm("You have unsaved changes. Leave this page without saving?")) return;
    setDirty(false);
    setActive(key);
  }

  return (
    <section className="space-y-6 pt-2">
      <div className="space-y-2 px-1">
        <h2 className="text-2xl font-bold text-white sm:text-[32px]">Legal Pages</h2>
        <p className="max-w-3xl text-sm text-gray-400">
          Edit the Terms &amp; Conditions and Privacy Policy shown on the website. Changes go live within a minute of saving.
        </p>
      </div>

      <div role="tablist" aria-label="Page to edit" className="flex gap-2 overflow-x-auto pb-1">
        {PAGES.map((p) => {
          const selected = p.key === active;
          return (
            <button
              key={p.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => switchTo(p.key)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                selected ? "border-[#00EAFF] bg-[#00EAFF]/10 text-[#00EAFF]" : "border-white/15 text-gray-300 hover:bg-white/5"
              }`}
            >
              <p.icon className="size-4" /> {p.label}
            </button>
          );
        })}
      </div>

      <p className="flex items-start gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-gray-300">
        <Info className="mt-0.5 size-4 shrink-0 text-[#00EAFF]" />
        <span>
          These are legal texts: have them checked before publishing. Pictures, colours and pasted styles are removed so the
          page always matches the website.
        </span>
      </p>

      {error ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : isLoading || !data ? (
        <div className="h-[560px] animate-pulse rounded-2xl bg-white/5" />
      ) : (
        <PageEditor key={`${data.key}-${data.updatedAt ?? "default"}`} page={data} path={current.path} onDirtyChange={setDirty} />
      )}
    </section>
  );
}
