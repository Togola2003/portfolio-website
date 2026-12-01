import type { ReactNode } from "react";
import "../globals.css";
import { fontVariables } from "../fonts";
import type { Metadata } from "next";
import type { Lang } from "@/content/types";
import { Analytics } from "@vercel/analytics/next";
import { SiteNav } from "@/components/site/SiteNav";
import { MobileActionBar } from "@/components/site/MobileActionBar";
import { CommandPalette } from "@/components/command/CommandPalette";
import { ReticleCursor } from "@/components/cursor/ReticleCursor";
import { FloatingDock } from "@/components/dock/FloatingDock";
import { ReadingProgress } from "@/components/ui";
import { paletteItems, shellCopy } from "@/content/siteShell";
import { getRealisations } from "@/content/realisations";
import { SiteFooter } from "@/components/site/SiteFooter";
import { notFound } from "next/navigation";
import { getAssets, getContent } from "@/content/getContent";
import { SITE_URL } from "@/lib/site";
import { alternatesFor, siteDescription, siteTitle } from "@/lib/seo";

export function generateStaticParams(): { lang: Lang }[] {
  return [{ lang: "fr" }, { lang: "en" }];
}

/** Seules les langues fr et en existent : toute autre adresse répond 404 */
export const dynamicParams = false;

/**
 * Référencement de base du site public. Chaque page précise ensuite son
 * titre, sa description et ses adresses (voir src/lib/seo.ts). L'image de
 * partage vient de `opengraph-image.tsx`, générée pour chaque langue.
 */
export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang: rawLang } = await props.params;
  const lang: Lang = rawLang === "en" ? "en" : "fr";
  const c = await getContent(lang);
  const title = siteTitle(c, lang);
  const description = siteDescription(c);

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s · ${c.meta.name}` },
    description,
    authors: c.meta.name ? [{ name: c.meta.name }] : undefined,
    alternates: alternatesFor(lang),
    openGraph: {
      type: "website",
      locale: lang === "fr" ? "fr_FR" : "en_US",
      url: `/${lang}`,
      siteName: c.meta.name,
      title,
      description,
    },
    twitter: { card: "summary_large_image", title, description },
    robots: { index: true, follow: true },
  };
}

export default async function LangLayout(props: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await props.params;
  const lang = rawLang as Lang;

  if (lang !== "fr" && lang !== "en") notFound();

  // getContent est déjà appelé par les pages : `cache()` et le cache de
  // données Next évitent toute requête supplémentaire.
  const [assets, c, realisations] = await Promise.all([getAssets(), getContent(lang), getRealisations(lang)]);
  const shell = shellCopy(lang);
  const cvHref = `/${lang}/resume`;

  // Gabarit racine du site public : chaque langue déclare la sienne
  return (
    <html lang={lang} className={fontVariables}>
      <body>
        <div className="min-h-svh overflow-x-clip bg-night">
          <a href="#contenu" className="skip-link">
            {lang === "fr" ? "Aller au contenu" : "Skip to content"}
          </a>
          <ReadingProgress />
          <SiteNav lang={lang} name={c.meta.name} copy={shell.nav} status={c.status} cvHref={cvHref} />
          {/* Marge basse : la barre d'actions du téléphone et la bulle vidéo ne
              recouvrent jamais la fin de la page. */}
          <main id="contenu" className="relative z-10 mx-auto max-w-6xl px-4 pb-24 pt-[calc(var(--nav-h)+2.5rem)]">
            {props.children}
          </main>
          <SiteFooter lang={lang} c={c} realisations={realisations} />
          <MobileActionBar
            copy={shell.actionBar}
            projectsHref={`/${lang}/projects`}
            cvHref={cvHref}
            contactHref={`/${lang}#contact`}
          />
          <FloatingDock video={c.video} news={c.news} lang={lang} />
          <CommandPalette items={paletteItems(lang, c, assets, realisations)} copy={shell.palette} />
          <ReticleCursor viewLabel={lang === "fr" ? "VOIR" : "VIEW"} />
          {/* Mesure d'audience Vercel : sans cookie, donc sans bandeau de
              consentement. Site public uniquement : les visites de
              l'administration ne sont pas comptées. */}
          <Analytics />
        </div>
      </body>
    </html>
  );
}
