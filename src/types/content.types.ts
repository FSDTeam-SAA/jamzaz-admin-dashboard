/** Website text the admin edits (Admin → About Page / FAQ). */

export interface TitleDescription {
  title: string;
  description: string;
}

export interface AboutContent {
  hero: { title: string; highlight: string; text: string; badges: string[] };
  whoWeAre: { title: string; highlight: string; paragraphs: string[]; stats: { value: string; label: string }[] };
  focus: { title: string; highlight: string; text: string; pillars: TitleDescription[] };
  why: { title: string; highlight: string; challengeTitle: string; challenges: string[]; solutionTitle: string; solutions: string[] };
  approach: { title: string; highlight: string; text: string; items: TitleDescription[] };
  closing: { title: string; text: string; buttonLabel: string };
}

export interface FaqContent {
  title: string;
  highlight: string;
  subtitle: string;
  items: { question: string; answer: string }[];
}

export interface SiteContentMap {
  about: AboutContent;
  faq: FaqContent;
}

export type ContentKey = keyof SiteContentMap;

export interface SiteContentResponse<K extends ContentKey> {
  key: K;
  data: SiteContentMap[K];
  /** null = the built-in text, nobody has saved it yet. */
  updatedAt: string | null;
  updatedBy: { name: string; email: string } | null;
}
