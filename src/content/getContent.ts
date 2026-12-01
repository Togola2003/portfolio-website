import { cache } from "react";
import type { Assets, CaseFields, Lang, ResultStatus, SiteContent } from "./types";
import { createPublicClient, mediaUrl } from "@/lib/supabase/public";
import { HOME_DEFAULTS, NOW_DEFAULTS } from "./defaults";
import {
  singletonsFor,
  type EducationRow,
  type ExperienceRow,
  type ProjectRow,
  type SingletonRow,
  type SkillGroupRow,
  type CaseText,
} from "./db";

/**
 * Récupère TOUT le contenu du site depuis Supabase et le reconstruit
 * dans la forme `SiteContent` attendue par les pages.
 *
 * `cache()` dédoublonne les appels au sein d'une même requête (page + footer
 * ne déclenchent qu'une seule lecture en base).
 */
export const getContent = cache(async (lang: Lang): Promise<SiteContent> => {
  const db = createPublicClient();

  const [singletonsRes, expRes, eduRes, projRes, skillRes] = await Promise.all([
    db.from("singletons").select("key, fr, en"),
    db.from("experiences").select("*").order("sort"),
    db.from("education").select("*").order("sort"),
    db.from("projects").select("*").order("sort"),
    db.from("skill_groups").select("*").order("sort"),
  ]);

  // Blocs uniques, par clé, dans la langue demandée
  const S = singletonsFor(singletonsRes.data as SingletonRow[] | null, lang);
  /** Textes d'une ligne dans la langue demandée (colonne JSONB fr ou en) */
  const pick = <T,>(row: { fr: Partial<T> | null; en: Partial<T> | null }): Partial<T> =>
    (lang === "en" ? row.en : row.fr) ?? {};

  /**
   * Retire les éléments masqués depuis l'administration.
   *
   * Le filtrage se fait ici et non dans la requête SQL : tant que la migration
   * `06_visibilite.sql` n'a pas été appliquée, la colonne `hidden` n'existe
   * pas. Un `.eq("hidden", false)` ferait alors échouer toute la requête,
   * alors qu'ici `row.hidden` vaut simplement `undefined` et l'élément reste
   * visible. Le site fonctionne donc avant comme après la migration.
   */
  const visible = <T extends { hidden?: boolean }>(rows: T[] | null): T[] =>
    (rows ?? []).filter((r) => r.hidden !== true);

  // Libellés de sections (structurels, identiques pour tous)
  const L = LABELS[lang];

  return {
    meta: S.meta ?? { name: "", title: "", description: "" },

    // Tant que le bloc n'a jamais été enregistré dans l'admin, la
    // disponibilité validée pour la V2 s'affiche.
    status: {
      available: S.status?.available ?? true,
      short: S.status?.short || L.statusShort,
      long: S.status?.long || L.statusLong,
    },

    // Blocs V2 : chaque champ vide retombe sur le texte validé par défaut
    home: {
      eyebrow: S.home?.eyebrow || HOME_DEFAULTS[lang].eyebrow,
      hook: S.home?.hook?.[0] ? [S.home.hook[0], S.home.hook[1] ?? ""] : HOME_DEFAULTS[lang].hook,
      principles: S.home?.principles?.length ? S.home.principles : HOME_DEFAULTS[lang].principles,
      contactTitle: S.home?.contactTitle || HOME_DEFAULTS[lang].contactTitle,
    },
    now: {
      items: S.now?.items?.length ? S.now.items : NOW_DEFAULTS[lang].items,
      date: S.now?.date ?? "",
    },

    // Les chemins de fichiers sont communs aux deux langues ; seuls les
    // textes changent. Un bouton n'apparaît que s'il est activé ET qu'il a
    // quelque chose à montrer.
    video: {
      enabled: Boolean(S.video?.enabled && S.video?.src),
      label: S.video?.label || L.videoLabel,
      title: S.video?.title || S.video?.label || L.videoLabel,
      src: mediaUrl(S.video?.src ?? ""),
      poster: mediaUrl(S.video?.poster ?? ""),
      track: mediaUrl(S.video?.track ?? ""),
      duration: S.video?.duration ?? "",
    },

    news: {
      enabled: Boolean(S.news?.enabled && (S.news?.title || S.news?.body)),
      label: S.news?.label || L.newsLabel,
      title: S.news?.title ?? "",
      body: S.news?.body ?? "",
      image: mediaUrl(S.news?.image ?? ""),
      date: S.news?.date ?? "",
    },

    experience: {
      title: L.experience,
      items: visible(expRes.data as ExperienceRow[] | null).map((e) => {
        const t = pick(e);
        return {
          title: t.title ?? "",
          company: e.company ?? "",
          location: e.location ?? "",
          period: e.period ?? "",
          bullets: t.bullets ?? [],
          tags: e.tags ?? [],
          images: (e.images ?? []).map((img: string) => mediaUrl(img)),
          featured: t.featured === true,
          ...caseFields(t),
        };
      }),
    },

    education: {
      title: L.education,
      items: visible(eduRes.data as EducationRow[] | null).map((e) => ({
        title: pick(e).title ?? "",
        place: e.place ?? "",
        period: e.period ?? "",
      })),
    },

    projects: {
      title: L.projects,
      intro: S.misc?.projectsIntro ?? "",
      items: visible(projRes.data as ProjectRow[] | null).map((p) => {
        const t = pick(p);
        return {
          slug: p.slug,
          title: t.title ?? "",
          period: p.period ?? "",
          tagline: t.tagline ?? "",
          bullets: t.bullets ?? [],
          stack: p.stack ?? [],
          tags: p.tags ?? [],
          images: (p.images ?? []).map((img: string) => mediaUrl(img)),
          featured: p.featured ?? false,
          // Récit d'ingénierie, stocké dans le JSONB de la langue
          problem: t.problem ?? "",
          constraints: t.constraints ?? [],
          approach: t.approach ?? "",
          design: t.design ?? "",
          build: t.build ?? "",
          testing: t.testing ?? "",
          results: t.results ?? [],
          lessons: t.lessons ?? [],
          ...caseFields(t),
        };
      }),
    },

    skills: {
      title: L.skills,
      groups: visible(skillRes.data as SkillGroupRow[] | null).map((g) => {
        const t = pick(g);
        return { title: t.title ?? "", items: t.items ?? [] };
      }),
      interestsTitle: S.misc?.skillsInterestsTitle ?? "",
      interests: S.misc?.skillsInterests ?? [],
    },

    contact: {
      ...(S.contact ?? { email: "", phone: "", linkedin: "", location: "" }),
      github: isGitHubUrl(S.contact?.github) ? S.contact.github : "",
    },

    // L'ancienne mention « Fait avec Next.js + Tailwind » n'est plus affichée
    footer: {
      rights: S.footer?.rights || L.rights,
      signature: S.footer?.signature || L.signature,
    },
  };
});

