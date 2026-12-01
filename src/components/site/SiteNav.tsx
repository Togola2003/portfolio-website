"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";
import { Led } from "@/components/ui";
import { IconMenu, IconSearch } from "@/components/icons";
import { openPalette } from "@/components/command/events";
import { EASE_PRECISE } from "@/design/motion";
import { Monogram } from "./Monogram";
import type { SiteNavProps } from "./types";

/** Défilement vers le bas au-delà duquel la barre se replie (px) */
const HIDE_AFTER = 120;
/** Variation minimale pour changer d'état : évite le tremblement */
const SCROLL_DELTA = 6;

const noop = () => () => {};

// Le menu plein écran (et framer-motion) n'est téléchargé qu'au premier appui
const loadMenu = () => import("./MobileMenu").then((m) => m.MobileMenu);
const MobileMenu = dynamic(loadMenu, { ssr: false });

/** Glissement de la pastille d'un lien à l'autre (ms) */
const PILL_MS = 320;
const PILL_EASE = `cubic-bezier(${EASE_PRECISE.join(", ")})`;

/**
 * Barre de navigation V2.
 *
 * Fine et translucide ; elle se replie quand on descend et revient dès qu'on
 * remonte ou qu'un élément reçoit le focus clavier. Au centre, une pastille
 * glisse sous le lien survolé ou actif. À droite : recherche, statut, CV et
 * langue. Sous 1024 px, un menu plein écran prend le relais.
 */
export function SiteNav({ lang, name, copy, status, cvHref }: SiteNavProps) {
  const pathname = usePathname();
  const reduced = useReducedMotionSafe();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [menuUsed, setMenuUsed] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const pillFrom = useRef<DOMRect | null>(null);

  // Raccourci affiché selon le système, sans décalage au rendu serveur
  const shortcut = useSyncExternalStore(
    noop,
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K"),
    () => "Ctrl K"
  );

  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        setScrolled(y > 8);
        if (Math.abs(y - last) < SCROLL_DELTA) return;
        setHidden(y > last && y > HIDE_AFTER);
        last = y;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Changement de page : le menu se referme (ajustement pendant le rendu)
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  const other = lang === "fr" ? "en" : "fr";
  const switchHref = pathname.replace(new RegExp(`^/${lang}(?=/|$)`), `/${other}`);
  const activeHref = copy.links.find((l) => l.match?.some((m) => pathname.startsWith(m)))?.href ?? null;
  const pillOn = hovered ?? activeHref;

  // La pastille change de lien : elle part de son ancienne position et glisse
  // jusqu'à la nouvelle (animation native du navigateur, sans bibliothèque).
  useLayoutEffect(() => {
    const el = pillRef.current;
    if (!el) {
      pillFrom.current = null;
      return;
    }
    const to = el.getBoundingClientRect();
    const from = pillFrom.current;
    pillFrom.current = to;
    if (!from || reduced || (from.left === to.left && from.width === to.width)) return;
    el.animate(
      [
        { left: `${from.left - to.left}px`, right: `${to.right - from.right}px` },
        { left: "0px", right: "0px" },
      ],
      { duration: PILL_MS, easing: PILL_EASE }
    );
  }, [pillOn, reduced]);

  return (
    <>
      <header
        onFocusCapture={() => setHidden(false)}
        className={`fixed inset-x-0 top-0 z-[80] transition-[translate,background-color,border-color] duration-300 ease-precise ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        } ${scrolled ? "border-b border-white/8 bg-night/75 backdrop-blur-xl" : "border-b border-transparent"}`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
          <Link href={`/${lang}`} aria-label={`${copy.home} · ${name}`} className="flex shrink-0 items-center gap-3 rounded-xl">
            <Monogram className="h-9 w-9" />
            <span className="hidden whitespace-nowrap text-[15px] font-semibold tracking-[-0.01em] text-fg 2xl:inline">{name}</span>
          </Link>

          {/* Liens principaux */}
          <nav aria-label={copy.mainNav} className="mx-auto hidden lg:block">
            <ul className="flex items-center gap-1" onMouseLeave={() => setHovered(null)}>
              {copy.links.map((l) => {
                const active = l.href === activeHref;
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={active ? "page" : undefined}
                      onMouseEnter={() => setHovered(l.href)}
                      onFocus={() => setHovered(l.href)}
                      onBlur={() => setHovered(null)}
                      className={`relative isolate block whitespace-nowrap rounded-full px-4 py-2 text-[14.5px] font-medium transition-colors duration-200 ${
                        active ? "text-fg" : "text-fg-2 hover:text-fg"
                      }`}
                    >
                      {pillOn === l.href && (
                        <span
                          ref={pillRef}
                          className="absolute inset-0 -z-10 rounded-full border border-white/10 bg-white/[0.06]"
                        />
                      )}
                      {l.label}
                      {active && (
                        <span aria-hidden="true" className="absolute inset-x-4 -bottom-px h-px bg-signal" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <button
              type="button"
              onClick={openPalette}
              aria-label={copy.search}
              className="hidden h-10 items-center gap-2.5 whitespace-nowrap rounded-full border border-white/10 pl-3.5 pr-2 text-sm text-fg-2 transition-colors hover:border-signal/50 hover:text-fg lg:flex"
            >
              <IconSearch className="h-4 w-4" />
              <span className="hidden 2xl:inline">{copy.search}</span>
              <kbd className="whitespace-nowrap rounded-md border border-white/12 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[11px] text-fg-3">
                {shortcut}
              </kbd>
            </button>

            {status.available && (
              <p className="hidden h-10 items-center gap-2.5 whitespace-nowrap rounded-full border border-live/30 bg-live/[0.07] px-3.5 text-[13px] xl:flex">
                <Led />
                <span className="font-semibold text-live">{copy.available}</span>
                <span className="text-fg-2">· {status.short}</span>
              </p>
            )}

            <Link
              href={cvHref}
              className="flex h-10 items-center whitespace-nowrap rounded-full bg-signal px-4 text-sm font-semibold text-signal-ink transition-[translate,background-color] duration-200 hover:-translate-y-px hover:bg-signal-hi active:scale-[0.97]"
            >
              {copy.cv}
            </Link>

            <Link
              href={switchHref}
              hrefLang={other}
              lang={other}
              className="hidden h-10 min-w-10 items-center justify-center rounded-full border border-white/10 px-3 font-mono text-[12px] text-fg-2 transition-colors hover:border-signal/50 hover:text-fg sm:flex"
            >
              {copy.langShort}
              <span className="sr-only"> · {copy.langName}</span>
            </Link>

            <button
              ref={menuButton}
              type="button"
              onClick={() => {
                setMenuUsed(true);
                setOpen(true);
              }}
              onPointerEnter={loadMenu}
              onFocus={loadMenu}
              aria-expanded={open}
              aria-haspopup="dialog"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/12 text-fg lg:hidden"
            >
              <IconMenu className="h-5 w-5" />
              <span className="sr-only">{copy.menu}</span>
            </button>
          </div>
        </div>
      </header>

      {menuUsed && (
        <MobileMenu
          open={open}
          onClose={() => setOpen(false)}
          lang={lang}
          copy={copy}
          status={status}
          cvHref={cvHref}
          switchHref={switchHref}
          activeHref={activeHref}
        />
      )}
    </>
  );
}
