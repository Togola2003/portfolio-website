/**
 * Mise en page de la scène et tracés SVG du bras.
 *
 * Séparé du composant pour que le rendu React et la boucle d'animation
 * partagent exactement les mêmes calculs.
 */
import { ARM, armScale } from "./constants";
import { rad, type ArmGeometry, type JointLimits } from "./kinematics";

/** Position du bras dans la scène, en pixels relatifs à la section */
export interface SceneLayout {
  width: number;
  height: number;
  /** Échelle de référence */
  s: number;
  /** Épaule */
  sx: number;
  sy: number;
  /** Pied du socle (niveau du sol) */
  footY: number;
  /** Emplacement réservé au bras */
  mount: { x: number; y: number; w: number; h: number };
}

export function computeLayout(section: DOMRect, mount: DOMRect): SceneLayout {
  const s = armScale(mount.width, mount.height);
  const mx = mount.left - section.left;
  const my = mount.top - section.top;
  const footY = my + mount.height - 0.08 * s;
  return {
    width: section.width,
    height: section.height,
    s,
    sx: mx + mount.width * 0.56,
    sy: footY - ARM.columnHeight * s,
    footY,
    mount: { x: mx, y: my, w: mount.width, h: mount.height },
  };
}

export function geometryFor(s: number): ArmGeometry {
  return { l1: ARM.l1 * s, l2: ARM.l2 * s, l3: ARM.l3 * s };
}

export const LIMITS: JointLimits = {
  q1: [rad(ARM.limitsDeg.q1[0]), rad(ARM.limitsDeg.q1[1])],
  q2: [rad(ARM.limitsDeg.q2[0]), rad(ARM.limitsDeg.q2[1])],
  q3: [rad(ARM.limitsDeg.q3[0]), rad(ARM.limitsDeg.q3[1])],
};

/** Segment arrondi le long de l'axe x, de 0 à `len` */
export function capsule(len: number, width: number): string {
  const h = width / 2;
  return `M0,${-h} H${len} A${h},${h} 0 0 1 ${len},${h} H0 A${h},${h} 0 0 1 0,${-h} Z`;
}

/** Arc d'angle autour de l'épaule, de l'horizontale jusqu'à q1 */
export function angleArc(cx: number, cy: number, r: number, q: number): string {
  const ex = cx + r * Math.cos(q);
  const ey = cy - r * Math.sin(q);
  const large = Math.abs(q) > Math.PI ? 1 : 0;
  // Un angle positif tourne dans le sens trigonométrique, donc à l'inverse
  // du sens positif de SVG (axe y vers le bas).
  const sweep = q > 0 ? 0 : 1;
  return `M${cx + r},${cy} A${r},${r} 0 ${large} ${sweep} ${ex},${ey}`;
}

/** « +042° » : largeur constante, pour que l'affichage ne tremble pas */
export function fmtAngle(radians: number): string {
  const d = Math.round((radians * 180) / Math.PI);
  return `${d < 0 ? "-" : "+"}${String(Math.abs(d)).padStart(3, "0")}°`;
}

export function fmtCoord(px: number): string {
  const v = Math.round(px);
  return `${v < 0 ? "-" : "+"}${String(Math.abs(v)).padStart(3, "0")}`;
}
