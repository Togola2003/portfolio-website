"use client";

import { useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring } from "framer-motion";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";
import type { Lang, NowContent } from "@/content/types";
import type { ResolvedSkill } from "@/lib/skill-icons";
import { Reveal } from "@/components/ui";
import { IconArrowRight } from "@/components/icons";
import { SkillIcon } from "./SkillIcon";
import styles from "./about.module.css";

export interface TimelineStep {
  key: string;
  kind: string;
  title: string;
  place: string;
  period: string;
  href?: string;
}

export interface SkillCard {
  key: string;
  name: string;
  level: string;
  group: string;
  brand?: ResolvedSkill["brand"];
  family: ResolvedSkill["family"];
  usedIn: { title: string; href: string }[];
}

export interface AboutData {
  steps: TimelineStep[];
  skills: SkillCard[];
  groups: string[];
  now: NowContent;
  interests: string[];
  /** Nom de l'onglet, saisi dans l'admin (repli : « Intérêts ») */
  interestsTitle?: string;
}

const TABS = ["parcours", "competences", "maintenant", "interets"] as const;
type Tab = (typeof TABS)[number];

const COPY = {
  fr: {
    tabs: { parcours: "Parcours", competences: "Compétences", maintenant: "Maintenant", interets: "Intérêts" },
    label: "Sections de la page À propos",
    all: "Tout",
    level: "Niveau",
    usedIn: "Utilisée dans",
    notUsed: "Pas encore reliée à une réalisation publiée.",
    pick: "Choisissez une compétence pour voir où je l'ai utilisée.",
    open: "Voir la fiche",
    updated: "Mis à jour le",
    nowIntro: "Ce que j'apprends en ce moment, en dehors des cours.",
    locale: "fr-FR",
  },
  en: {
    tabs: { parcours: "Background", competences: "Skills", maintenant: "Now", interets: "Interests" },
    label: "About page sections",
    all: "All",
    level: "Level",
    usedIn: "Used in",
    notUsed: "Not linked to a published project yet.",
    pick: "Pick a skill to see where I used it.",
    open: "Open the case study",
    updated: "Updated on",
    nowIntro: "What I am learning right now, outside of classes.",
    locale: "en-GB",
  },
};

const pad = (n: number) => String(n).padStart(2, "0");

// L'onglet actif vit dans l'adresse (#competences…) : un lien direct se partage
const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};
const readHash = () => window.location.hash.slice(1);

/**
 * Page À propos en quatre onglets, au modèle ARIA « tabs » : flèches gauche
 * et droite pour passer d'un onglet à l'autre, Début et Fin pour les bords.
 */
