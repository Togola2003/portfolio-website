"use client";

import { MediaField } from "./presentation/MediaField";

/**
 * Champs V2 d'une étude de cas, communs aux formulaires Projet et
 * Expérience : type, équipe, domaines, rôle, décisions clés, résultat,
 * vidéo en boucle. Lus côté serveur par `parseCaseFields`.
 */

type Localized = {
  role?: string;
  decisions?: { title: string; text: string }[];
  result?: string;
};

export interface CaseFieldsValue {
  kind?: string;
  teamSize?: number;
  domains?: string[];
  resultStatus?: string;
  loopVideo?: string;
  repo?: string;
  fr?: Localized;
  en?: Localized;
}

const input =
  "w-full rounded-xl border border-white/10 bg-base/60 px-3 py-2 text-sm text-ink outline-none focus:border-accent/60 placeholder:text-ink-3";
const lbl = "text-xs font-bold uppercase tracking-wide text-ink-2";
const hint = "text-xs text-ink-3";

const KINDS: [string, string][] = [
  ["", "Automatique"],
  ["team", "Projet d'équipe"],
  ["personal", "Projet personnel"],
  ["academic", "Projet académique"],
  ["internship", "Stage"],
  ["venture", "Entrepreneuriat"],
  ["experience", "Expérience"],
];

const DOMAINS: [string, string][] = [
  ["robotique", "Robotique"],
  ["mecanique", "Mécanique"],
  ["embarque", "Embarqué"],
  ["energie", "Énergie"],
  ["simulation", "Simulation"],
  ["industrie", "Industrie"],
  ["logiciel", "Logiciel"],
];

export function CaseFieldsEditor({
  value,
  folder,
}: {
  value: CaseFieldsValue;
  folder: "projects" | "experiences";
}) {
  return (
    <section className="space-y-6 rounded-2xl border border-accent/25 bg-accent/[0.04] p-5">
      <div>
        <p className="text-sm font-black text-ink">Étude de cas</p>
        <p className={hint}>
          Type, équipe, domaines, rôle, décisions et résultat. Tout est facultatif : une section vide n&apos;apparaît pas sur la
          fiche.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <label className="space-y-1.5">
          <span className={lbl}>Type</span>
          <select name="kind" defaultValue={value.kind ?? ""} className={input}>
            {KINDS.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1.5">
          <span className={lbl}>Taille de l&apos;équipe</span>
          <input name="teamSize" type="number" min={0} max={50} defaultValue={value.teamSize || ""} placeholder="4" className={input} />
        </label>
        <label className="space-y-1.5">
          <span className={lbl}>Statut du résultat</span>
          <select name="resultStatus" defaultValue={value.resultStatus ?? "reel"} className={input}>
            <option value="reel">Réel (mesuré)</option>
            <option value="estimation">Estimation</option>
            <option value="simulation">Simulation</option>
          </select>
        </label>
      </div>

      <label className="block space-y-1.5">
        <span className={lbl}>Code sur GitHub</span>
        <input name="repo" type="url" defaultValue={value.repo ?? ""} placeholder="https://github.com/Togola2003/nom-du-depot" className={input} />
        <span className={hint}>Facultatif. Affiche « Voir le code » sur la fiche et sur la carte de l&apos;accueil.</span>
      </label>

      <fieldset className="space-y-2">
        <legend className={lbl}>Domaines (filtres de la page Projets et expériences)</legend>
        <div className="flex flex-wrap gap-2">
          {DOMAINS.map(([v, l]) => (
            <label key={v} className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-ink-2">
              <input type="checkbox" name="domains" value={v} defaultChecked={value.domains?.includes(v)} className="accent-[#22d3ee]" />
              {l}
            </label>
          ))}
        </div>
        <p className={hint}>Aucune case cochée : les domaines sont déduits des tags.</p>
      </fieldset>

      <div className="grid gap-6 md:grid-cols-2">
        {(["fr", "en"] as const).map((p) => {
          const v = value[p] ?? {};
          const fr = p === "fr";
          return (
            <div key={p} className="space-y-3">
              <p className={`text-xs font-black uppercase tracking-widest ${fr ? "text-accent" : "text-accent-2"}`}>
                {fr ? "Français" : "English"}
              </p>
              <label className="block space-y-1.5">
                <span className={lbl}>{fr ? "Mon rôle" : "My role"}</span>
                <textarea name={`${p}_role`} rows={3} defaultValue={v.role} className={`${input} resize-y`} />
              </label>
              {[0, 1, 2].map((i) => (
                <div key={i} className="grid gap-2 rounded-xl border border-white/8 p-3">
                  <span className={lbl}>
                    {fr ? "Décision clé" : "Key decision"} {i + 1}
                  </span>
                  <input name={`${p}_dec${i + 1}_title`} defaultValue={v.decisions?.[i]?.title} placeholder={fr ? "Titre court" : "Short title"} className={input} />
                  <input name={`${p}_dec${i + 1}_text`} defaultValue={v.decisions?.[i]?.text} placeholder={fr ? "Une phrase" : "One sentence"} className={input} />
                </div>
              ))}
              <label className="block space-y-1.5">
                <span className={lbl}>{fr ? "Résultat" : "Result"}</span>
                <textarea name={`${p}_result`} rows={2} defaultValue={v.result} className={`${input} resize-y`} />
                <span className={hint}>{fr ? "Affiché sur la carte de l'accueil : une phrase avec un chiffre vérifiable." : "Shown on the home card: one sentence with a verifiable figure."}</span>
              </label>
            </div>
          );
        })}
      </div>

      <MediaField
        name="loopVideo"
        label="Vidéo en boucle (MP4, muette)"
        hint="Remplace le visuel principal de la fiche. 5 à 8 secondes, 720p, sans son."
        accept="video/mp4"
        folder={folder}
        kind="video"
        initial={value.loopVideo ?? ""}
        maxMb={15}
        warnMb={3}
      />
    </section>
  );
}
