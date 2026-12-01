/**
 * Fonctions pures de la couche « réalisations ». Testées par `npm test`.
 */

/** « Stagiaire Maintenance Industrielle » → « stagiaire-maintenance-industrielle » */
export function slugify(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * Domaines affichés dans les filtres. En attendant la colonne `domains`
 * (migration 07), ils sont déduits des étiquettes saisies dans l'admin.
 */
export const DOMAINS = ["robotique", "mecanique", "embarque", "energie", "simulation", "industrie", "logiciel"] as const;
export type Domain = (typeof DOMAINS)[number];

const TAG_TO_DOMAIN: Record<string, Domain> = {
  robotique: "robotique",
  mecanique: "mecanique",
  cao: "mecanique",
  conception: "mecanique",
  "dessin technique": "mecanique",
  autocad: "mecanique",
  embarque: "embarque",
  iot: "embarque",
  systeme: "embarque",
  electrique: "energie",
  energie: "energie",
  startup: "energie",
  simulation: "simulation",
  "controle qualite": "industrie",
  maintenance: "industrie",
  industrie: "industrie",
  btp: "industrie",
  "bureau d'etudes": "industrie",
  "norme en 15194": "energie",
  dev: "logiciel",
  ia: "logiciel",
};

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

export function domainsOf(tags: string[]): Domain[] {
  const out = new Set<Domain>();
  for (const t of tags) {
    const d = TAG_TO_DOMAIN[norm(t)];
    if (d) out.add(d);
  }
  return DOMAINS.filter((d) => out.has(d));
}

/** Majuscule initiale : « saisir… » → « Saisir… » une fois le préfixe retiré */
const capitalize = (s: string) => s.charAt(0).toLocaleUpperCase("fr-FR") + s.slice(1);

export interface ParsedBullets {
  /** « Problème : … » */
  context?: string;
  /** « Solution retenue : … » */
  solution?: string;
  /** « Ce que j'en retiens : … » */
  lesson?: string;
  /** Les autres points, dans l'ordre */
  points: string[];
}

const PREFIXES: { key: "context" | "solution" | "lesson"; re: RegExp }[] = [
  { key: "context", re: /^(probl[eè]me|problem|contexte|context)\s*:\s*/i },
  { key: "solution", re: /^(solution retenue|solution|chosen solution)\s*:\s*/i },
  { key: "lesson", re: /^(ce que j'en retiens|ce que j’en retiens|what i took from it|takeaway|lesson)\s*:\s*/i },
];

/**
 * Sépare les points clés saisis dans l'admin : ceux qui commencent par
 * « Problème : », « Solution retenue : » ou « Ce que j'en retiens : »
 * alimentent les sections dédiées de la fiche ; les autres restent des
 * points de réalisation.
 */
export function parseBullets(bullets: string[]): ParsedBullets {
  const out: ParsedBullets = { points: [] };
  for (const raw of bullets) {
    const b = raw.trim();
    const hit = PREFIXES.find((p) => p.re.test(b));
    if (hit && !out[hit.key]) out[hit.key] = capitalize(b.replace(hit.re, ""));
    else if (b) out.points.push(b);
  }
  return out;
}
