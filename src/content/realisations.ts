import { cache } from "react";
import { getContent } from "./getContent";
import type { CaseFields, KindChoice, Lang, ResultStatus } from "./types";
import { DOMAINS, domainsOf, parseBullets, slugify, type Domain } from "./realisation-utils";

/**
 * Réalisations : projets et expériences réunis dans un même format.
 *
 * Les deux tables Supabase restent séparées (aucune migration) ; cette
 * couche les assemble côté serveur, à partir du contenu déjà en cache.
 * Une expérience reçoit une adresse stable, déduite de l'organisme et de
 * l'intitulé, tant que la colonne `slug` de la migration 07 n'existe pas.
 */

export type RealisationKind = "project" | "team" | "personal" | "academic" | "internship" | "venture" | "experience";

export interface Realisation {
  key: string;
  source: "project" | "experience";
  slug: string;
  href: string;
  kind: RealisationKind;
  title: string;
  /** Entreprise ou organisme (expériences) */
  org: string;
  location: string;
  period: string;
  /** Phrase d'accroche : description courte ou premier point */
  summary: string;
  context?: string;
  solution?: string;
  lesson?: string;
  /** Points de réalisation, une ligne chacun */
  points: string[];
  /** Récit détaillé, s'il a été rempli dans l'admin */
  narrative: { label: "approach" | "design" | "build" | "testing"; body: string }[];
  constraints: string[];
  results: string[];
  tags: string[];
  domains: Domain[];
  stack: string[];
  images: string[];
  featured: boolean;
  /** Champs de l'étude de cas V2 */
  role: string;
  decisions: { title: string; text: string }[];
  result: string;
  resultStatus: ResultStatus;
  teamSize: number;
  loopVideo: string;
  /** Dépôt GitHub ; vide si le code n'est pas publié */
  repo: string;
}

/** Type affiché : celui choisi dans l'admin, sinon celui déduit */
function resolveKind(choice: KindChoice, fallback: RealisationKind): RealisationKind {
  return choice ? choice : fallback;
}

/** Domaines choisis dans l'admin s'ils sont valides, sinon déduits des étiquettes */
function resolveDomains(chosen: string[], tags: string[]): Domain[] {
  const valid = DOMAINS.filter((d) => chosen.includes(d));
  return valid.length ? valid : domainsOf(tags);
}

function caseOf(f: CaseFields) {
  return {
    role: f.role,
    decisions: f.decisions.slice(0, 3),
    result: f.result,
    resultStatus: f.resultStatus,
    teamSize: f.teamSize,
    loopVideo: f.loopVideo,
    repo: f.repo,
  };
}

function kindOf(title: string): RealisationKind {
  const t = title.toLowerCase();
  if (/stagiaire|intern/.test(t)) return "internship";
  if (/entrepreneur/.test(t)) return "venture";
  return "experience";
}

export const getRealisations = cache(async (lang: Lang): Promise<Realisation[]> => {
  // Les adresses des expériences sont tirées de la version française, pour
  // rester identiques dans les deux langues (changement de langue sur une fiche).
  const [c, fr] = await Promise.all([getContent(lang), getContent("fr")]);

  const projects: Realisation[] = c.projects.items.map((p) => {
    const parsed = parseBullets(p.bullets);
    const narrative = (["approach", "design", "build", "testing"] as const)
      .filter((k) => p[k])
      .map((k) => ({ label: k, body: p[k] as string }));
    return {
      key: `p-${p.slug}`,
      source: "project",
      slug: p.slug,
      href: `/${lang}/projects/${p.slug}`,
      kind: resolveKind(p.kindChoice, p.teamSize > 1 ? "team" : "project"),
      title: p.title,
      org: "",
      location: "",
      period: p.period,
      summary: p.tagline || parsed.points[0] || "",
      context: p.problem || parsed.context,
      solution: parsed.solution,
      lesson: p.lessons?.[0] || parsed.lesson,
      points: parsed.points,
      narrative,
      constraints: p.constraints ?? [],
      results: p.results ?? [],
      tags: p.tags,
      domains: resolveDomains(p.domains, p.tags),
      stack: p.stack,
      images: p.images ?? [],
      featured: Boolean(p.featured),
      ...caseOf(p),
    };
  });

  const experiences: Realisation[] = c.experience.items.map((e, i) => {
    const parsed = parseBullets(e.bullets);
    const ref = fr.experience.items[i] ?? e;
    const slug = slugify(`${ref.company} ${ref.title}`);
    return {
      key: `e-${slug}`,
      source: "experience",
      slug,
      href: `/${lang}/experience/${slug}`,
      kind: resolveKind(e.kindChoice, kindOf(e.title)),
      title: e.title,
      org: e.company,
      location: e.location,
      period: e.period,
      summary: parsed.points[0] ?? "",
      context: parsed.context,
      solution: parsed.solution,
      lesson: parsed.lesson,
      points: parsed.points,
      narrative: [],
      constraints: [],
      results: [],
      tags: e.tags,
      domains: resolveDomains(e.domains, e.tags),
      stack: [],
      images: e.images ?? [],
      featured: e.featured,
      ...caseOf(e),
    };
  });

  return [...projects, ...experiences];
});

/** Libellés des types et des domaines */
export const REALISATION_LABELS = {
  fr: {
    kinds: {
      project: "Projet",
      team: "Projet d'équipe",
      personal: "Projet personnel",
      academic: "Projet académique",
      internship: "Stage",
      venture: "Entrepreneuriat",
      experience: "Expérience",
    },
    domains: {
      robotique: "Robotique",
      mecanique: "Mécanique",
      embarque: "Embarqué",
      energie: "Énergie",
      simulation: "Simulation",
      industrie: "Industrie",
      logiciel: "Logiciel",
    },
  },
  en: {
    kinds: {
      project: "Project",
      team: "Team project",
      personal: "Personal project",
      academic: "Academic project",
      internship: "Internship",
      venture: "Entrepreneurship",
      experience: "Experience",
    },
    domains: {
      robotique: "Robotics",
      mecanique: "Mechanical",
      embarque: "Embedded",
      energie: "Energy",
      simulation: "Simulation",
      industrie: "Industry",
      logiciel: "Software",
    },
  },
} satisfies Record<Lang, { kinds: Record<RealisationKind, string>; domains: Record<Domain, string> }>;

/** « Projet d'équipe (4) » quand la taille de l'équipe est connue */
export function kindLabel(r: Pick<Realisation, "kind" | "teamSize">, lang: Lang): string {
  const base = REALISATION_LABELS[lang].kinds[r.kind];
  return r.teamSize > 1 ? `${base} (${r.teamSize})` : base;
}
