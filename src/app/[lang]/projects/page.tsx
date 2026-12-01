import { Suspense } from "react";
import type { Metadata } from "next";
import type { Lang } from "@/content/types";
import { getContent } from "@/content/getContent";
import { getRealisations, kindLabel, REALISATION_LABELS } from "@/content/realisations";
import { Explorer, StaticGrid, type ExplorerCopy, type ExplorerItem } from "@/components/realisation/Explorer";
import { CircuitField } from "@/components/circuit/CircuitField";
import { Eyebrow } from "@/components/ui";
import { alternatesFor } from "@/lib/seo";

const T = {
  fr: {
    title: "Projets et expériences",
    eyebrow: "Réalisations",
    intro:
      "Ce que je sais concevoir, construire et faire tourner : projets d'école, projets personnels, stages et entrepreneuriat.",
    explorer: {
      type: "Type",
      domain: "Domaine",
      all: "Tout",
      projects: "Projets",
      experiences: "Expériences",
      results: "résultats",
      grid: "Grille",
      list: "Liste",
      view: "Affichage",
      empty: "Aucune réalisation ne correspond à ces filtres.",
      reset: "Effacer les filtres",
    },
  },
  en: {
    title: "Projects and experience",
    eyebrow: "Work",
    intro: "What I can design, build and make work: school projects, personal projects, internships and entrepreneurship.",
    explorer: {
      type: "Type",
      domain: "Field",
      all: "All",
      projects: "Projects",
      experiences: "Experience",
      results: "results",
      grid: "Grid",
      list: "List",
      view: "View",
      empty: "No project matches these filters.",
      reset: "Clear filters",
    },
  },
};

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang: rawLang } = await props.params;
  const lang = rawLang === "en" ? "en" : "fr";
  return { title: T[lang].title, description: T[lang].intro, alternates: alternatesFor(lang, "/projects") };
}

export default async function RealisationsPage(props: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await props.params;
  const [c, all] = await Promise.all([getContent(lang), getRealisations(lang)]);
  const t = T[lang];

  const copy: ExplorerCopy = { ...t.explorer, ...REALISATION_LABELS[lang] };
  const items: ExplorerItem[] = all.map((r) => ({
    key: r.key,
    href: r.href,
    source: r.source,
    kind: r.kind,
    kindText: kindLabel(r, lang),
    title: r.title,
    org: r.org,
    period: r.period,
    summary: r.summary,
    domains: r.domains,
    image: r.images[0],
  }));

  return (
    <div className="space-y-12">
      <header className="relative">
        <div className="pointer-events-none absolute -top-28 bottom-0 left-1/2 -z-10 w-screen -translate-x-1/2 opacity-70" aria-hidden="true">
          <CircuitField variant="band" />
        </div>
        <Eyebrow index={String(items.length).padStart(2, "0")} tone="signal">
          {t.eyebrow}
        </Eyebrow>
        <h1 className="mt-4 max-w-3xl text-display text-fg">{t.title}</h1>
        <p className="mt-5 max-w-2xl text-[19px] leading-relaxed text-fg-2">{c.projects.intro || t.intro}</p>
      </header>

      <Suspense fallback={<StaticGrid items={items} copy={copy} />}>
        <Explorer items={items} copy={copy} />
      </Suspense>
    </div>
  );
}
