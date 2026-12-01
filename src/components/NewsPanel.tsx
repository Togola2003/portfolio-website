"use client";

import { useRef } from "react";
import { useIsClient } from "@/lib/useIsClient";
import { createPortal } from "react-dom";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import type { Lang, NewsContent } from "@/content/types";
import { DUR, EASE } from "@/lib/motion";
import { useModal } from "@/lib/useModal";
import { IconClose, IconMegaphone } from "./icons";
import { FocusGuard } from "./FocusGuard";

const t = {
  fr: { close: "Fermer", updated: "Mis à jour le", locale: "fr-FR" },
  en: { close: "Close", updated: "Updated on", locale: "en-GB" },
};

/** « 2026-10-03 » → « 3 octobre 2026 ». Midi évite tout décalage de fuseau. */
function formatDate(date: string, locale: string): string {
  if (!date) return "";
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

function Panel({
  news,
  lang,
  onClose,
}: {
  news: NewsContent;
  lang: Lang;
  onClose: () => void;
}) {
  const tx = t[lang];
  const reduced = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useModal(true, onClose, closeRef);

  const date = formatDate(news.date, tx.locale);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: DUR.base, ease: EASE }}
      className="fixed inset-0 z-[200] bg-base/60 backdrop-blur-sm"
      onClick={onClose}
    >
      {/* Mobile : feuille montante pleine largeur. Grand écran : panneau
          posé juste au-dessus des bulles flottantes, à droite. */}
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={news.title ? "news-title" : undefined}
        aria-label={news.title ? undefined : news.label}
        initial={{ opacity: 0, y: reduced ? 0 : 32 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: reduced ? 0 : 24 }}
        transition={{ duration: DUR.base, ease: EASE }}
        onClick={(e) => e.stopPropagation()}
        className="glass no-scrollbar fixed inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-3xl p-6 sm:inset-x-auto sm:bottom-[15rem] sm:right-4 sm:max-h-[60vh] lg:bottom-[10.5rem] sm:w-[24rem] sm:rounded-3xl"
        style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
      >
        <FocusGuard container={panelRef} sendTo="last" />
        <div className="mb-4 flex items-center justify-between gap-4">
          <p className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.16em] text-accent">
            <IconMegaphone className="h-4 w-4" />
            {news.label.toUpperCase()}
          </p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={tx.close}
            className="btn-icon shrink-0"
          >
            <IconClose className="h-5 w-5" />
          </button>
        </div>

        {news.image && (
          <div className="relative mb-5 aspect-[16/9] overflow-hidden rounded-2xl border border-white/8 bg-surface-2">
            <Image src={news.image} alt="" fill sizes="(max-width: 640px) 100vw, 384px" className="object-cover" />
          </div>
        )}

        {news.title && (
          <h2 id="news-title" className="text-xl font-semibold tracking-tight text-ink">
            {news.title}
          </h2>
        )}

        {date && (
          <p className="mt-1.5 text-xs text-ink-3">
            {tx.updated} {date}
          </p>
        )}

        {/* Texte brut, jamais interprété comme du HTML : aucun risque
            d'injection. Les retours à la ligne saisis dans l'admin sont
            conservés. */}
        {news.body && (
          <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-ink-2">
            {news.body}
          </p>
        )}
        <FocusGuard container={panelRef} sendTo="first" />
      </motion.div>
    </motion.div>
  );
}

/** Panneau d'actualité, rendu dans <body> via un portail. */
export function NewsPanel({
  open,
  onClose,
  news,
  lang,
}: {
  open: boolean;
  onClose: () => void;
  news: NewsContent;
  lang: Lang;
}) {
  const mounted = useIsClient();
  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && <Panel key="news" news={news} lang={lang} onClose={onClose} />}
    </AnimatePresence>,
    document.body
  );
}
