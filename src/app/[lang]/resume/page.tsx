import type { Metadata } from "next";
import type { Lang } from "@/content/types";
import { getAssets } from "@/content/getContent";
import { IconDocument, IconDownload } from "@/components/icons";
import { Button, Eyebrow } from "@/components/ui";
import { alternatesFor } from "@/lib/seo";

const t = {
  fr: {
    eyebrow: "Document · PDF",
    title: "Mon CV",
    intro: "Mon parcours en une page, en français et en anglais. À lire ici ou à télécharger.",
    versions: [
      { code: "FR", name: "Version française" },
      { code: "EN", name: "English version" },
    ],
    open: "Ouvrir",
    download: "Télécharger",
    updated: "Mis à jour le",
    missingEn: "La version anglaise arrive bientôt. En attendant, la version française est disponible.",
    viewer: "Aperçu du CV",
    mobile: "Sur téléphone, l'aperçu intégré n'est pas fiable : ouvrez le PDF ou téléchargez-le.",
    locale: "fr-FR",
  },
  en: {
    eyebrow: "Document · PDF",
    title: "My resume",
    intro: "My background on one page, in French and English. Read it here or download it.",
    versions: [
      { code: "FR", name: "Version française" },
      { code: "EN", name: "English version" },
    ],
    open: "Open",
    download: "Download",
    updated: "Updated on",
    missingEn: "The English version is coming soon. The French version is available in the meantime.",
    viewer: "Resume preview",
    mobile: "On phones, the embedded preview is unreliable: open or download the PDF instead.",
    locale: "en-GB",
  },
};

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang: rawLang } = await props.params;
  const lang = rawLang === "en" ? "en" : "fr";
  return { title: t[lang].title, description: t[lang].intro, alternates: alternatesFor(lang, "/resume") };
}

/** « 2026-10-14 » → « 14 octobre 2026 ». Midi évite tout décalage de fuseau. */
function formatDate(iso: string, locale: string): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(`${iso}T12:00:00`)
  );
}

/**
 * Lien de téléchargement direct : pour un fichier Supabase, le paramètre
 * `download` force l'enregistrement sous un nom lisible (l'attribut HTML
 * `download` est ignoré par les navigateurs pour un autre domaine).
 */
function downloadUrl(url: string, filename: string): string {
  if (!url.startsWith("http")) return url;
  return `${url}${url.includes("?") ? "&" : "?"}download=${encodeURIComponent(filename)}`;
}

export default async function ResumePage(props: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await props.params;
  const assets = await getAssets();
  const tx = t[lang];

  const files = [
    { ...tx.versions[0], url: assets.cvUrl, updated: assets.cvUpdated, file: "CV-Togola-FR.pdf" },
    { ...tx.versions[1], url: assets.cvEnUrl, updated: assets.cvEnUpdated, file: "CV-Togola-EN.pdf" },
  ];
  // Aperçu dans la langue de la page, si cette version existe
  const preview = lang === "en" && assets.cvEnUrl ? assets.cvEnUrl : assets.cvUrl;

  return (
    <div className="space-y-12 pb-8">
      <header className="max-w-2xl">
        <Eyebrow tone="signal">{tx.eyebrow}</Eyebrow>
        <h1 className="mt-4 text-display text-fg">{tx.title}</h1>
        <p className="mt-5 text-lead text-fg-2">{tx.intro}</p>
      </header>

      <ul className="grid gap-4 md:grid-cols-2">
        {files.map((f) => (
          <li key={f.code} className="flex flex-col gap-5 rounded-2xl border border-white/10 bg-panel/70 p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-label uppercase text-signal">{f.code}</p>
                <p className="mt-1.5 text-[19px] font-semibold text-fg">{f.name}</p>
                {f.url && f.updated && (
                  <p className="mt-1 text-sm text-fg-3">
                    {tx.updated} {formatDate(f.updated, tx.locale)}
                  </p>
                )}
              </div>
              <IconDocument className="h-8 w-8 shrink-0 text-fg-3" />
            </div>
            {f.url ? (
              <div className="mt-auto flex flex-wrap gap-3">
                <Button href={downloadUrl(f.url, f.file)} external size="md" icon={<IconDownload className="h-4 w-4" />}>
                  {tx.download}
                </Button>
                <Button href={f.url} external size="md" variant="secondary">
                  {tx.open}
                </Button>
              </div>
            ) : (
              <p className="mt-auto text-[15px] leading-relaxed text-fg-2">{tx.missingEn}</p>
            )}
          </li>
        ))}
      </ul>

      {/* Aperçu intégré : grands écrans uniquement, les navigateurs mobiles
          n'affichent pas un PDF dans une page de façon fiable. */}
      <section aria-label={tx.viewer}>
        <div className="hidden overflow-hidden rounded-[28px] border border-white/10 bg-night-deep lg:block">
          <iframe title={tx.viewer} src={preview} loading="lazy" className="h-[82vh] w-full" />
        </div>
        <p className="rounded-2xl border border-white/10 bg-panel/60 p-5 text-[15px] leading-relaxed text-fg-2 lg:hidden">
          {tx.mobile}
        </p>
      </section>

    </div>
  );
}
