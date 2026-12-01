import Image from "next/image";
import Link from "next/link";
import type { Assets, Lang, SiteContent } from "@/content/types";
import type { Realisation } from "@/content/realisations";
import { kindLabel, REALISATION_LABELS } from "@/content/realisations";
import { Button, Chip, LockCorners, Reveal, SectionHeading, StatusPill } from "@/components/ui";
import { IconArrowRight, IconDownload, IconLinkedIn, IconPhone, IconPin } from "@/components/icons";
import { CopyEmail } from "./CopyEmail";

const pad = (n: number) => String(n).padStart(2, "0");

/* ═══════════════════════════════════════════════════════════════
   Réalisations phares : des cartes qui s'empilent au défilement
   ═══════════════════════════════════════════════════════════════ */

export function Featured({ items, lang }: { items: Realisation[]; lang: Lang }) {
  const fr = lang === "fr";
  const L = REALISATION_LABELS[lang];
  return (
    <section aria-labelledby="phares" className="space-y-10">
      <SectionHeading index="01" eyebrow={fr ? "Réalisations phares" : "Featured work"} title={fr ? "Ce que je construis" : "What I build"} id="phares">
        {fr
          ? "Trois réalisations, de la conception à l'objet qui fonctionne. Les autres sont sur le convoyeur et dans la page dédiée."
          : "Three projects, from design to a working object. The others are on the conveyor and on the work page."}
      </SectionHeading>

      {/* Chaque carte reste collée en haut le temps que la suivante vienne la recouvrir */}
      <ol className="space-y-8">
        {items.map((r, i) => (
          <li key={r.key} className="sticky" style={{ top: `calc(var(--nav-h) + 1rem + ${i * 14}px)` }}>
            <Link
              href={r.href}
              data-cursor="view"
              className="group grid overflow-hidden rounded-[28px] border border-white/10 bg-panel shadow-[0_-24px_60px_-30px_rgba(0,0,0,0.9)] outline-none focus-visible:border-signal lg:grid-cols-12"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-night-deep lg:col-span-7 lg:aspect-auto lg:min-h-[440px]">
                {r.images[0] && (
                  <Image
                    src={r.images[0]}
                    alt=""
                    fill
                    sizes="(max-width: 1024px) 100vw, 680px"
                    className="object-cover transition-transform duration-700 ease-precise group-hover:scale-[1.03]"
                  />
                )}
                <LockCorners />
              </div>
              <div className="flex flex-col p-6 sm:p-10 lg:col-span-5">
                <p className="flex items-center justify-between font-mono text-label uppercase">
                  <span className="text-signal">
                    {pad(i + 1)} / {pad(items.length)}
                  </span>
                  <span className="text-fg-3">
                    {kindLabel(r, lang)} · {r.period}
                  </span>
                </p>
                <h3 className="mt-6 text-balance text-[clamp(1.75rem,1.2rem+1.6vw,2.5rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-fg">
                  {r.title}
                </h3>
                {r.summary && <p className="mt-4 text-[17px] leading-relaxed text-fg-2">{r.summary}</p>}
                {r.solution && (
                  <p className="mt-5 border-l-2 border-signal/60 pl-4 text-[15px] leading-relaxed text-fg-2">{r.solution}</p>
                )}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-8">
                  <div className="flex flex-wrap gap-2">
                    {r.domains.slice(0, 3).map((d) => (
                      <Chip key={d}>{L.domains[d]}</Chip>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-signal">
                    {fr ? "Voir l'étude de cas" : "Read the case study"}
                    <IconArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ol>

      <Link href={`/${lang}/projects`} className="inline-flex items-center gap-2 font-semibold text-signal hover:text-signal-hi">
        {fr ? "Voir toutes les réalisations" : "See all work"}
        <IconArrowRight className="h-4 w-4" />
      </Link>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Bandeau de preuves
   ═══════════════════════════════════════════════════════════════ */

export function Proofs({ proofs, lang }: { proofs: string[]; lang: Lang }) {
  return (
    <section aria-label={lang === "fr" ? "En bref" : "In short"} className="border-y border-white/8 bg-night-deep/80">
      <ul className="mx-auto grid max-w-6xl grid-cols-1 divide-white/8 px-4 sm:grid-cols-2 sm:divide-x lg:grid-cols-4">
        {proofs.map((p, i) => {
          const [head, ...rest] = p.split("·");
          return (
            <Reveal as="li" key={p} index={i} className="py-7 sm:px-6 first:sm:pl-0">
              <span className="font-mono text-label text-signal">{pad(i + 1)}</span>
              <p className="mt-3 text-[17px] font-semibold text-fg">{head.trim()}</p>
              {rest.length > 0 && (
                <p className="mt-1 font-mono text-[12px] uppercase tracking-[0.1em] text-fg-2">{rest.join("·").trim()}</p>
              )}
            </Reveal>
          );
        })}
      </ul>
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
      <SectionHeading index="02" eyebrow={fr ? "À propos" : "About"} title={fr ? "Ma façon de travailler" : "How I work"} id="principes" />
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
        <p className="font-mono text-label uppercase text-signal">03 / {fr ? "Document" : "Document"}</p>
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
      <p className="font-mono text-label uppercase text-signal">04 / Contact</p>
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
