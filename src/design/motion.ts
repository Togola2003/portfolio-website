/**
 * Système de mouvement V2. Une seule courbe, deux durées, un décalage.
 *
 * Règles :
 *  - seuls `transform` et `opacity` sont animés ;
 *  - micro-interactions : 200 ms ; entrées : 560 ms ;
 *  - apparitions au défilement déclenchées une seule fois, montée de 24 px
 *    au plus, 60 ms d'écart entre éléments voisins ;
 *  - `prefers-reduced-motion` : tout est visible et immobile.
 *
 * Mêmes valeurs côté CSS : `--ease-precise`, `--dur-micro`, `--dur-enter`.
 */
export const EASE_PRECISE = [0.22, 1, 0.36, 1] as const;

export const DURATION = {
  micro: 0.2,
  enter: 0.56,
} as const;

/** Écart entre deux éléments qui apparaissent l'un après l'autre (s) */
export const STAGGER = 0.06;
