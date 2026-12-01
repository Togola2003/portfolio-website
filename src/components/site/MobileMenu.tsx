"use client";

import { useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { Lang, StatusContent } from "@/content/types";
import { useIsClient } from "@/lib/useIsClient";
import { useModal } from "@/lib/useModal";
import { FocusGuard } from "@/components/FocusGuard";
import { IconClose, IconSearch } from "@/components/icons";
import { openPalette } from "@/components/command/events";
import { StatusPill } from "@/components/ui";
import { DURATION, EASE_PRECISE, STAGGER } from "@/design/motion";
import { Monogram } from "./Monogram";
import type { NavCopy } from "./types";

interface Props {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  copy: NavCopy;
  status: StatusContent;
  cvHref: string;
  switchHref: string;
  activeHref: string | null;
}

/**
 * Menu plein écran du téléphone et de la tablette.
 * Les liens arrivent en cascade ; le statut et le CV restent en évidence.
 */
export function MobileMenu(props: Props) {
  const mounted = useIsClient();
  if (!mounted) return null;
  return createPortal(<AnimatePresence>{props.open && <Panel key="menu" {...props} />}</AnimatePresence>, document.body);
}

function Panel({ onClose, lang, copy, status, cvHref, switchHref, activeHref }: Props) {
  const reduced = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useModal(true, onClose, closeRef);

  const enter = (i: number) => ({
    initial: { opacity: 0, y: reduced ? 0 : 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: DURATION.enter, ease: EASE_PRECISE, delay: reduced ? 0 : 0.08 + i * STAGGER },
  });

  const search = () => {
    onClose();
    openPalette();
  };

  return (
    <motion.div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={copy.menu}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: DURATION.micro }}
      className="fixed inset-0 z-[120] flex flex-col overflow-y-auto bg-night-deep/97 backdrop-blur-xl lg:hidden"
    >
      <FocusGuard container={panelRef} sendTo="last" />
      <div className="flex h-16 shrink-0 items-center justify-between px-4">
        <Link href={`/${lang}`} onClick={onClose} aria-label={copy.home} className="rounded-xl">
          <Monogram className="h-9 w-9" />
        </Link>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/12 text-fg"
        >
          <IconClose className="h-5 w-5" />
          <span className="sr-only">{copy.close}</span>
        </button>
      </div>

      <nav aria-label={copy.mainNav} className="px-4 pt-8">
        <ol className="space-y-1">
          {copy.links.map((l, i) => (
            <motion.li key={l.href} {...enter(i)}>
              <Link
                href={l.href}
                onClick={onClose}
                aria-current={l.href === activeHref ? "page" : undefined}
                className="flex items-baseline gap-4 border-b border-white/8 py-4"
              >
                <span className="font-mono text-label text-signal">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-title text-fg">{l.label}</span>
              </Link>
            </motion.li>
          ))}
        </ol>
      </nav>

      <motion.div {...enter(copy.links.length)} className="mt-auto space-y-4 px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-10">
        {status.available && <StatusPill label={copy.available} text={status.long} />}
        <div className="flex flex-wrap gap-3">
          <Link
            href={cvHref}
            onClick={onClose}
            className="flex h-12 flex-1 items-center justify-center rounded-full bg-signal px-6 text-[15px] font-semibold text-signal-ink"
          >
            {copy.cv}
          </Link>
          <button
            type="button"
            onClick={search}
            className="flex h-12 items-center gap-2 rounded-full border border-white/15 px-5 text-[15px] font-semibold text-fg"
          >
            <IconSearch className="h-4 w-4" />
            {copy.search}
          </button>
          <Link
            href={switchHref}
            onClick={onClose}
            className="flex h-12 min-w-12 items-center justify-center rounded-full border border-white/15 px-4 font-mono text-[13px] text-fg"
          >
            {copy.langShort}
            <span className="sr-only"> · {copy.langName}</span>
          </Link>
        </div>
      </motion.div>
      <FocusGuard container={panelRef} sendTo="first" />
    </motion.div>
  );
}
