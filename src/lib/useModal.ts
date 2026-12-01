"use client";

import { useEffect, type RefObject } from "react";

/** Éléments qui peuvent recevoir le focus clavier à l'intérieur d'une modale */
const FOCUSABLE =
  'a[href], button:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])';

/**
 * Place le focus sur le premier ou le dernier élément focalisable du
 * conteneur, sentinelles exclues.
 *
 * Appelé par les sentinelles de focus (voir `FocusGuard`) : quand Tab sort
 * par le bas de la modale, le focus revient en haut, et inversement.
 */
export function focusEdge(container: HTMLElement | null, edge: "first" | "last") {
  if (!container) return;
  const items = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => !el.hasAttribute("data-focus-guard")
  );
  (edge === "first" ? items[0] : items[items.length - 1])?.focus();
}

/**
 * Comportement commun des fenêtres modales du site public.
 *
 * Tant que `open` est vrai :
 * - le focus est placé sur `initialFocus` ;
 * - Échap appelle `onClose` ;
 * - le défilement de la page est bloqué, sans saut de mise en page.
 *
 * À la fermeture, le défilement est rétabli et le focus revient sur
 * l'élément qui avait ouvert la modale : le lecteur retrouve son contexte.
 *
 * Le piège de focus n'est pas géré ici mais par des sentinelles placées au
 * début et à la fin de la modale. Un piège fondé sur la touche Tab ne voit
 * pas les boutons internes des commandes vidéo natives et sautait par-dessus.
 *
 * `onClose` doit être stable (useCallback), sinon l'effet se relancerait à
 * chaque rendu et le focus sauterait.
 */
export function useModal(
  open: boolean,
  onClose: () => void,
  initialFocus: RefObject<HTMLElement | null>
) {
  useEffect(() => {
    if (!open) return;

    const opener = document.activeElement as HTMLElement | null;
    const { overflow, paddingRight } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;

    initialFocus.current?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    // Phase de capture : les commandes vidéo natives interceptent Échap
    // quand elles ont le focus ; en capture, on passe avant elles.
    document.addEventListener("keydown", onKey, true);

    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      opener?.focus({ preventScroll: true });
    };
  }, [open, onClose, initialFocus]);
}
