"use client";

import type { RefObject } from "react";
import { focusEdge } from "@/lib/useModal";

/**
 * Sentinelle de focus, à placer au tout début et à la toute fin d'une modale.
 *
 * Quand la touche Tab fait sortir le focus par un bord de la modale, il
 * atterrit sur la sentinelle, qui le renvoie aussitôt au bord opposé. Le
 * focus ne peut donc jamais partir derrière la modale, et la navigation à
 * l'intérieur des commandes vidéo natives reste intacte.
 */
export function FocusGuard({
  container,
  sendTo,
}: {
  container: RefObject<HTMLElement | null>;
  /** Bord vers lequel renvoyer le focus */
  sendTo: "first" | "last";
}) {
  return (
    // Pas d'`aria-hidden` : un élément focalisable ne doit jamais être
    // caché aux technologies d'assistance. Vide et invisible, il n'annonce
    // rien et ne fait que renvoyer le focus.
    <span
      tabIndex={0}
      data-focus-guard=""
      className="pointer-events-none fixed h-px w-px opacity-0 outline-none"
      onFocus={() => focusEdge(container.current, sendTo)}
    />
  );
}