/**
 * URLs du CV et de la photo de profil.
 * Repli sur les fichiers statiques d'origine tant que rien n'a été uploadé.
 */
export const getAssets = cache(async (): Promise<Assets> => {
  const db = createPublicClient();
  const { data } = await db.from("singletons").select("fr").eq("key", "assets").maybeSingle();
  const a = (data?.fr ?? {}) as Partial<Assets>;
  return {
    cvUrl: a.cvUrl || "/cv/CV-TOGOLA-2026.pdf",
    cvEnUrl: a.cvEnUrl || "",
    cvUpdated: a.cvUpdated || "",
    cvEnUpdated: a.cvEnUpdated || "",
    photoUrl: a.photoUrl || "/profile.jpg",
  };
});

/** Adresse d'un dépôt ou d'un profil GitHub, rien d'autre */
function isGitHubUrl(v: unknown): v is string {
  return typeof v === "string" && /^https:\/\/github\.com\/[\w.-]+(\/[\w.-]+)?\/?$/.test(v);
}

/** Champs V2 de l'étude de cas, avec des valeurs sûres si absents */
function caseFields(t: Partial<CaseText>): CaseFields {
  const status: ResultStatus[] = ["reel", "estimation", "simulation"];
  return {
    role: t.role ?? "",
    decisions: (t.decisions ?? []).filter((d) => d?.title),
    result: t.result ?? "",
    resultStatus: status.includes(t.resultStatus as ResultStatus) ? (t.resultStatus as ResultStatus) : "reel",
    kindChoice: t.kind ?? "",
    teamSize: Number(t.teamSize) > 0 ? Number(t.teamSize) : 0,
    domains: Array.isArray(t.domains) ? t.domains : [],
    loopVideo: mediaUrl(t.loopVideo ?? ""),
    repo: isGitHubUrl(t.repo) ? t.repo : "",
  };
}

const LABELS: Record<Lang, Record<string, string>> = {
  fr: {
    experience: "Expérience",
    education: "Formation",
    projects: "Projets",
    skills: "Compétences",
    videoLabel: "Ma présentation",
    newsLabel: "Actualités",
    rights: "Tous droits réservés",
    signature: "Conçu et développé par moi, du premier croquis à la mise en ligne.",
    statusShort: "PFE · janv. 2027",
    statusLong: "PFE de 6 mois dès janvier 2027 · Mobile France et international",
  },
  en: {
    experience: "Experience",
    education: "Education",
    projects: "Projects",
    skills: "Skills",
    videoLabel: "My introduction",
    newsLabel: "News",
    rights: "All rights reserved",
    signature: "Designed and built by me, from the first sketch to launch.",
    statusShort: "Internship · Jan. 2027",
    statusLong: "6-month final-year internship from January 2027 · Open to France and abroad",
  },
};