export function AboutTabs({ data, lang }: { data: AboutData; lang: Lang }) {
  const t = COPY[lang];
  const hash = useSyncExternalStore(subscribe, readHash, () => "");
  const active: Tab = (TABS as readonly string[]).includes(hash) ? (hash as Tab) : "parcours";
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ parcours: null, competences: null, maintenant: null, interets: null });

  const select = (tab: Tab, focus = false) => {
    // L'adresse change sans saut de page ni entrée d'historique supplémentaire
    window.history.replaceState(null, "", `#${tab}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    if (focus) tabRefs.current[tab]?.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    const i = TABS.indexOf(active);
    const to =
      e.key === "ArrowRight" ? TABS[(i + 1) % TABS.length] :
      e.key === "ArrowLeft" ? TABS[(i - 1 + TABS.length) % TABS.length] :
      e.key === "Home" ? TABS[0] :
      e.key === "End" ? TABS[TABS.length - 1] : null;
    if (to) {
      e.preventDefault();
      select(to, true);
    }
  };

  return (
    <div className="space-y-10">
      <div
        role="tablist"
        aria-label={t.label}
        onKeyDown={onKey}
        className="sticky top-[calc(var(--nav-h)+0.5rem)] z-30 flex gap-1 overflow-x-auto rounded-2xl border border-white/10 bg-night/85 p-1.5 backdrop-blur-xl [scrollbar-width:none]"
      >
        {TABS.map((tab, i) => (
          <button
            key={tab}
            ref={(el) => {
              tabRefs.current[tab] = el;
            }}
            role="tab"
            id={`tab-${tab}`}
            aria-selected={active === tab}
            aria-controls={`panel-${tab}`}
            tabIndex={active === tab ? 0 : -1}
            onClick={() => select(tab)}
            className={`relative isolate flex h-11 shrink-0 items-center gap-2 rounded-xl px-4 text-[15px] font-medium transition-colors sm:flex-1 sm:justify-center ${
              active === tab ? "text-signal-ink" : "text-fg-2 hover:text-fg"
            }`}
          >
            {active === tab && <motion.span layoutId="about-tab" className="absolute inset-0 -z-10 rounded-xl bg-signal" transition={{ duration: 0.3 }} />}
            <span className="font-mono text-[11px] opacity-70">{pad(i + 1)}</span>
            {tab === "interets" && data.interestsTitle ? data.interestsTitle : t.tabs[tab]}
          </button>
        ))}
      </div>

      {TABS.map((tab) => (
        <section
          key={tab}
          role="tabpanel"
          id={`panel-${tab}`}
          aria-labelledby={`tab-${tab}`}
          hidden={active !== tab}
          tabIndex={0}
          className="outline-none"
        >
          {tab === "parcours" && <Timeline steps={data.steps} t={t} />}
          {tab === "competences" && <Skills skills={data.skills} groups={data.groups} t={t} />}
          {tab === "maintenant" && <Now now={data.now} t={t} />}
          {tab === "interets" && <Interests items={data.interests} />}
        </section>
      ))}
    </div>
  );
}

type Copy = (typeof COPY)[Lang];

/* ── Parcours : frise verticale tracée par la ligne cyan ── */
function Timeline({ steps, t }: { steps: TimelineStep[]; t: Copy }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduced = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <ol ref={ref} className="relative space-y-6 pl-10 sm:pl-14">
      <span aria-hidden="true" className="absolute bottom-2 left-[11px] top-2 w-px bg-white/10 sm:left-[15px]" />
      <motion.span
        aria-hidden="true"
        className={`${styles.rail} absolute bottom-2 left-[11px] top-2 w-px bg-signal sm:left-[15px]`}
        style={{ scaleY: reduced ? 1 : scaleY }}
      />
      {steps.map((s, i) => (
        <Reveal as="li" key={s.key} index={i % 3} eager={i < 2} className="relative">
          <span
            aria-hidden="true"
            className={`${styles.dot} absolute -left-10 top-6 h-[23px] w-[23px] rounded-full border-2 border-white/25 bg-night sm:-left-14 sm:h-[31px] sm:w-[31px]`}
          />
          <StepCard s={s} t={t} />
        </Reveal>
      ))}
    </ol>
  );
}

function StepCard({ s, t }: { s: TimelineStep; t: Copy }) {
  const body = (
    <>
      <p className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.12em]">
        <span className="text-signal">{s.kind}</span>
        <span className="text-fg-3">{s.period}</span>
      </p>
      <p className="mt-2 text-[19px] font-semibold leading-snug tracking-[-0.01em] text-fg">{s.title}</p>
      {s.place && <p className="mt-1 text-[15px] text-fg-2">{s.place}</p>}
      {s.href && (
        <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-signal">
          {t.open}
          <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </span>
      )}
    </>
  );
  const box = "block rounded-2xl border border-white/10 bg-panel/60 p-5 sm:p-6";
  return s.href ? (
    <Link href={s.href} data-cursor="view" className={`group ${box} transition-colors hover:border-signal/40`}>
      {body}
    </Link>
  ) : (
    <div className={box}>{body}</div>
  );
}

/* ── Compétences : des cubes qui flottent, une fiche au clic ── */
function Skills({ skills, groups, t }: { skills: SkillCard[]; groups: string[]; t: Copy }) {
  const [group, setGroup] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const shown = skills.filter((s) => !group || s.group === group);
  const current = skills.find((s) => s.key === selected) ?? null;

  const choose = (key: string) => {
    setSelected(key === selected ? null : key);
    // Sur téléphone, la fiche est sous la grille : on l'amène à l'écran
    window.setTimeout(() => detailRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
  };

  return (
    <div className="space-y-8">
      <div
        role="group"
        aria-label={t.tabs.competences}
        className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {[null, ...groups].map((g) => (
          <button
            key={g ?? "all"}
            type="button"
            aria-pressed={group === g}
            onClick={() => setGroup(g)}
            className={`h-10 shrink-0 whitespace-nowrap rounded-lg border px-3.5 font-mono text-[11.5px] uppercase tracking-[0.1em] transition-colors ${
              group === g ? "border-signal/60 bg-signal/12 text-signal" : "border-white/10 text-fg-2 hover:border-white/25 hover:text-fg"
            }`}
          >
            {g ?? t.all}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:col-span-8 xl:grid-cols-5">
          {shown.map((s, i) => (
            <li key={s.key}>
              <button
                type="button"
                aria-pressed={selected === s.key}
                onClick={() => choose(s.key)}
                style={{ "--float-dur": `${4.2 + (i % 5) * 0.55}s`, "--float-delay": `${-(i % 7) * 0.6}s` } as CSSProperties}
                className={`${styles.cube} flex aspect-square w-full flex-col items-center justify-center gap-2.5 rounded-2xl border p-2 text-center ${
                  selected === s.key ? "border-signal bg-signal/10" : "border-white/10 bg-panel/70 hover:border-signal/50"
                }`}
              >
                <SkillIcon skill={s} />
                <span className="line-clamp-2 text-[12.5px] font-medium leading-tight text-fg sm:text-[13.5px]">{s.name}</span>
              </button>
            </li>
          ))}
        </ul>

        <div ref={detailRef} aria-live="polite" className="lg:col-span-4">
          <div className="rounded-2xl border border-white/10 bg-night-deep/80 p-6 lg:sticky lg:top-[calc(var(--nav-h)+5rem)]">
            {current ? (
              <>
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-panel">
                    <SkillIcon skill={current} size={24} />
                  </span>
                  <div>
                    <p className="text-[19px] font-semibold text-fg">{current.name}</p>
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-fg-3">{current.group}</p>
                  </div>
                </div>
                {current.level && (
                  <p className="mt-5 text-[15px] text-fg-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-signal">{t.level} · </span>
                    {current.level}
                  </p>
                )}
                <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.12em] text-signal">{t.usedIn}</p>
                {current.usedIn.length ? (
                  <ul className="mt-2 space-y-1.5">
                    {current.usedIn.map((r) => (
                      <li key={r.href}>
                        <Link href={r.href} className="inline-flex items-start gap-2 text-[15px] text-fg hover:text-signal">
                          <IconArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-signal" />
                          {r.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-[15px] text-fg-3">{t.notUsed}</p>
                )}
              </>
            ) : (
              <p className="text-[15px] leading-relaxed text-fg-2">{t.pick}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Maintenant ── */
function Now({ now, t }: { now: NowContent; t: Copy }) {
  const date = now.date
    ? new Intl.DateTimeFormat(t.locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${now.date}T12:00:00`))
    : "";
  return (
    <div className="max-w-3xl space-y-6">
      <p className="text-[17px] leading-relaxed text-fg-2">{t.nowIntro}</p>
      <ol className="divide-y divide-white/10 border-y border-white/10">
        {now.items.map((item, i) => (
          <li key={item} className="grid grid-cols-[2.5rem_1fr] gap-3 py-5">
            <span className="pt-1 font-mono text-[12px] text-signal">{pad(i + 1)}</span>
            <span className="text-[18px] leading-relaxed text-fg">{item}</span>
          </li>
        ))}
      </ol>
      {date && (
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-fg-3">
          {t.updated} {date}
        </p>
      )}
    </div>
  );
}

/* ── Intérêts ── */
function Interests({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-3">
      {items.map((item) => (
        <li key={item} className="rounded-full border border-white/12 bg-panel/60 px-5 py-3 text-[16px] text-fg">
          {item}
        </li>
      ))}
    </ul>
  );
}
