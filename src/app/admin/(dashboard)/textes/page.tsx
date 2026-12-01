import { createAdminClient } from "@/lib/supabase/admin";
import { singletonsFor, type SingletonRow } from "@/content/db";
import type { SiteContent } from "@/content/types";

/** Blocs jamais enregistrés : champs vides */
const NO_CONTACT: Partial<SiteContent["contact"]> = {};
import { saveContact, saveMisc, saveStatus, saveFooter, saveHome, saveNow } from "../../actions";
import { HOME_DEFAULTS, NOW_DEFAULTS } from "@/content/defaults";
import { Card, PageTitle, Field, TextArea, SaveButton } from "../ui";

export const dynamic = "force-dynamic";

export default async function TextesPage() {
  const db = createAdminClient();
  const { data } = await db.from("singletons").select("key, fr, en");
  const rows = data as SingletonRow[] | null;
  const fr = singletonsFor(rows, "fr");
  const en = singletonsFor(rows, "en");

  const contact = { fr: fr.contact ?? NO_CONTACT, en: en.contact ?? NO_CONTACT };
  const misc = { fr: fr.misc ?? {}, en: en.misc ?? {} };

  return (
    <div className="space-y-8">
      <PageTitle title="Textes & statut" subtitle="Modifie les textes principaux du site, en français et en anglais." />

      {/* DISPONIBILITÉ */}
      <Card>
        <form action={saveStatus} className="space-y-5">
          <div>
            <h2 className="font-black text-ink">Disponibilité</h2>
            <p className="mt-1 text-sm text-ink-3">
              Pilote le voyant vert, la pastille de la navigation, le haut de l&apos;accueil et le contact.
            </p>
          </div>
          <label className="flex items-center gap-3 text-sm font-bold text-ink">
            <input
              type="checkbox"
              name="available"
              defaultChecked={fr.status?.available ?? true}
              className="h-5 w-5 accent-[#22d3ee]"
            />
            Je suis disponible (voyant vert allumé)
          </label>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-3">
              <p className="text-xs font-black uppercase tracking-widest text-accent">Français</p>
              <Field label="Version courte (navigation)" name="fr_short" defaultValue={fr.status?.short} placeholder="PFE · janv. 2027" />
              <Field label="Version complète" name="fr_long" defaultValue={fr.status?.long} placeholder="PFE de 6 mois dès janvier 2027 · Mobile France et international" />
            </div>
            <div className="space-y-3">
              <p className="text-xs font-black uppercase tracking-widest text-accent-2">English</p>
              <Field label="Short version (navigation)" name="en_short" defaultValue={en.status?.short} placeholder="Internship · Jan. 2027" />
              <Field label="Full version" name="en_long" defaultValue={en.status?.long} placeholder="6-month final-year internship from January 2027 · Open to France and abroad" />
            </div>
          </div>
          <p className="text-xs text-ink-3">Champ vide : le texte affiché en exemple est utilisé.</p>
          <SaveButton />
        </form>
      </Card>

      {/* ACCUEIL V2 */}
      <Card>
        <form action={saveHome} className="space-y-5">
          <div>
            <h2 className="font-black text-ink">Accueil</h2>
            <p className="mt-1 text-sm text-ink-3">
              Haut de page, bandeau de preuves, principes et titre du contact. Champ vide : le texte en exemple est utilisé.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {(["fr", "en"] as const).map((l) => {
              const v = l === "fr" ? fr.home : en.home;
              const d = HOME_DEFAULTS[l];
              return (
                <div key={l} className="space-y-3">
                  <p className={`text-xs font-black uppercase tracking-widest ${l === "fr" ? "text-accent" : "text-accent-2"}`}>
                    {l === "fr" ? "Français" : "English"}
                  </p>
                  <Field label="Sous-titre technique" name={`${l}_eyebrow`} defaultValue={v?.eyebrow} placeholder={d.eyebrow} />
                  <Field label="Accroche, ligne 1" name={`${l}_hook1`} defaultValue={v?.hook?.[0]} placeholder={d.hook[0]} />
                  <Field label="Accroche, ligne 2 (atténuée)" name={`${l}_hook2`} defaultValue={v?.hook?.[1]} placeholder={d.hook[1]} />
                  <TextArea label="Preuves" name={`${l}_proofs`} rows={4} hint="Un fait court par ligne, uniquement du réel." defaultValue={(v?.proofs ?? []).join("\n")} placeholder={d.proofs.join("\n")} />
                  <TextArea label="Principes" name={`${l}_principles`} rows={4} hint="Un par ligne : Titre | phrase." defaultValue={(v?.principles ?? []).map((p) => `${p.title} | ${p.text}`).join("\n")} placeholder={d.principles.map((p) => `${p.title} | ${p.text}`).join("\n")} />
                  <Field label="Titre du contact" name={`${l}_contactTitle`} defaultValue={v?.contactTitle} placeholder={d.contactTitle} />
                </div>
              );
            })}
          </div>
          <SaveButton />
        </form>
      </Card>

      {/* MAINTENANT */}
      <Card>
        <form action={saveNow} className="space-y-5">
          <div>
            <h2 className="font-black text-ink">Maintenant</h2>
            <p className="mt-1 text-sm text-ink-3">
              Ce que tu apprends en ce moment (page À propos). La date de mise à jour s&apos;affiche toute seule.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <TextArea label="Français" name="fr_items" rows={4} hint="Une ligne par sujet." defaultValue={(fr.now?.items ?? []).join("\n")} placeholder={NOW_DEFAULTS.fr.items.join("\n")} />
            <TextArea label="English" name="en_items" rows={4} hint="One line per topic." defaultValue={(en.now?.items ?? []).join("\n")} placeholder={NOW_DEFAULTS.en.items.join("\n")} />
          </div>
          <SaveButton />
        </form>
      </Card>

      {/* PIED DE PAGE */}
      <Card>
        <form action={saveFooter} className="space-y-5">
          <div>
            <h2 className="font-black text-ink">Pied de page</h2>
            <p className="mt-1 text-sm text-ink-3">Ta signature, en bas de toutes les pages. Champ vide : le texte en exemple est utilisé.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-3">
              <p className="text-xs font-black uppercase tracking-widest text-accent">Français</p>
              <Field label="Signature" name="fr_signature" defaultValue={fr.footer?.signature} placeholder="Conçu et développé par moi, du premier croquis à la mise en ligne." />
              <Field label="Mention de droits" name="fr_rights" defaultValue={fr.footer?.rights} placeholder="Tous droits réservés" />
            </div>
            <div className="space-y-3">
              <p className="text-xs font-black uppercase tracking-widest text-accent-2">English</p>
              <Field label="Signature" name="en_signature" defaultValue={en.footer?.signature} placeholder="Designed and built by me, from the first sketch to launch." />
              <Field label="Rights notice" name="en_rights" defaultValue={en.footer?.rights} placeholder="All rights reserved" />
            </div>
          </div>
          <SaveButton />
        </form>
      </Card>

      {/* CONTACT */}
      <Card>
        <form action={saveContact} className="space-y-5">
          <h2 className="font-black text-ink">Contact</h2>
          <div className="grid gap-3 md:grid-cols-3">
            <Field label="Email" name="email" defaultValue={contact.fr.email} />
            <Field label="Téléphone" name="phone" defaultValue={contact.fr.phone} />
            <Field label="LinkedIn (URL)" name="linkedin" defaultValue={contact.fr.linkedin} />
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-3">
              <p className="text-xs font-black uppercase tracking-widest text-accent">Français</p>
              <Field label="Localisation" name="fr_location" defaultValue={contact.fr.location} />
            </div>
            <div className="space-y-3">
              <p className="text-xs font-black uppercase tracking-widest text-accent-2">English</p>
              <Field label="Location" name="en_location" defaultValue={contact.en.location} />
            </div>
          </div>
          <SaveButton />
        </form>
      </Card>

      {/* DIVERS */}
      <Card>
        <form action={saveMisc} className="space-y-5">
          <h2 className="font-black text-ink">Pages Projets et À propos</h2>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-3">
              <p className="text-xs font-black uppercase tracking-widest text-accent">Français</p>
              <TextArea label="Intro section projets" name="fr_projectsIntro" rows={2} defaultValue={misc.fr.projectsIntro} />
              <Field label="Nom de l'onglet centres d'intérêt" name="fr_interestsTitle" defaultValue={misc.fr.skillsInterestsTitle} />
              <TextArea label="Centres d'intérêt" name="fr_interests" rows={2} hint="Séparés par des virgules." defaultValue={(misc.fr.skillsInterests ?? []).join(", ")} />
            </div>
            <div className="space-y-3">
              <p className="text-xs font-black uppercase tracking-widest text-accent-2">English</p>
              <TextArea label="Projects section intro" name="en_projectsIntro" rows={2} defaultValue={misc.en.projectsIntro} />
              <Field label="Interests tab name" name="en_interestsTitle" defaultValue={misc.en.skillsInterestsTitle} />
              <TextArea label="Interests" name="en_interests" rows={2} hint="Comma separated." defaultValue={(misc.en.skillsInterests ?? []).join(", ")} />
            </div>
          </div>
          <SaveButton />
        </form>
      </Card>
    </div>
  );
}
