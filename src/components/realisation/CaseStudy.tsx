import Image from "next/image";
import Link from "next/link";
import type { Lang } from "@/content/types";
import type { Realisation } from "@/content/realisations";
import { kindLabel, REALISATION_LABELS } from "@/content/realisations";
import { CircuitField } from "@/components/circuit/CircuitField";
import { Chip, Eyebrow, LockCorners, Reveal, ScanFrame } from "@/components/ui";
import { IconArrowLeft, IconArrowRight, IconGitHub } from "@/components/icons";
import { Gallery } from "./Gallery";
import { LoopVideo } from "./LoopVideo";
import { jsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

const T = {
  fr: {
    back: "Projets et expériences",
    code: "Voir le code",
    sheet: "Fiche technique",
    type: "Type",
    period: "Période",
    org: "Organisme",
    place: "Lieu",
    domains: "Domaines",
    tools: "Outils",
    ref: "Réf.",
    context: "Contexte",
    role: "Mon rôle",
    decisions: "Décisions clés",
    result: "Résultat",
    team: "Équipe",
    teamOf: (n: number) => `${n} personnes`,
    status: { reel: "", estimation: "Estimation", simulation: "Simulation" },
    statusNote: { reel: "", estimation: "Valeur estimée, pas encore mesurée.", simulation: "Résultat issu d'une simulation, pas d'une mesure réelle." },
    solution: "Solution retenue",
    work: "Ce que j'ai fait",
    constraints: "Contraintes",
    results: "Résultats",
    lesson: "Ce que j'en retiens",
    plate: "Planche",
    next: "Réalisation suivante",
    previous: "Précédente",
    narrative: { approach: "Démarche", design: "Conception", build: "Réalisation", testing: "Essais et validation" },
    gallery: { open: "Agrandir", close: "Fermer", previous: "Image précédente", next: "Image suivante", figure: "Fig." },
  },
  en: {
    back: "Projects and experience",
    code: "See the code",
    sheet: "Technical sheet",
    type: "Type",
    period: "Period",
    org: "Organisation",
    place: "Location",
    domains: "Fields",
    tools: "Tools",
    ref: "Ref.",
    context: "Context",
    role: "My role",
    decisions: "Key decisions",
    result: "Result",
    team: "Team",
    teamOf: (n: number) => `${n} people`,
    status: { reel: "", estimation: "Estimate", simulation: "Simulation" },
    statusNote: { reel: "", estimation: "Estimated value, not measured yet.", simulation: "Result from a simulation, not a real-world measurement." },
    solution: "Chosen solution",
    work: "What I did",
    constraints: "Constraints",
    results: "Results",
    lesson: "What I took from it",
    plate: "Plate",
    next: "Next project",
    previous: "Previous",
    narrative: { approach: "Approach", design: "Design", build: "Build", testing: "Testing and validation" },
    gallery: { open: "Enlarge", close: "Close", previous: "Previous image", next: "Next image", figure: "Fig." },
  },
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Gabarit d'étude de cas, commun aux projets et aux expériences.
 *
 * En-tête : titre et cartouche technique (le bloc-titre d'un plan de CAO).
 * Puis le visuel principal, des sections numérotées qui n'apparaissent que
 * si elles sont remplies dans l'admin, la planche d'images et la
 * réalisation suivante. Tout texte posé sur une image a un fond opaque.
 */
export function CaseStudy({
  r,
  index,
  total,
  next,
  lang,
  authorName,
}: {
  r: Realisation;
  index: number;
  total: number;
  next: Realisation | null;
  lang: Lang;
  /** Auteur, pour les données structurées */
  authorName: string;
}) {
  const t = T[lang];
  const L = REALISATION_LABELS[lang];
  const code = `${r.source === "project" ? "PRJ" : "EXP"}-${pad(index + 1)}`;

  // Sections numérotées, dans l'ordre de lecture, seulement si elles existent
  const sections: { id: string; title: string; body: React.ReactNode }[] = [];
  if (r.context) sections.push({ id: "contexte", title: t.context, body: <Lead>{r.context}</Lead> });
  if (r.role) sections.push({ id: "role", title: t.role, body: <Lead>{r.role}</Lead> });
  if (r.constraints.length) sections.push({ id: "contraintes", title: t.constraints, body: <Spec items={r.constraints} /> });
  if (r.solution) sections.push({ id: "solution", title: t.solution, body: <Lead>{r.solution}</Lead> });
  if (r.decisions.length) sections.push({ id: "decisions", title: t.decisions, body: <Decisions items={r.decisions} /> });
  for (const n of r.narrative) sections.push({ id: n.label, title: t.narrative[n.label], body: <Prose>{n.body}</Prose> });
  if (r.points.length) sections.push({ id: "realisation", title: t.work, body: <Spec items={r.points} /> });
  if (r.result || r.results.length) {
    sections.push({
      id: "resultats",
      title: r.result ? t.result : t.results,
      body: (
        <div className="space-y-5">
          {r.resultStatus !== "reel" && (
            <p className="inline-flex items-center gap-2 rounded-md border border-signal/40 bg-signal/10 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-signal">
              {t.status[r.resultStatus]}
              <span className="normal-case tracking-normal text-fg-2">· {t.statusNote[r.resultStatus]}</span>
            </p>
          )}
          {r.result && <Lead>{r.result}</Lead>}
          {r.results.length > 0 && <Spec items={r.results} />}
        </div>
      ),
    });
  }

  const rows: [string, string][] = [
    [t.type, kindLabel(r, lang)],
    [t.period, r.period],
    ...(r.org ? [[t.org, r.org] as [string, string]] : []),
    ...(r.teamSize > 1 ? [[t.team, t.teamOf(r.teamSize)] as [string, string]] : []),
    ...(r.location ? [[t.place, r.location] as [string, string]] : []),
    ...(r.domains.length ? [[t.domains, r.domains.map((d) => L.domains[d]).join(" · ")] as [string, string]] : []),
    ...(r.stack.length ? [[t.tools, r.stack.join(" · ")] as [string, string]] : []),
    [t.ref, `${code} / ${pad(total)}`],
  ];

  const [cover, ...rest] = r.images;

  // Données structurées : l'œuvre (projet ou expérience) et son auteur
  const work = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: r.title,
    description: r.summary,
    url: `${SITE_URL}${r.href}`,
    image: r.images[0],
    inLanguage: lang,
    keywords: [...r.tags, ...r.stack].join(", ") || undefined,
    temporalCoverage: r.period || undefined,
    creator: { "@type": "Person", name: authorName },
  };

  return (
    <article className="space-y-16 sm:space-y-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(work) }} />
      {/* ── En-tête ── */}
      <header className="relative">
        <div className="pointer-events-none absolute -top-28 bottom-0 left-1/2 -z-10 w-screen -translate-x-1/2 opacity-60" aria-hidden="true">
          <CircuitField variant="band" />
        </div>
        <Link
          href={`/${lang}/projects`}
          className="inline-flex items-center gap-2 font-mono text-label uppercase text-fg-2 transition-colors hover:text-signal"
        >
          <IconArrowLeft className="h-4 w-4" />
          {t.back}
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow tone="signal">
              {kindLabel(r, lang)} · {r.period}
            </Eyebrow>
            <h1 className="mt-4 text-balance text-title text-fg sm:text-display">{r.title}</h1>
            {r.summary && <p className="mt-5 max-w-2xl text-lead text-fg-2">{r.summary}</p>}
            {r.tags.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {r.tags.map((tag) => (
                  <Chip key={tag}>{tag}</Chip>
                ))}
              </div>
            )}
            {r.repo && (
              <a
                href={r.repo}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex h-11 items-center gap-2.5 rounded-full border border-white/20 px-5 text-[15px] font-semibold text-fg transition-colors hover:border-signal/70 hover:text-signal-hi"
              >
                <IconGitHub className="h-5 w-5" />
                {t.code}
              </a>
            )}
          </div>

          {/* Cartouche technique */}
          <aside aria-label={t.sheet} className="relative lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-white/15 bg-night-deep/80 backdrop-blur">
              <p className="flex items-center justify-between border-b border-white/15 px-4 py-2.5 font-mono text-label uppercase text-signal">
                {t.sheet}
                <span className="text-fg-3">{code}</span>
              </p>
              <dl className="divide-y divide-white/10">
                {rows.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3 px-4 py-2.5">
                    <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">{k}</dt>
                    <dd className="text-[14px] leading-snug text-fg">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>
      </header>

      {/* ── Visuel principal ── */}
      {cover && (
        <figure>
          <ScanFrame className="group relative aspect-[16/9] rounded-[28px] border border-white/10 bg-night-deep">
            {r.loopVideo ? (
              <LoopVideo src={r.loopVideo} poster={cover} label={r.title} />
            ) : (
              <Image src={cover} alt={r.title} fill loading="eager" fetchPriority="high" sizes="(max-width: 1200px) 100vw, 1152px" className="object-cover" />
            )}
            <LockCorners />
          </ScanFrame>
          <figcaption className="mt-3 flex justify-between font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">
            <span>
              {t.gallery.figure} 01 · {r.title}
            </span>
            <span>{code}</span>
          </figcaption>
        </figure>
      )}

      {/* ── Sections numérotées ── */}
      {sections.length > 0 && (
        <div className="space-y-14 sm:space-y-20">
          {sections.map((s, i) => (
            <Reveal key={s.id} as="section">
              <div className="grid gap-5 lg:grid-cols-12 lg:gap-10">
                <h2 className="lg:col-span-4">
                  <span className="block font-mono text-label uppercase text-signal">{pad(i + 1)} /</span>
                  <span className="mt-2 block text-[24px] font-semibold tracking-[-0.02em] text-fg">{s.title}</span>
                  <span aria-hidden="true" className="mt-4 block h-px w-16 bg-signal/70" />
                </h2>
                <div className="lg:col-span-8">{s.body}</div>
              </div>
            </Reveal>
          ))}
        </div>
      )}

      {/* ── Enseignement ── */}
      {r.lesson && (
        <Reveal as="section">
          <figure className="relative rounded-2xl border border-white/10 bg-panel/60 p-6 sm:p-10">
            <span aria-hidden="true" className="absolute inset-y-6 left-0 w-0.5 rounded-full bg-signal sm:inset-y-10" />
            <figcaption className="font-mono text-label uppercase text-signal">{t.lesson}</figcaption>
            <blockquote className="mt-4 max-w-3xl text-lead text-fg">{r.lesson}</blockquote>
          </figure>
        </Reveal>
      )}

      {/* ── Planche ── */}
      {rest.length > 0 && (
        <section aria-labelledby="planche" className="space-y-6">
          <h2 id="planche" className="flex items-baseline gap-3">
            <span className="font-mono text-label uppercase text-signal">{t.plate}</span>
            <span className="font-mono text-label text-fg-3">{pad(rest.length)}</span>
          </h2>
          <Gallery images={rest} title={r.title} copy={t.gallery} />
        </section>
      )}

      {/* ── Suite ── */}
      {next && (
        <Link
          href={next.href}
         
          className="group relative block overflow-hidden rounded-[28px] border border-white/10 bg-night-deep outline-none focus-visible:border-signal"
        >
          <div className="relative h-80 sm:h-auto sm:aspect-[21/9]">
            {next.images[0] && (
              <Image
                src={next.images[0]}
                alt=""
                fill
                sizes="(max-width: 1200px) 100vw, 1152px"
                className="object-cover opacity-55 transition-[opacity,scale] duration-700 ease-precise group-hover:scale-[1.03] group-hover:opacity-70"
              />
            )}
            <LockCorners />
            <div className="absolute inset-0 bg-gradient-to-t from-night-deep via-night-deep/75 to-night-deep/10" aria-hidden="true" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-6 sm:p-10">
              <div className="min-w-0">
                <p className="font-mono text-label uppercase text-signal">{t.next}</p>
                <p className="mt-2 max-w-2xl text-balance text-[26px] font-semibold leading-tight tracking-[-0.03em] text-fg sm:text-title">{next.title}</p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-fg-2">
                  {kindLabel(next, lang)} · {next.period}
                </p>
              </div>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/20 text-fg transition-colors group-hover:border-signal group-hover:bg-signal group-hover:text-signal-ink">
                <IconArrowRight className="h-5 w-5" />
              </span>
            </div>
          </div>
        </Link>
      )}
    </article>
  );
}

/** Décisions clés : une carte numérotée chacune */
function Decisions({ items }: { items: { title: string; text: string }[] }) {
  return (
    <ol className="grid gap-4 sm:grid-cols-3">
      {items.map((d, i) => (
        <li key={i} className="rounded-2xl border border-white/10 bg-panel/60 p-5">
          <span className="font-mono text-[12px] text-signal">{pad(i + 1)}</span>
          <p className="mt-3 text-[17px] font-semibold leading-snug text-fg">{d.title}</p>
          {d.text && <p className="mt-2 text-[15px] leading-relaxed text-fg-2">{d.text}</p>}
        </li>
      ))}
    </ol>
  );
}

function Lead({ children }: { children: React.ReactNode }) {
  return <p className="max-w-3xl text-[19px] leading-relaxed text-fg sm:text-[21px]">{children}</p>;
}

function Prose({ children }: { children: React.ReactNode }) {
  return <p className="max-w-3xl whitespace-pre-line text-[17px] leading-relaxed text-fg-2">{children}</p>;
}

/** Liste technique numérotée, une ligne par point, séparée par des filets */
function Spec({ items }: { items: string[] }) {
  return (
    <ol className="divide-y divide-white/10 border-y border-white/10">
      {items.map((item, i) => (
        <li key={i} className="grid grid-cols-[2.5rem_1fr] gap-3 py-4">
          <span className="pt-0.5 font-mono text-[12px] text-signal">{pad(i + 1)}</span>
          <span className="text-[16.5px] leading-relaxed text-fg-2">{item}</span>
        </li>
      ))}
    </ol>
  );
}
