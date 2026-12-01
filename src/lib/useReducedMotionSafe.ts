"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * Préférence « réduire les animations », sans écart avec le rendu serveur.
 *
 * Le serveur ne connaît pas cette préférence : il rend toujours la version
 * animée (instantané serveur à `false`). Le navigateur lit la vraie valeur
 * après l'hydratation, puis suit ses changements en direct. Aucune
 * bibliothèque d'animation n'est nécessaire pour ce simple réglage.
 */
export function useReducedMotionSafe(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false
  );
}
