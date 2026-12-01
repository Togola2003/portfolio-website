"use client";

import { saveProject } from "../../actions";
import { ImageManager } from "../ImageManager";
import { SubmitButton } from "../SubmitButton";
import { CaseFieldsEditor, type CaseFieldsValue } from "../CaseFieldsEditor";

const input =
  "w-full rounded-xl border border-white/10 bg-base/60 px-3 py-2 text-sm text-ink outline-none focus:border-accent/60 placeholder:text-ink-3";
const lbl = "text-xs font-bold uppercase tracking-wide text-ink-2";
const hint = "text-xs text-ink-3";

interface Narrative {
  problem?: string;
  constraints?: string[];
  approach?: string;
  design?: string;
  build?: string;
  testing?: string;
  results?: string[];
  lessons?: string[];
}

interface Locale extends Narrative {
  title?: string;
  tagline?: string;
  bullets?: string[];
}

interface Project {
  id?: string;
  sort?: number;
  slug?: string;
  period?: string;
  stack?: string[];
  tags?: string[];
  images?: string[];
  featured?: boolean;
  fr?: Locale;
  en?: Locale;
}

/** Les huit temps du récit d'ingénierie, affichés dans l'ordre de lecture */
function NarrativeFields({
  prefix,
  data,
  lang,
}: {
  prefix: "fr" | "en";
  data: Locale;
  lang: "fr" | "en";
}) {
  const L =
    lang === "fr"
      ? {
          problem: "Problème — le besoin de départ",
          constraints: "Contraintes (une par ligne)",
          approach: "Approche — comment tu as attaqué le problème",
          design: "Conception — choix techniques et arbitrages",
          build: "Réalisation — fabrication, intégration, code",
          testing: "Essais & validation — mesures, tests",
          results: "Résultats (un par ligne, chiffrés si possible)",
          lessons: "Enseignements (un par ligne)",
        }
      : {
          problem: "Problem — the initial need",
          constraints: "Constraints (one per line)",
          approach: "Approach — how you tackled it",
          design: "Design — technical choices and trade-offs",
          build: "Build — manufacturing, integration, code",
          testing: "Testing & validation — measurements, tests",
          results: "Results (one per line, quantified if possible)",
          lessons: "Lessons learned (one per line)",
        };

  return (
    <div className="space-y-3">
      <label className="block space-y-1.5">
        <span className={lbl}>{L.problem}</span>
        <textarea name={`${prefix}_problem`} rows={3} defaultValue={data.problem} className={`${input} resize-y`} />
      </label>
      <label className="block space-y-1.5">
        <span className={lbl}>{L.constraints}</span>
        <textarea name={`${prefix}_constraints`} rows={3} defaultValue={(data.constraints ?? []).join("\n")} className={`${input} resize-y`} />
      </label>
      <label className="block space-y-1.5">
        <span className={lbl}>{L.approach}</span>
        <textarea name={`${prefix}_approach`} rows={3} defaultValue={data.approach} className={`${input} resize-y`} />
      </label>
      <label className="block space-y-1.5">
        <span className={lbl}>{L.design}</span>
        <textarea name={`${prefix}_design`} rows={3} defaultValue={data.design} className={`${input} resize-y`} />
      </label>
      <label className="block space-y-1.5">
        <span className={lbl}>{L.build}</span>
        <textarea name={`${prefix}_build`} rows={3} defaultValue={data.build} className={`${input} resize-y`} />
      </label>
      <label className="block space-y-1.5">
        <span className={lbl}>{L.testing}</span>
        <textarea name={`${prefix}_testing`} rows={3} defaultValue={data.testing} className={`${input} resize-y`} />
      </label>
      <label className="block space-y-1.5">
        <span className={lbl}>{L.results}</span>
        <textarea name={`${prefix}_results`} rows={3} defaultValue={(data.results ?? []).join("\n")} className={`${input} resize-y`} />
      </label>
      <label className="block space-y-1.5">
        <span className={lbl}>{L.lessons}</span>
        <textarea name={`${prefix}_lessons`} rows={3} defaultValue={(data.lessons ?? []).join("\n")} className={`${input} resize-y`} />
      </label>
    </div>
  );
}

