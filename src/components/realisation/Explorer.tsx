"use client";

import { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";
import type { Domain } from "@/content/realisation-utils";
import type { RealisationKind } from "@/content/realisations";
import { LockCorners } from "@/components/ui";
import { IconArrowRight } from "@/components/icons";
import { EASE_PRECISE } from "@/design/motion";

/** Ce dont la liste a besoin, sans le détail de chaque fiche */
export interface ExplorerItem {
  key: string;
  href: string;
  source: "project" | "experience";
  kind: RealisationKind;
  /** Libellé du type, déjà traduit, ex. « Projet d'équipe (4) » */
  kindText: string;
  title: string;
  org: string;
  period: string;
  summary: string;
  domains: Domain[];
  image?: string;
}

export interface ExplorerCopy {
  type: string;
  domain: string;
  all: string;
  projects: string;
  experiences: string;
  results: string;
  grid: string;
  list: string;
  view: string;
  empty: string;
  reset: string;
  kinds: Record<RealisationKind, string>;
  domains: Record<Domain, string>;
}

type TypeFilter = "all" | "projects" | "experiences";

const pad = (n: number) => String(n).padStart(2, "0");
const isProject = (i: ExplorerItem) => i.source === "project";

/**
 * Explorateur des projets et expériences : un panneau de commande (type,
 * domaine, vue) au-dessus des résultats. L'état vit dans l'adresse
 * (`?type=…&domaine=…&vue=liste`) : un lien filtré peut être partagé.
 */
export function Explorer({ items, copy }: { items: ExplorerItem[]; copy: ExplorerCopy }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const reduced = useReducedMotionSafe();

  const type = (["projects", "experiences"].includes(params.get("type") ?? "") ? params.get("type") : "all") as TypeFilter;
  const domain = (params.get("domaine") as Domain | null) ?? null;
  const view = params.get("vue") === "liste" ? "list" : "grid";

  const set = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value === null) next.delete(key);
    else next.set(key, value);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const byType = useMemo(
    () => items.filter((i) => type === "all" || (type === "projects" ? isProject(i) : !isProject(i))),
    [items, type]
  );
  const results = useMemo(() => byType.filter((i) => !domain || i.domains.includes(domain)), [byType, domain]);

  // Domaines présents dans le type choisi, avec leur nombre de résultats
  const domainCounts = useMemo(() => {
    const counts = new Map<Domain, number>();
    for (const i of byType) for (const d of i.domains) counts.set(d, (counts.get(d) ?? 0) + 1);
    return (Object.keys(copy.domains) as Domain[]).filter((d) => counts.has(d)).map((d) => [d, counts.get(d)!] as const);
  }, [byType, copy.domains]);

  const typeCounts: Record<TypeFilter, number> = {
    all: items.length,
    projects: items.filter(isProject).length,
    experiences: items.filter((i) => !isProject(i)).length,
  };
  const spring = reduced ? { duration: 0 } : { duration: 0.32, ease: EASE_PRECISE };

  return (
    <div className="space-y-8">
      {/* ── Panneau de commande ── */}
      <div className="rounded-2xl border border-white/10 bg-panel/60 p-2 sm:p-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label={copy.type} className="flex rounded-xl bg-night-deep/70 p-1">
            {(["all", "projects", "experiences"] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={type === t}
                onClick={() => set("type", t === "all" ? null : t)}
                className={`relative isolate flex h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 text-sm font-medium transition-colors lg:flex-none ${
                  type === t ? "text-signal-ink" : "text-fg-2 hover:text-fg"
                }`}
              >
                {type === t && <motion.span layoutId="type-pill" transition={spring} className="absolute inset-0 -z-10 rounded-lg bg-signal" />}
                {t === "all" ? copy.all : t === "projects" ? copy.projects : copy.experiences}
                <span className="font-mono text-[11px] opacity-70">{pad(typeCounts[t])}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 px-1 lg:justify-end">
            <p className="font-mono text-label uppercase text-fg-3" aria-live="polite">
              <span className="text-signal">{pad(results.length)}</span> / {pad(items.length)} {copy.results}
            </p>
            <div role="group" aria-label={copy.view} className="flex rounded-lg border border-white/10 p-0.5">
              {(["grid", "list"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => set("vue", v === "list" ? "liste" : null)}
                  className={`h-9 rounded-md px-3 font-mono text-[11px] uppercase tracking-[0.12em] ${
                    view === v ? "bg-white/10 text-fg" : "text-fg-3 hover:text-fg"
                  }`}
                >
                  {v === "grid" ? copy.grid : copy.list}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-3 border-t border-white/8 pt-3">
          <span className="hidden shrink-0 pl-1 font-mono text-label uppercase text-fg-3 sm:inline">{copy.domain}</span>
          <div
            role="group"
            aria-label={copy.domain}
            className="flex gap-1.5 overflow-x-auto pb-0.5 [mask-image:linear-gradient(90deg,#000_92%,transparent)] [scrollbar-width:none]"
          >
            <DomainChip active={!domain} onClick={() => set("domaine", null)} label={copy.all} />
            {domainCounts.map(([d, n]) => (
              <DomainChip
                key={d}
                active={domain === d}
                onClick={() => set("domaine", domain === d ? null : d)}
                label={copy.domains[d]}
                count={n}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ── Résultats ── */}
      {results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center">
          <p className="text-fg-2">{copy.empty}</p>
          <button type="button" onClick={() => router.replace(pathname, { scroll: false })} className="mt-4 text-sm font-semibold text-signal underline underline-offset-4">
            {copy.reset}
          </button>
        </div>
      ) : view === "grid" ? (
        <motion.ul layout={!reduced} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {results.map((item, i) => (
              <motion.li
                key={item.key}
                layout={!reduced}
                initial={{ opacity: 0, scale: reduced ? 1 : 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: reduced ? 1 : 0.97 }}
                transition={spring}
              >
                <Card item={item} index={i} copy={copy} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      ) : (
        <ol className="divide-y divide-white/8 overflow-hidden rounded-2xl border border-white/10">
          {results.map((item, i) => (
            <li key={item.key}>
              <Row item={item} index={i} copy={copy} />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/**
 * Version sans filtre, rendue côté serveur : le contenu est dans le HTML
 * (référencement, lecture sans JavaScript) avant que l'explorateur prenne le relais.
 */
export function StaticGrid({ items, copy }: { items: ExplorerItem[]; copy: ExplorerCopy }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item, i) => (
        <li key={item.key}>
          <Card item={item} index={i} copy={copy} />
        </li>
      ))}
    </ul>
  );
}

function DomainChip({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count?: number }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex h-9 shrink-0 items-center gap-2 rounded-lg border px-3 font-mono text-[11.5px] uppercase tracking-[0.1em] transition-colors ${
        active ? "border-signal/60 bg-signal/12 text-signal" : "border-white/10 text-fg-2 hover:border-white/25 hover:text-fg"
      }`}
    >
      {active && <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />}
      {label}
      {count !== undefined && <span className="text-fg-3">{pad(count)}</span>}
    </button>
  );
}

function Card({ item, index, copy }: { item: ExplorerItem; index: number; copy: ExplorerCopy }) {
  return (
    <Link
      href={item.href}
      data-cursor="view"
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-panel/70 outline-none transition-colors hover:border-signal/40 focus-visible:border-signal"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-night-deep">
        {item.image && (
          <Image
            src={item.image}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 370px"
            className="object-cover transition-transform duration-500 ease-precise group-hover:scale-[1.04]"
          />
        )}
        <LockCorners />
        <span className="absolute left-3 top-3 rounded-md bg-night-deep/85 px-2 py-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-signal backdrop-blur">
          {item.kindText}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.12em] text-fg-3">
          <span>{pad(index + 1)}</span>
          <span>{item.period}</span>
        </div>
        <h2 className="mt-2 text-[18px] font-semibold leading-snug tracking-[-0.01em] text-fg">{item.title}</h2>
        {item.org && <p className="mt-1 text-sm text-fg-2">{item.org}</p>}
        {item.summary && <p className="mt-3 line-clamp-2 text-[14.5px] leading-relaxed text-fg-2">{item.summary}</p>}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <p className="truncate font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-3">
            {item.domains.map((d) => copy.domains[d]).join(" · ")}
          </p>
          <IconArrowRight className="h-4 w-4 shrink-0 text-fg-3 transition-[translate,color] duration-200 group-hover:translate-x-1 group-hover:text-signal" />
        </div>
      </div>
    </Link>
  );
}

function Row({ item, index, copy }: { item: ExplorerItem; index: number; copy: ExplorerCopy }) {
  return (
    <Link
      href={item.href}
      data-cursor="view"
      className="group flex items-center gap-4 bg-panel/40 px-4 py-4 outline-none transition-colors hover:bg-panel focus-visible:bg-panel sm:gap-6 sm:px-6"
    >
      <span className="hidden font-mono text-[11px] text-fg-3 sm:block">{pad(index + 1)}</span>
      <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-night-deep">
        {item.image && <Image src={item.image} alt="" fill sizes="64px" className="object-cover" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-fg">{item.title}</p>
        <p className="mt-0.5 truncate font-mono text-[11px] uppercase tracking-[0.1em] text-fg-3">
          {item.kindText}
          {item.org && ` · ${item.org}`}
        </p>
      </div>
      <p className="hidden shrink-0 font-mono text-[11px] uppercase tracking-[0.1em] text-fg-3 md:block">
        {item.domains.map((d) => copy.domains[d]).join(" · ")}
      </p>
      <p className="hidden shrink-0 font-mono text-[11px] text-fg-2 sm:block">{item.period}</p>
      <IconArrowRight className="h-4 w-4 shrink-0 text-fg-3 transition-[translate,color] duration-200 group-hover:translate-x-1 group-hover:text-signal" />
    </Link>
  );
}
