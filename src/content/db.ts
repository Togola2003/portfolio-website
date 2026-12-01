/**
 * Forme des lignes lues dans Supabase.
 *
 * Le client n'est pas généré à partir du schéma : ces types décrivent ce que
 * contiennent réellement les tables (voir supabase/*.sql). Les colonnes
 * JSONB `fr` / `en` sont partielles, car un champ jamais saisi n'y existe pas.
 */
import type { HomeContent, KindChoice, MetaContent, NowContent, ProjectNarrative, ResultStatus, SiteContent } from "./types";

type Text<T> = Partial<T> | null;

/** Champs V2 tels qu'ils sont stockés dans le JSONB (voir CaseFields) */
export interface CaseText {
  role: string;
  decisions: { title: string; text: string }[];
  result: string;
  resultStatus: ResultStatus;
  kind: KindChoice;
  teamSize: number;
  domains: string[];
  /** Chemin dans le bucket media */
  loopVideo: string;
  /** Dépôt GitHub du projet (https://github.com/…) */
  repo: string;
  featured: boolean;
}

export interface ProjectText extends ProjectNarrative, CaseText {
  title: string;
  tagline: string;
  bullets: string[];
}

export interface ProjectRow {
  id: string;
  sort: number;
  slug: string;
  period: string | null;
  stack: string[] | null;
  tags: string[] | null;
  images: string[] | null;
  featured?: boolean;
  hidden?: boolean;
  fr: Text<ProjectText>;
  en: Text<ProjectText>;
}

export interface ExperienceRow {
  id: string;
  sort: number;
  company: string | null;
  location: string | null;
  period: string | null;
  tags: string[] | null;
  images: string[] | null;
  hidden?: boolean;
  fr: Text<{ title: string; bullets: string[] } & CaseText>;
  en: Text<{ title: string; bullets: string[] } & CaseText>;
}

export interface EducationRow {
  id: string;
  sort: number;
  place: string | null;
  period: string | null;
  hidden?: boolean;
  fr: Text<{ title: string }>;
  en: Text<{ title: string }>;
}

export interface SkillGroupRow {
  id: string;
  sort: number;
  hidden?: boolean;
  fr: Text<{ title: string; items: string[] }>;
  en: Text<{ title: string; items: string[] }>;
}

/** Fichiers : chemins dans le bucket `media` */
interface MediaSingleton {
  enabled?: boolean;
  label?: string;
  title?: string;
}

/** Contenu des blocs uniques, pour une langue */
export interface Singletons {
  meta?: MetaContent;
  contact?: SiteContent["contact"];
  footer?: Partial<SiteContent["footer"]>;
  misc?: {
    projectsIntro?: string;
    skillsInterests?: string[];
    skillsInterestsTitle?: string;
  };
  status?: Partial<{ available: boolean; short: string; long: string }>;
  home?: Partial<HomeContent>;
  now?: Partial<NowContent>;
  video?: MediaSingleton & { src?: string; poster?: string; track?: string; duration?: string };
  news?: MediaSingleton & { body?: string; image?: string; date?: string };
}

export interface SingletonRow {
  key: string;
  fr: Record<string, unknown> | null;
  en: Record<string, unknown> | null;
}

/** Regroupe les lignes `singletons` par clé, pour une langue donnée */
export function singletonsFor(rows: SingletonRow[] | null, lang: "fr" | "en"): Singletons {
  const out: Record<string, unknown> = {};
  for (const row of rows ?? []) out[row.key] = row[lang] ?? {};
  return out as Singletons;
}
