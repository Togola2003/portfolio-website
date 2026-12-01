import type { Metadata } from "next";
import type { Lang } from "@/content/types";
import { getContent } from "@/content/getContent";
import { getRealisations, kindLabel } from "@/content/realisations";
import { resolveSkill } from "@/lib/skill-icons";
import { normalize } from "@/components/command/search";
import { Eyebrow } from "@/components/ui";
import { alternatesFor } from "@/lib/seo";
import { CircuitField } from "@/components/circuit/CircuitField";
import { AboutTabs, type AboutData, type SkillCard, type TimelineStep } from "@/components/about/AboutTabs";

const T = {
  fr: {
    title: "À propos",
    intro: "Mon parcours, mes outils, ce que j'apprends en ce moment et ce qui m'anime en dehors.",
  },
  en: {
    title: "About",
    intro: "My background, my tools, what I am learning right now and what drives me outside work.",
  },
};

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang: raw } = await props.params;
  const lang = raw === "en" ? "en" : "fr";
  return { title: T[lang].title, description: T[lang].intro, alternates: alternatesFor(lang, "/about") };
}

/** Année la plus récente citée dans une période, pour le tri chronologique */
function lastYear(period: string): number {
  const years = period.match(/\d{4}/g);
  return years ? Math.max(...years.map(Number)) : 0;
}

export default async function AboutPage(props: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await props.params;
  const [c, all] = await Promise.all([getContent(lang), getRealisations(lang)]);
  const fr = lang === "fr";

  // ── Parcours : expériences et formation, de la plus récente à la plus ancienne ──
  const steps: TimelineStep[] = [
    ...all
      .filter((r) => r.source === "experience")
      .map((r) => ({ key: r.key, kind: kindLabel(r, lang), title: r.title, place: [r.org, r.location].filter(Boolean).join(" · "), period: r.period, href: r.href })),
    ...c.education.items.map((e, i) => ({
      key: `edu-${i}`,
      kind: fr ? "Formation" : "Education",
      title: e.title,
      place: e.place,
      period: e.period,
    })),
  ].sort((a, b) => lastYear(b.period) - lastYear(a.period));

  // ── Compétences : une carte par compétence, avec les réalisations où elle sert ──
  const corpus = all.map((r) => ({
    r,
    text: normalize([r.title, ...r.stack, ...r.tags, ...r.points, r.summary].join(" ")),
  }));
  const skills: SkillCard[] = c.skills.groups.flatMap((g) =>
    g.items.map((raw) => {
      const s = resolveSkill(raw);
      // « CATIA / 3DEXPERIENCE » → mots-clés « catia », « 3dexperience »
      const keys = s.name
        .split(/[/,()]/)
        .map((k) => normalize(k))
        .filter((k) => k.length >= 3 && !["niveau", "pratique"].includes(k));
      const usedIn = corpus
        .filter(({ text }) => keys.some((k) => new RegExp(`(^|[^a-z0-9])${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`).test(text)))
        .map(({ r }) => ({ title: r.title, href: r.href }));
      return { key: `${g.title}-${raw}`, name: s.name, level: s.level ?? "", group: g.title, brand: s.brand, family: s.family, usedIn };
    })
  );

  const data: AboutData = {
    steps,
    skills,
    groups: c.skills.groups.map((g) => g.title),
    now: c.now,
    interests: c.skills.interests,
    interestsTitle: c.skills.interestsTitle,
  };

  return (
    <div className="space-y-12">
      <header className="relative">
        <div className="pointer-events-none absolute -top-28 bottom-0 left-1/2 -z-10 w-screen -translate-x-1/2 opacity-70" aria-hidden="true">
          <CircuitField variant="band" />
        </div>
        <Eyebrow tone="signal">{c.meta.name}</Eyebrow>
        <h1 className="mt-4 text-display text-fg">{T[lang].title}</h1>
        <p className="mt-5 max-w-2xl text-[19px] leading-relaxed text-fg-2">{T[lang].intro}</p>
      </header>
      <AboutTabs data={data} lang={lang} />
    </div>
  );
}
