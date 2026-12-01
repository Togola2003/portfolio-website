import type { Transition } from "framer-motion";

/**
 * Transitions des fenêtres et de l'administration (vidéo, actualité,
 * navigation de l'admin). Les animations du site public V2 utilisent
 * `src/design/motion.ts`.
 *
 * `reduced` (préférence « réduire les animations ») retire translations et
 * changements d'échelle, en ne gardant que l'opacité.
 */

export const DUR = {
  fast: 0.14,
  base: 0.26,
} as const;

/** Courbe de sortie douce */
export const EASE = [0.16, 1, 0.3, 1] as const;

const SPRING: Transition = { type: "spring", stiffness: 260, damping: 30, mass: 0.9 };

/** Continuité entre deux états via `layoutId` (pastille de navigation de l'admin) */
export function morph(reduced: boolean | null): Transition {
  return reduced ? { duration: DUR.fast, ease: EASE } : SPRING;
}

/** Fond et panneau d'une fenêtre modale */
export function overlay(reduced: boolean | null) {
  return {
    backdrop: {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: DUR.base, ease: EASE },
    },
    panel: {
      initial: { opacity: 0, scale: reduced ? 1 : 0.96, y: reduced ? 0 : 8 },
      animate: { opacity: 1, scale: 1, y: 0 },
      exit: { opacity: 0, scale: reduced ? 1 : 0.96, y: reduced ? 0 : 8 },
      transition: { duration: DUR.base, ease: EASE },
    },
  };
}
