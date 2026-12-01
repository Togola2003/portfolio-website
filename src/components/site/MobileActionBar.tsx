"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IconCube, IconDocument, IconMail } from "@/components/icons";
import type { ActionBarCopy } from "./types";

/** La barre apparaît une fois la scène d'ouverture dépassée (fraction d'écran) */
const SHOW_AFTER = 0.6;
/** Elle revient quand le défilement s'arrête depuis ce délai (ms) */
const SETTLE_MS = 220;

/**
 * Barre d'actions collante, sur téléphone et tablette uniquement :
 * Projets · CV · Contact. Elle se retire pendant un défilement vers le bas
 * et revient dès qu'on remonte ou qu'on s'arrête.
 */
export function MobileActionBar({
  copy,
  projectsHref,
  cvHref,
  contactHref,
}: {
  copy: ActionBarCopy;
  projectsHref: string;
  cvHref: string;
  contactHref: string;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    let timer = 0;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        const past = y > window.innerHeight * SHOW_AFTER;
        const down = y > last + 2;
        last = y;
        window.clearTimeout(timer);
        setVisible(past && !down);
        if (past) timer = window.setTimeout(() => setVisible(true), SETTLE_MS);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, []);

  const item =
    "flex h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[12px] font-medium text-fg-2 transition-colors active:bg-white/10";

  return (
    <nav
      aria-label={copy.label}
      aria-hidden={!visible}
      className={`fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[75] flex gap-1 rounded-full border border-white/10 bg-night-deep/90 p-1 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-[translate,opacity] duration-300 ease-precise lg:hidden ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[140%] opacity-0"
      }`}
    >
      <Link href={projectsHref} className={item} tabIndex={visible ? undefined : -1}>
        <IconCube className="h-[18px] w-[18px]" />
        {copy.projects}
      </Link>
      <Link href={cvHref} className={`${item} bg-signal text-signal-ink`} tabIndex={visible ? undefined : -1}>
        <IconDocument className="h-[18px] w-[18px]" />
        {copy.cv}
      </Link>
      <Link href={contactHref} className={item} tabIndex={visible ? undefined : -1}>
        <IconMail className="h-[18px] w-[18px]" />
        {copy.contact}
      </Link>
    </nav>
  );
}
