"use client";

import { QueryError } from "@/components/dashboard/admin/shared/QueryError";
import { useSiteContent } from "@/hooks/useAdmin";
import type { AboutContent, SiteContentResponse } from "@/types/content.types";

import { HeadingFields, PairListField, SaveBar, SectionCard, StringListField, TextField } from "./ContentFields";
import { useContentEditor } from "./useContentEditor";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const PAIR_FIELDS = [
  { key: "title" as const, label: "Title", maxLength: 80 },
  { key: "description" as const, label: "Text", maxLength: 300, multiline: true },
];

function Editor({ initial }: { initial: SiteContentResponse<"about"> }) {
  const editor = useContentEditor("about", initial);
  const c = editor.draft;
  const set = <S extends keyof AboutContent>(section: S, patch: Partial<AboutContent[S]>) =>
    editor.update({ ...c, [section]: { ...c[section], ...patch } });

  return (
    <form onSubmit={editor.submit} className="space-y-5">
      <SaveBar
        updatedAt={initial.updatedAt}
        updatedBy={initial.updatedBy}
        dirty={editor.dirty}
        saving={editor.saving}
        resetting={editor.resetting}
        viewHref={`${SITE_URL}/about`}
        error={editor.error}
        onReset={editor.reset}
      />

      <SectionCard title="1. Top of the page" description="The big heading, the intro and the small labels under it.">
        <HeadingFields title={c.hero.title} highlight={c.hero.highlight} onChange={(h) => set("hero", h)} />
        <TextField label="Intro" value={c.hero.text} maxLength={400} multiline onChange={(v) => set("hero", { text: v })} />
        <StringListField label="Labels under the intro" itemLabel="Label" items={c.hero.badges} min={1} max={3} maxLength={40} onChange={(badges) => set("hero", { badges })} />
      </SectionCard>

      <SectionCard title="2. Who we are" description="Text on the left, numbers in boxes on the right.">
        <HeadingFields title={c.whoWeAre.title} highlight={c.whoWeAre.highlight} onChange={(h) => set("whoWeAre", h)} />
        <StringListField
          label="Paragraphs"
          itemLabel="Paragraph"
          items={c.whoWeAre.paragraphs}
          min={1}
          max={4}
          maxLength={800}
          multiline
          onChange={(paragraphs) => set("whoWeAre", { paragraphs })}
        />
        <PairListField
          label="Number boxes"
          itemLabel="Box"
          items={c.whoWeAre.stats}
          min={1}
          max={4}
          empty={{ value: "", label: "" }}
          fields={[
            { key: "value", label: "Big number or word (e.g. 48H)", maxLength: 12 },
            { key: "label", label: "Label under it", maxLength: 30 },
          ]}
          onChange={(stats) => set("whoWeAre", { stats })}
        />
      </SectionCard>

      <SectionCard title="3. What we focus on" description="Cards with an icon, a title and a short text.">
        <HeadingFields title={c.focus.title} highlight={c.focus.highlight} onChange={(h) => set("focus", h)} />
        <TextField label="Intro" value={c.focus.text} maxLength={400} multiline onChange={(v) => set("focus", { text: v })} />
        <PairListField label="Cards" itemLabel="Card" items={c.focus.pillars} min={1} max={8} empty={{ title: "", description: "" }} fields={PAIR_FIELDS} onChange={(pillars) => set("focus", { pillars })} />
      </SectionCard>

      <SectionCard title="4. Why we exist" description="Two boxes side by side: the problem (red) and our answer (green).">
        <HeadingFields title={c.why.title} highlight={c.why.highlight} onChange={(h) => set("why", h)} />
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-4">
            <TextField label="Red box heading" value={c.why.challengeTitle} maxLength={60} onChange={(v) => set("why", { challengeTitle: v })} />
            <StringListField label="Red box points" itemLabel="Point" items={c.why.challenges} min={1} max={6} maxLength={300} onChange={(challenges) => set("why", { challenges })} />
          </div>
          <div className="space-y-4">
            <TextField label="Green box heading" value={c.why.solutionTitle} maxLength={60} onChange={(v) => set("why", { solutionTitle: v })} />
            <StringListField label="Green box points" itemLabel="Point" items={c.why.solutions} min={1} max={6} maxLength={300} onChange={(solutions) => set("why", { solutions })} />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="5. Our approach" description="A timeline of short ideas.">
        <HeadingFields title={c.approach.title} highlight={c.approach.highlight} onChange={(h) => set("approach", h)} />
        <TextField label="Intro" value={c.approach.text} maxLength={400} multiline onChange={(v) => set("approach", { text: v })} />
        <PairListField label="Steps" itemLabel="Step" items={c.approach.items} min={1} max={6} empty={{ title: "", description: "" }} fields={PAIR_FIELDS} onChange={(items) => set("approach", { items })} />
      </SectionCard>

      <SectionCard title="6. Bottom box" description="The last box with the sign-up button.">
        <TextField label="Heading" value={c.closing.title} maxLength={60} onChange={(v) => set("closing", { title: v })} />
        <TextField label="Text" value={c.closing.text} maxLength={400} multiline onChange={(v) => set("closing", { text: v })} />
        <TextField label="Button text" value={c.closing.buttonLabel} maxLength={30} onChange={(v) => set("closing", { buttonLabel: v })} />
      </SectionCard>
    </form>
  );
}

/** Admin → About Page: edit the words on the website's About page. */
export function AboutPageEditorSection() {
  const { data, isLoading, error, refetch } = useSiteContent("about");

  return (
    <section className="space-y-6 pt-2">
      <div className="space-y-2 px-1">
        <h2 className="text-2xl font-bold text-white sm:text-[32px]">About Page</h2>
        <p className="max-w-3xl text-sm text-gray-400">
          Change the words on the website&apos;s About page, section by section from top to bottom. The design, icons and
          colours stay the same. Changes go live within a minute of saving.
        </p>
      </div>
      {error ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : isLoading || !data ? (
        <div className="h-[720px] animate-pulse rounded-2xl bg-white/5" />
      ) : (
        <Editor key={data.updatedAt ?? "default"} initial={data} />
      )}
    </section>
  );
}