export function ProjectForm({ project, caseFields }: { project: Project | null; caseFields: CaseFieldsValue }) {
  const p = project ?? {};
  const fr = p.fr ?? {};
  const en = p.en ?? {};

  return (
    <form action={saveProject} className="space-y-6">
      {p.id && <input type="hidden" name="id" value={p.id} />}

      <div className="grid gap-4 md:grid-cols-3">
        <label className="space-y-1.5">
          <span className={lbl}>Slug (identifiant unique)</span>
          <input name="slug" defaultValue={p.slug} required placeholder="mon-projet" className={input} />
        </label>
        <label className="space-y-1.5">
          <span className={lbl}>Période</span>
          <input name="period" defaultValue={p.period} placeholder="2025" className={input} />
        </label>
        <label className="space-y-1.5">
          <span className={lbl}>Ordre d&apos;affichage</span>
          <input name="sort" type="number" defaultValue={p.sort ?? 0} className={input} />
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1.5">
          <span className={lbl}>Technologies (séparées par virgules)</span>
          <input name="stack" defaultValue={(p.stack ?? []).join(", ")} placeholder="Arduino, C++, FreeCAD" className={input} />
        </label>
        <label className="space-y-1.5">
          <span className={lbl}>Tags (séparés par virgules)</span>
          <input name="tags" defaultValue={(p.tags ?? []).join(", ")} placeholder="Robotique, Embarqué" className={input} />
        </label>
      </div>

      <label className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
        <input
          type="checkbox"
          name="featured"
          defaultChecked={p.featured ?? false}
          className="mt-0.5 h-4 w-4 accent-amber-500"
        />
        <span className="space-y-1">
          <span className={`${lbl} block text-amber-300`}>Mettre en avant sur l&apos;accueil</span>
          <span className={`${hint} block`}>
            Les projets cochés apparaissent dans « Réalisations phares » (trois au plus, projets et
            expériences confondus), avec leur rôle, leur résultat et le lien vers le code. Si aucun
            n&apos;est coché, les trois premiers de la liste sont affichés.
          </span>
        </span>
      </label>

      <ImageManager name="images" folder="projects" initial={p.images ?? []} />

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-3">
          <p className="text-xs font-black uppercase tracking-widest text-accent">Français</p>
          <label className="block space-y-1.5">
            <span className={lbl}>Titre</span>
            <input name="fr_title" defaultValue={fr.title} className={input} />
          </label>
          <label className="block space-y-1.5">
            <span className={lbl}>Description courte</span>
            <input name="fr_tagline" defaultValue={fr.tagline} className={input} />
          </label>
          <label className="block space-y-1.5">
            <span className={lbl}>Points clés (un par ligne)</span>
            <textarea name="fr_bullets" rows={5} defaultValue={(fr.bullets ?? []).join("\n")} className={`${input} resize-y`} />
          </label>
        </div>
        <div className="space-y-3">
          <p className="text-xs font-black uppercase tracking-widest text-accent-2">English</p>
          <label className="block space-y-1.5">
            <span className={lbl}>Title</span>
            <input name="en_title" defaultValue={en.title} className={input} />
          </label>
          <label className="block space-y-1.5">
            <span className={lbl}>Short description</span>
            <input name="en_tagline" defaultValue={en.tagline} className={input} />
          </label>
          <label className="block space-y-1.5">
            <span className={lbl}>Key points (one per line)</span>
            <textarea name="en_bullets" rows={5} defaultValue={(en.bullets ?? []).join("\n")} className={`${input} resize-y`} />
          </label>
        </div>
      </div>

      <CaseFieldsEditor value={caseFields} folder="projects" />

      {/* Récit détaillé, replié par défaut pour ne pas noyer le formulaire */}
      <details className="rounded-xl border border-white/10 bg-base/60/60">
        <summary className="cursor-pointer px-5 py-4 text-sm font-bold text-ink">
          Dossier détaillé du projet
          <span className={`${hint} ml-2 font-normal`}>
            · problème, contraintes, approche, résultats… (facultatif)
          </span>
        </summary>
        <div className="space-y-6 border-t border-white/10 p-5">
          <p className={hint}>
            Ces champs alimentent la fiche complète du projet. Laisse-les vides tant
            que tu n&apos;as pas le temps : la page affichera alors simplement les
            points clés ci-dessus.
          </p>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <p className="text-xs font-black uppercase tracking-widest text-accent">Français</p>
              <NarrativeFields prefix="fr" data={fr} lang="fr" />
            </div>
            <div className="space-y-3">
              <p className="text-xs font-black uppercase tracking-widest text-accent-2">English</p>
              <NarrativeFields prefix="en" data={en} lang="en" />
            </div>
          </div>
        </div>
      </details>

      <SubmitButton pendingLabel="Enregistrement du projet…">
        Enregistrer le projet
      </SubmitButton>
    </form>
  );
}
