"use client";

import { FormEvent, useState } from "react";

import { useResetSiteContent, useSaveSiteContent } from "@/hooks/useAdmin";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api";
import type { ContentKey, SiteContentMap, SiteContentResponse } from "@/types/content.types";

const SECTION_NAMES: Record<string, string> = {
  hero: "Top of the page",
  whoWeAre: "Who we are",
  focus: "What we focus on",
  why: "Why we exist",
  approach: "Our approach",
  closing: "Bottom box",
  items: "Questions",
};

/** "hero.badges.1" → "Top of the page › badges › 2" so the admin can find the field. */
function describePath(path: string) {
  return path
    .split(".")
    .map((part) => (/^\d+$/.test(part) ? String(Number(part) + 1) : (SECTION_NAMES[part] ?? part)))
    .join(" › ");
}

/** Shared state for the About page and FAQ editors: the draft, dirty flag, save and reset. */
export function useContentEditor<K extends ContentKey>(key: K, initial: SiteContentResponse<K>) {
  const save = useSaveSiteContent(key);
  const reset = useResetSiteContent(key);
  const [draft, setDraft] = useState<SiteContentMap[K]>(initial.data);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update(next: SiteContentMap[K]) {
    setDraft(next);
    setDirty(true);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    save.mutate(draft, {
      onSuccess: () => setDirty(false),
      onError: (e) => {
        const fields = getApiFieldErrors(e);
        const first = fields ? Object.entries(fields)[0] : null;
        setError(first ? `${first[1]} (${describePath(first[0])})` : getApiErrorMessage(e));
      },
    });
  }

  return {
    draft,
    update,
    dirty,
    error,
    submit,
    saving: save.isPending,
    resetting: reset.isPending,
    reset: () => reset.mutate(),
  };
}
