import Image from "next/image";
import Link from "next/link";
import type { Assets, Lang, SiteContent } from "@/content/types";
import type { Realisation } from "@/content/realisations";
import { kindLabel } from "@/content/realisations";
import type { SkillCard } from "@/components/about/AboutTabs";
import { Button, Reveal, SectionHeading, StatusPill } from "@/components/ui";
import { IconArrowRight, IconDownload, IconGitHub, IconLinkedIn, IconPhone, IconPin } from "@/components/icons";
import { CopyEmail } from "./CopyEmail";

const pad = (n: number) => String(n).padStart(2, "0");

/* ═══════════════════════════════════════════════════════════════
   Compétences : groupées, sans jauge, chacune reliée à sa preuve
   ═══════════════════════════════════════════════════════════════ */

export function SkillsBand({ groups, lang }: { groups: { title: string; skills: SkillCard[] }[]; lang: Lang }) {
  const fr = lang === "fr";
  return (
    <div>
      <dl className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-panel/50">
        {groups.map((g) => (
          <div key={g.title} className="grid gap-1.5 px-5 py-4 sm:grid-cols-[12rem_1fr] sm:gap-6 sm:px-6">
            <dt className="text-[15px] font-semibold text-fg">{g.title}</dt>
            <dd className="text-[15px] leading-relaxed text-fg-2">
              {g.skills.map((s, i) => (
                <span key={s.key}>
                  {s.usedIn[0] ? (
                    <Link
                      href={s.usedIn[0].href}
                      title={`${fr ? "Prouvé par" : "Shown in"} : ${s.usedIn.map((u) => u.title).join(", ")}`}
                      className="text-fg underline decoration-signal/50 underline-offset-4 transition-colors hover:text-signal-hi hover:decoration-signal"
                    >
                      {s.name}
                    </Link>
                  ) : (
                    s.name
                  )}
                  {i < g.skills.length - 1 && <span className="text-fg-3"> · </span>}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-fg-3">
        {fr ? "Souligné : mène au projet qui le prouve." : "Underlined: leads to the project that shows it."}
      </p>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Réalisations phares : rôle, résultat vérifiable, code
   ═══════════════════════════════════════════════════════════════ */

function teamLabel(n: number, fr: boolean): string {
  if (n === 1) return fr ? "Individuel" : "Individual";
  if (n === 2) return fr ? "En binôme" : "Two-person team";
  if (n > 2) return fr ? `En équipe de ${n}` : `Team of ${n}`;
  return "";
}

export function Featured({ items, lang }: { items: Realisation[]; lang: Lang }) {
  const fr = lang === "fr";
  const status = { estimation: fr ? "Calcul" : "Calculated", simulation: "Simulation" } as const;
  return (
    <section id="realisations" aria-labelledby="phares" className="space-y-10">
      <SectionHeading index="02" eyebrow={fr ? "Réalisations phares" : "Featured work"} title={fr ? "Ce que je construis" : "What I build"} id="phares">
        {fr
          ? "Trois projets, avec mon rôle, un résultat vérifiable et le code quand il est public."
          : "Three projects, with my role, a verifiable result and the code when it is public."}
      </SectionHeading>

      <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((r) => {
          const team = teamLabel(r.teamSize, fr);
          return (
            <li key={r.key} className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-panel/60 transition-colors hover:border-signal/40">
              <Link href={r.href} tabIndex={-1} aria-hidden="true" className="relative block aspect-[16/10] overflow-hidden bg-night-deep">
                {r.images[0] && (
                  <Image src={r.images[0]} alt="" fill sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 380px" className="object-cover" />
                )}
              </Link>
              <div className="flex flex-1 flex-col p-6">
                <p className="font-mono text-label uppercase text-fg-3">
                  {kindLabel(r, lang)} · {r.period}
                </p>
                <h3 className="mt-3 text-[21px] font-semibold leading-snug tracking-[-0.02em] text-fg">
                  <Link href={r.href} className="transition-colors hover:text-signal-hi">
                    {r.title}
                  </Link>
                </h3>
                {team && <p className="mt-1.5 text-sm text-fg-2">{team}</p>}
                <p className="mt-4 text-[15px] leading-relaxed text-fg">
                  {r.result && r.resultStatus !== "reel" && (
                    <span className="mr-2 rounded-md border border-white/15 px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.08em] text-fg-2">
                      {status[r.resultStatus]}
                    </span>
                  )}
                  {r.result || r.summary}
                </p>
                <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 pt-6 text-sm font-semibold">
                  <Link href={r.href} className="inline-flex items-center gap-1.5 text-signal transition-colors hover:text-signal-hi">
                    {fr ? "Étude de cas" : "Case study"}
                    <IconArrowRight className="h-4 w-4" />
                  </Link>
                  {r.repo && (
                    <a href={r.repo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-fg-2 transition-colors hover:text-fg">
                      <IconGitHub className="h-4 w-4" />
                      {fr ? "Code" : "Code"}
                    </a>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <Link href={`/${lang}/projects`} className="inline-flex items-center gap-2 font-semibold text-signal hover:text-signal-hi">
        {fr ? "Tous les projets et expériences" : "All projects and experience"}
        <IconArrowRight className="h-4 w-4" />
      </Link>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Aperçu « À propos » : trois principes
   ═══════════════════════════════════════════════════════════════ */

export function Principles({ c, lang }: { c: SiteContent; lang: Lang }) {
  const fr = lang === "fr";
  return (
    <section id="about" aria-labelledby="principes" className="space-y-10">
      <SectionHeading index="03" eyebrow={fr ? "À propos" : "About"} title={fr ? "Ma façon de travailler" : "How I work"} id="principes" />
      <ol className="grid gap-4 md:grid-cols-3">
        {c.home.principles.map((p, i) => (
          <Reveal as="li" key={p.title} index={i} className="rounded-2xl border border-white/10 bg-panel/60 p-6 sm:p-7">
            <span className="font-mono text-label text-signal">{pad(i + 1)}</span>
            <h3 className="mt-4 text-[21px] font-semibold tracking-[-0.02em] text-fg">{p.title}</h3>
            <p className="mt-3 text-[15.5px] leading-relaxed text-fg-2">{p.text}</p>
          </Reveal>
        ))}
      </ol>
      <Link href={`/${lang}/about`} className="inline-flex items-center gap-2 font-semibold text-signal hover:text-signal-hi">
        {fr ? "Parcours, compétences et centres d'intérêt" : "Background, skills and interests"}
        <IconArrowRight className="h-4 w-4" />
      </Link>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Bloc CV
   ═══════════════════════════════════════════════════════════════ */

function formatDate(iso: string, lang: Lang): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(`${iso}T12:00:00`)
  );
}

function download(url: string, file: string): string {
  if (!url.startsWith("http")) return url;
  return `${url}${url.includes("?") ? "&" : "?"}download=${encodeURIComponent(file)}`;
}

export function CvBlock({ assets, name, lang }: { assets: Assets; name: string; lang: Lang }) {
  const fr = lang === "fr";
  const updated = formatDate(assets.cvUpdated, lang);
  return (
    <section id="cv" aria-labelledby="cv-title" className="grid items-center gap-12 rounded-[28px] border border-white/10 bg-panel/50 p-6 sm:p-10 lg:grid-cols-12">
      {/* Feuille de CV stylisée : inclinée, elle se redresse au survol */}
      <Link
        href={`/${lang}/resume`}
        aria-label={fr ? `${name}, voir mon CV` : `${name}, see my resume`}
        className="group relative mx-auto w-full max-w-[300px] lg:col-span-5"
      >
        <div className="relative aspect-[210/297] rotate-[-4deg] rounded-xl bg-[#f5f7fa] p-5 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.9)] transition-transform duration-500 ease-precise group-hover:rotate-0 group-hover:scale-[1.02] group-focus-visible:rotate-0">
          <div className="flex gap-3">
            <div className="h-14 w-11 rounded bg-[#cfd8e3]" />
            <div className="flex-1 space-y-1.5 pt-1">
              <p className="text-[11px] font-semibold leading-tight text-[#0b1a2e]">{name}</p>
              <div className="h-1.5 w-3/4 rounded bg-[#22d3ee]" />
              <div className="h-1.5 w-1/2 rounded bg-[#cfd8e3]" />
            </div>
          </div>
          {[0, 1, 2].map((block) => (
            <div key={block} className="mt-5 space-y-1.5">
              <div className="h-1.5 w-1/3 rounded bg-[#0b1a2e]/70" />
              {[92, 84, 88, 60].map((w, i) => (
                <div key={i} className="h-1 rounded bg-[#cfd8e3]" style={{ width: `${w}%` }} />
              ))}
            </div>
          ))}
          <span className="absolute bottom-3 right-4 font-mono text-[9px] tracking-[0.14em] text-[#4a5d73]">CV · 1 / 1</span>
        </div>
      </Link>

      <div className="lg:col-span-7">
        <p className="font-mono text-label uppercase text-signal">04 / {fr ? "Document" : "Document"}</p>
        <h2 id="cv-title" className="mt-3 text-title text-fg">
          {fr ? "Mon CV en une page" : "My resume on one page"}
        </h2>
        <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-fg-2">
          {fr
            ? "Formation, expériences, projets et compétences, à télécharger en français ou en anglais."
            : "Education, experience, projects and skills, to download in French or English."}
        </p>
        {updated && (
          <p className="mt-2 font-mono text-[12px] uppercase tracking-[0.1em] text-fg-3">
            {fr ? "Mis à jour le" : "Updated on"} {updated}
          </p>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href={download(assets.cvUrl, "CV-Togola-FR.pdf")} external icon={<IconDownload className="h-4 w-4" />}>
            {fr ? "Télécharger (FR)" : "Download (FR)"}
          </Button>
          {assets.cvEnUrl && (
            <Button href={download(assets.cvEnUrl, "CV-Togola-EN.pdf")} external variant="secondary" icon={<IconDownload className="h-4 w-4" />}>
              Download (EN)
            </Button>
          )}
          <Button href={`/${lang}/resume`} variant="ghost">
            {fr ? "Lire en ligne" : "Read online"}
          </Button>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Contact
   ═══════════════════════════════════════════════════════════════ */

export function ContactBlock({ c, lang }: { c: SiteContent; lang: Lang }) {
  const fr = lang === "fr";
  const k = c.contact;
  return (
    <section id="contact" aria-labelledby="contact-title" className="pb-8">
      <p className="font-mono text-label uppercase text-signal">05 / Contact</p>
      <h2 id="contact-title" className="mt-4 max-w-4xl text-balance text-display text-fg">
        {c.home.contactTitle}
      </h2>
      {c.status.available && (
        <StatusPill className="mt-8" label={fr ? "Disponible" : "Available"} text={c.status.long} />
      )}
      {k.email && (
        <div className="mt-10">
          <CopyEmail
            email={k.email}
            copy={
              fr
                ? { copy: "Copier", copied: "Adresse copiée", failed: "Copie impossible" }
                : { copy: "Copy", copied: "Address copied", failed: "Copy failed" }
            }
          />
        </div>
      )}
      <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[15px]">
        {k.linkedin && (
          <li>
            <a href={k.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-fg-2 hover:text-signal">
              <IconLinkedIn className="h-5 w-5" />
              LinkedIn
            </a>
          </li>
        )}
        {k.github && (
          <li>
            <a href={k.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-fg-2 hover:text-signal">
              <IconGitHub className="h-5 w-5" />
              GitHub
            </a>
          </li>
        )}
        {k.phone && (
          <li>
            <a href={`tel:${k.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 text-fg-2 hover:text-signal">
              <IconPhone className="h-5 w-5" />
              {k.phone}
            </a>
          </li>
        )}
        {k.location && (
          <li className="inline-flex items-center gap-2 text-fg-3">
            <IconPin className="h-5 w-5" />
            {k.location}
          </li>
        )}
      </ul>
    </section>
  );
}
