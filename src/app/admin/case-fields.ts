/**
 * Lecture et validation des champs V2 d'une étude de cas, envoyés par les
 * formulaires Projet et Expérience de l'admin. Module pur, testé par
 * `npm test` : tout ce qui vient du navigateur est filtré ici avant d'être
 * écrit dans les colonnes JSONB `fr` / `en`.
 */
import { DOMAINS } from "../../content/realisation-utils.ts";

export const KIND_CHOICES = ["", "team", "personal", "academic", "internship", "venture", "experience"] as const;
export const RESULT_STATUSES = ["reel", "estimation", "simulation"] as const;
export const DECISION_SLOTS = 3;

/** Vidéo en boucle : uniquement un MP4 envoyé dans le dossier attendu */
const LOOP_VIDEO = /^(projects|experiences)\/[\w.-]+\.mp4$/;

/** Dépôt GitHub : https://github.com/compte/depot uniquement */
const REPO = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/;

const str = (fd: FormData, key: string, max: number) => String(fd.get(key) ?? "").trim().slice(0, max);

function oneOf<T extends readonly string[]>(list: T, value: string, fallback: T[number]): T[number] {
  return (list as readonly string[]).includes(value) ? (value as T[number]) : fallback;
}

export function parseCaseFields(fd: FormData) {
  const loop = str(fd, "loopVideo", 200);
  const repo = str(fd, "repo", 200);
  const team = Math.round(Number(fd.get("teamSize")));
  const shared = {
    kind: oneOf(KIND_CHOICES, str(fd, "kind", 20), ""),
    teamSize: Number.isFinite(team) && team > 0 && team <= 50 ? team : 0,
    domains: fd
      .getAll("domains")
      .map(String)
      .filter((d) => (DOMAINS as readonly string[]).includes(d)),
    resultStatus: oneOf(RESULT_STATUSES, str(fd, "resultStatus", 20), "reel"),
    loopVideo: LOOP_VIDEO.test(loop) ? loop : "",
    repo: REPO.test(repo) ? repo : "",
  };

  const perLang = (p: "fr" | "en") => ({
    role: str(fd, `${p}_role`, 600),
    decisions: Array.from({ length: DECISION_SLOTS }, (_, i) => ({
      title: str(fd, `${p}_dec${i + 1}_title`, 80),
      text: str(fd, `${p}_dec${i + 1}_text`, 280),
    })).filter((d) => d.title),
    result: str(fd, `${p}_result`, 400),
  });

  return { fr: { ...shared, ...perLang("fr") }, en: { ...shared, ...perLang("en") } };
}

/** Champs dont la version anglaise manque alors que la française est remplie */
export function missingTranslations(
  fr: Record<string, unknown> | null | undefined,
  en: Record<string, unknown> | null | undefined,
  keys: string[]
): string[] {
  const filled = (v: unknown) => (Array.isArray(v) ? v.length > 0 : typeof v === "string" ? v.trim() !== "" : false);
  return keys.filter((k) => filled(fr?.[k]) && !filled(en?.[k]));
}
