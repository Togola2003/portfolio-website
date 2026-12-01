import type { CaseFieldsValue } from "./CaseFieldsEditor";
import { missingTranslations } from "../case-fields";

type Json = Record<string, unknown> | null | undefined;

/** Valeur initiale de l'éditeur d'étude de cas, depuis les colonnes JSONB */
export function caseValue(fr: Json, en: Json): CaseFieldsValue {
  const f = (fr ?? {}) as Record<string, never>;
  const loc = (j: Json) => {
    const v = (j ?? {}) as { role?: string; decisions?: { title: string; text: string }[]; result?: string };
    return { role: v.role, decisions: v.decisions, result: v.result };
  };
  return {
    kind: f.kind,
    teamSize: f.teamSize,
    domains: f.domains,
    resultStatus: f.resultStatus,
    loopVideo: f.loopVideo,
    repo: f.repo,
    fr: loc(fr),
    en: loc(en),
  };
}

const LABELS: Record<string, string> = {
  title: "titre",
  tagline: "description courte",
  bullets: "points clés",
  role: "mon rôle",
  result: "résultat",
  decisions: "décisions clés",
};

/**
 * En-tête d'édition : lien vers la page publiée et alerte « traduction
 * manquante » quand un champ est rempli en français mais pas en anglais.
 */
export function EditTools({ fr, en, publicHref, keys }: { fr: Json; en: Json; publicHref?: string; keys: string[] }) {
  const missing = missingTranslations(fr, en, keys);
  return (
    <div className="space-y-3">
      {publicHref && (
        <a
          href={publicHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-accent/40 px-3.5 py-2 text-sm font-bold text-accent hover:bg-accent/10"
        >
          Voir sur le site ↗
        </a>
      )}
      {missing.length > 0 && (
        <p role="status" className="rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-2.5 text-sm text-amber-100">
          <strong className="font-bold">Traduction manquante</strong> · en anglais : {missing.map((k) => LABELS[k] ?? k).join(", ")}.
        </p>
      )}
    </div>
  );
}
