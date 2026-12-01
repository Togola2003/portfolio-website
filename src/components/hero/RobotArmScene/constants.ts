/**
 * Paramètres de la scène bras + convoyeur.
 *
 * Toutes les longueurs sont exprimées en fraction de l'échelle `s`, calculée
 * d'après la taille de l'emplacement du bras : la scène garde les mêmes
 * proportions de 320 à 2560 px de large. Les angles sont en degrés ici et
 * convertis en radians au moment du calcul.
 */

export const ARM = {
  /** Bras, avant-bras, outil (fraction de s) */
  l1: 0.4,
  l2: 0.34,
  l3: 0.13,
  /** Hauteur de l'épaule au-dessus du socle */
  columnHeight: 0.2,
  /** Largeur des segments, pour le dessin */
  linkWidth: 0.052,

  /** Butées articulaires, en degrés */
  limitsDeg: {
    // Le socle est surélevé au-dessus du convoyeur : l'épaule peut
    // plonger sous l'horizontale pour atteindre les cartes.
    q1: [-50, 230],
    q2: [-165, 165],
    q3: [-150, 150],
  },

  /** Asservissement : raideur (1/s) et vitesse maximale (rad/s) */
  stiffness: 9,
  maxJointSpeed: 5,
  /** Changement de configuration du coude, avec hystérésis (fraction de s) */
  elbowSwitch: 0.06,

  /** Pose de repos, montrée en mouvement réduit (degrés) */
  restPose: { q1: 116, q2: -100, q3: -106 },
} as const;

/** Échelle s d'après l'emplacement du bras (px) */
export function armScale(width: number, height: number): number {
  return Math.max(120, Math.min(width * 0.8, height));
}

/** Cycle de prise automatique entre les deux postes, au repos */
export const IDLE = {
  /** Délai sans mouvement de souris ou de doigt avant de reprendre le cycle (ms) */
  resumeAfterMs: 2600,
  /** Positions des deux postes, en x (fraction de s, depuis l'axe du socle) */
  stations: [-0.58, 0.44] as const,
  /** Hauteur de passage au-dessus des postes (fraction de s) */
  clearance: 0.2,
  /** Pause pince fermée ou ouverte (ms) */
  gripPauseMs: 320,
  /** Tolérance d'arrivée (px) */
  arriveTolerance: 3,
  /** Délai maximal par étape, si une butée empêche d'arriver (ms) */
  stepTimeoutMs: 2200,
} as const;

/** Dimensions des postes et de la pièce (fraction de s) */
export const STATION = {
  width: 0.26,
  height: 0.055,
  part: 0.075,
} as const;

/**
 * Couleurs du dessin. Le cyan est l'unique accent : il est réservé au
 * trait du bras, aux cibles et aux états actifs.
 */
export const COLORS = {
  line: "#22d3ee",
  lineSoft: "rgba(34, 211, 238, 0.42)",
  lineFaint: "rgba(34, 211, 238, 0.16)",
  ink: "#f5f7fa",
  ink2: "#9fb3c8",
  ink3: "#7189a3",
  fill: "rgba(11, 26, 46, 0.92)",
} as const;
