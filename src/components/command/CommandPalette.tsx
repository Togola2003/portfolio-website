"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { PALETTE_EVENT } from "./events";
import type { PaletteCopy } from "./PaletteDialog";
import type { PaletteItem } from "./search";

/**
 * La fenêtre n'est téléchargée qu'à la première ouverture : la palette ne
 * pèse presque rien tant qu'on ne s'en sert pas.
 */
const PaletteDialog = dynamic(() => import("./PaletteDialog").then((m) => m.PaletteDialog), {
  ssr: false,
});

/**
 * Palette de commande : `Ctrl + K` (ou `⌘ + K`), ou le bouton « Rechercher »
 * de la navigation. Pages, projets, expériences, compétences et actions
 * rapides (télécharger le CV, copier l'e-mail, changer de langue).
 */
export function CommandPalette({ items, copy }: { items: PaletteItem[]; copy: PaletteCopy }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(PALETTE_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(PALETTE_EVENT, onOpen);
    };
  }, []);

  return open ? <PaletteDialog items={items} copy={copy} onClose={close} /> : null;
}
