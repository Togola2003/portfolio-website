import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ExperienceRow } from "@/content/db";
import { saveExperience } from "../../../actions";
import { PageTitle, Field, TextArea, SaveButton } from "../../ui";
import { ImageManager } from "../../ImageManager";
import { CaseFieldsEditor } from "../../CaseFieldsEditor";
import { EditTools, caseValue } from "../../EditTools";
import { slugify } from "@/content/realisation-utils";

export const dynamic = "force-dynamic";

export default async function ExperienceEditPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const isNew = id === "new";
  let e: Partial<ExperienceRow> = {};
  if (!isNew) {
    const db = createAdminClient();
    const { data } = await db.from("experiences").select("*").eq("id", id).single();
    if (!data) notFound();
    e = data;
  }

  return (
    <div className="space-y-6">
      <Link href="/admin/experiences" className="text-sm font-bold text-accent hover:text-accent-hi">← Retour</Link>
      <PageTitle title={isNew ? "Nouvelle expérience" : "Modifier l'expérience"} />
      {!isNew && (
        <EditTools
          fr={e.fr}
          en={e.en}
          publicHref={`/fr/experience/${slugify(`${e.company ?? ""} ${e.fr?.title ?? ""}`)}`}
          keys={["title", "bullets", "role", "result", "decisions"]}
        />
      )}
      <form action={saveExperience} className="space-y-6">
        {!isNew && <input type="hidden" name="id" value={e.id} />}
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Entreprise" name="company" defaultValue={e.company} />
          <Field label="Lieu" name="location" defaultValue={e.location} />
          <Field label="Période" name="period" defaultValue={e.period} placeholder="Juil - Août 2025" />
          <Field label="Ordre d'affichage" name="sort" type="number" defaultValue={e.sort ?? 0} />
        </div>
        <Field label="Tags (séparés par virgules)" name="tags" defaultValue={(e.tags ?? []).join(", ")} />
        <ImageManager name="images" folder="experiences" initial={e.images ?? []} />
        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-3">
            <p className="text-xs font-black uppercase tracking-widest text-accent">Français</p>
            <Field label="Intitulé du poste" name="fr_title" defaultValue={e.fr?.title} />
            <TextArea label="Missions" name="fr_bullets" rows={5} hint="Une mission par ligne." defaultValue={(e.fr?.bullets ?? []).join("\n")} />
          </div>
          <div className="space-y-3">
            <p className="text-xs font-black uppercase tracking-widest text-accent-2">English</p>
            <Field label="Job title" name="en_title" defaultValue={e.en?.title} />
            <TextArea label="Tasks" name="en_bullets" rows={5} hint="One task per line." defaultValue={(e.en?.bullets ?? []).join("\n")} />
          </div>
        </div>
        <label className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
          <input type="checkbox" name="featured" defaultChecked={e.fr?.featured === true} className="mt-0.5 h-4 w-4 accent-amber-500" />
          <span className="space-y-1">
            <span className="block text-xs font-bold uppercase tracking-wide text-amber-300">Mettre en avant sur l&apos;accueil</span>
            <span className="block text-xs text-ink-3">Apparaît dans « Réalisations phares » (trois au plus, projets et expériences confondus), avec le rôle et le résultat.</span>
          </span>
        </label>
        <CaseFieldsEditor value={caseValue(e.fr, e.en)} folder="experiences" />
        <SaveButton>Enregistrer l&apos;expérience</SaveButton>
      </form>
    </div>
  );
}
