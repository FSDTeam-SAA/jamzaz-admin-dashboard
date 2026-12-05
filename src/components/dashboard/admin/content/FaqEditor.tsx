"use client";

import { Info } from "lucide-react";

import { QueryError } from "@/components/dashboard/admin/shared/QueryError";
import { useSiteContent } from "@/hooks/useAdmin";
import type { SiteContentResponse } from "@/types/content.types";

import { HeadingFields, PairListField, SaveBar, SectionCard, TextField } from "./ContentFields";
import { useContentEditor } from "./useContentEditor";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

function Editor({ initial }: { initial: SiteContentResponse<"faq"> }) {
  const editor = useContentEditor("faq", initial);
  const c = editor.draft;

  return (
    <form onSubmit={editor.submit} className="space-y-5">
      <SaveBar
        updatedAt={initial.updatedAt}
        updatedBy={initial.updatedBy}
        dirty={editor.dirty}
        saving={editor.saving}
        resetting={editor.resetting}
        viewHref={`${SITE_URL}/faq`}
        error={editor.error}
        onReset={editor.reset}
      />

      <SectionCard title="Top of the page">
        <HeadingFields title={c.title} highlight={c.highlight} onChange={(h) => editor.update({ ...c, ...h })} />
        <TextField label="Text under the heading" value={c.subtitle} maxLength={300} multiline rows={2} onChange={(v) => editor.update({ ...c, subtitle: v })} />
      </SectionCard>

      <SectionCard title="Questions" description="Shown in this order. The first one starts open. Press Enter in an answer for a new line.">
        <PairListField
          label="Questions"
          itemLabel="Question"
          items={c.items}
          min={1}
          max={40}
          empty={{ question: "", answer: "" }}
          fields={[
            { key: "question", label: "Question", maxLength: 200 },
            { key: "answer", label: "Answer", maxLength: 1500, multiline: true },
          ]}
          onChange={(items) => editor.update({ ...c, items })}
        />
      </SectionCard>
    </form>
  );
}

/** Admin → FAQ: edit the questions and answers on the website's FAQ page. */
export function FaqEditorSection() {
  const { data, isLoading, error, refetch } = useSiteContent("faq");

  return (
    <section className="space-y-6 pt-2">
      <div className="space-y-2 px-1">
        <h2 className="text-2xl font-bold text-white sm:text-[32px]">FAQ</h2>
        <p className="max-w-3xl text-sm text-gray-400">
          Add, change, reorder or remove the questions on the website&apos;s FAQ page. Changes go live within a minute of saving.
        </p>
      </div>
      <p className="flex items-start gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-gray-300">
        <Info className="mt-0.5 size-4 shrink-0 text-[#00EAFF]" />
        <span>Keep prices and plan names in the answers the same as on the Pricing page.</span>
      </p>
      {error ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : isLoading || !data ? (
        <div className="h-[560px] animate-pulse rounded-2xl bg-white/5" />
      ) : (
        <Editor key={data.updatedAt ?? "default"} initial={data} />
      )}
    </section>
  );
}
