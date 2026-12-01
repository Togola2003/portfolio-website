/**
 * Modèle géométrique d'un bras plan à trois articulations rotoïdes (RRR).
 *
 * Module pur, sans dépendance ni import : il est testé directement par
 * `node --test` et peut être réutilisé ailleurs (onglet Compétences, fiche
 * du bras robotique).
 *
 * Conventions :
 *  - repère mathématique, origine à l'épaule, x vers la droite, y vers le haut ;
 *  - angles en radians, sens trigonométrique positif ;
 *  - q1 : angle du bras par rapport à l'horizontale ;
 *  - q2 : angle de l'avant-bras par rapport au bras ;
 *  - q3 : angle de l'outil (la pince) par rapport à l'avant-bras ;
 *  - l'orientation absolue de l'outil vaut phi = q1 + q2 + q3.
 */

export interface Vec {
  x: number;
  y: number;
}

export interface ArmGeometry {
  /** Bras : épaule → coude */
  l1: number;
  /** Avant-bras : coude → poignet */
  l2: number;
  /** Outil : poignet → bout de la pince */
  l3: number;
}

export interface Joints {
  q1: number;
  q2: number;
  q3: number;
}

/** Butées articulaires [min, max], en radians */
export interface JointLimits {
  q1: readonly [number, number];
  q2: readonly [number, number];
  q3: readonly [number, number];
}

/**
 * Configuration du coude.
 * +1 : coude au-dessus de la cible quand elle est à gauche de l'épaule.
 * -1 : coude au-dessus de la cible quand elle est à droite.
 */
export type ElbowConfig = 1 | -1;

export interface ForwardResult {
  elbow: Vec;
  wrist: Vec;
  tip: Vec;
  /** Orientation absolue de l'outil */
  phi: number;
}

export interface InverseResult {
  joints: Joints;
  /** Faux si la cible est hors de portée : le bras s'étire vers elle */
  reachable: boolean;
  /** Articulations arrêtées par une butée */
  limited: { q1: boolean; q2: boolean; q3: boolean };
}

const TAU = Math.PI * 2;

export const deg = (rad: number): number => (rad * 180) / Math.PI;
export const rad = (degrees: number): number => (degrees * Math.PI) / 180;

/** Ramène un angle dans ]-π, π] */
export function wrap(a: number): number {
  let r = a % TAU;
  if (r <= -Math.PI) r += TAU;
  if (r > Math.PI) r -= TAU;
  return r;
}

/**
 * Ramène un angle dans [-π/2, 3π/2[ : l'intervalle centré sur la verticale.
 *
 * L'épaule ne peut jamais pointer vers le bas, donc la discontinuité de cet
 * intervalle tombe dans une zone interdite. Le lissage des angles ne
 * franchit ainsi jamais de saut de 2π.
 */
export function wrapShoulder(a: number): number {
  return ((((a + Math.PI / 2) % TAU) + TAU) % TAU) - Math.PI / 2;
}

const clamp = (v: number, min: number, max: number): number =>
  v < min ? min : v > max ? max : v;

/** Modèle géométrique direct : angles articulaires → positions */
export function forward(g: ArmGeometry, j: Joints): ForwardResult {
  const a1 = j.q1;
  const a2 = a1 + j.q2;
  const a3 = a2 + j.q3;
  const elbow = { x: g.l1 * Math.cos(a1), y: g.l1 * Math.sin(a1) };
  const wrist = { x: elbow.x + g.l2 * Math.cos(a2), y: elbow.y + g.l2 * Math.sin(a2) };
  const tip = { x: wrist.x + g.l3 * Math.cos(a3), y: wrist.y + g.l3 * Math.sin(a3) };
  return { elbow, wrist, tip, phi: a3 };
}

/**
 * Modèle géométrique inverse.
 *
 * Méthode classique du découplage poignet / porteur :
 *  1. on recule de l3 depuis la cible, dans la direction imposée à l'outil,
 *     ce qui donne la position du poignet ;
 *  2. le porteur à deux segments (l1, l2) est résolu par la loi des cosinus ;
 *  3. q3 complète l'orientation demandée.
 *
 * Si la cible est trop loin ou trop près, le poignet est ramené sur la
 * limite de l'espace de travail : le bras s'étire vers la cible sans jamais
 * produire d'angle invalide. Les butées sont appliquées en dernier.
 */
export function inverse(
  g: ArmGeometry,
  target: Vec,
  phi: number,
  elbow: ElbowConfig,
  limits: JointLimits
): InverseResult {
  let wx = target.x - g.l3 * Math.cos(phi);
  let wy = target.y - g.l3 * Math.sin(phi);

  const maxR = g.l1 + g.l2 - 1e-6;
  const minR = Math.abs(g.l1 - g.l2) + 1e-6;
  const d0 = Math.hypot(wx, wy);
  const reachable = d0 <= maxR && d0 >= minR;

  if (d0 > maxR || d0 < minR) {
    const r = d0 > maxR ? maxR : minR;
    // Cible confondue avec l'épaule : direction arbitraire vers le haut
    const ux = d0 > 1e-9 ? wx / d0 : 0;
    const uy = d0 > 1e-9 ? wy / d0 : 1;
    wx = ux * r;
    wy = uy * r;
  }

  const d2 = wx * wx + wy * wy;
  const c2 = clamp((d2 - g.l1 * g.l1 - g.l2 * g.l2) / (2 * g.l1 * g.l2), -1, 1);
  const q2 = elbow * Math.acos(c2);
  const q1 = wrapShoulder(
    Math.atan2(wy, wx) - Math.atan2(g.l2 * Math.sin(q2), g.l1 + g.l2 * Math.cos(q2))
  );
  const q3 = wrap(phi - q1 - q2);

  const j1 = clamp(q1, limits.q1[0], limits.q1[1]);
  const j2 = clamp(q2, limits.q2[0], limits.q2[1]);
  const j3 = clamp(q3, limits.q3[0], limits.q3[1]);

  return {
    joints: { q1: j1, q2: j2, q3: j3 },
    reachable,
    limited: { q1: j1 !== q1, q2: j2 !== q2, q3: j3 !== q3 },
  };
}

/** Interpolation angulaire par le plus court chemin */
export function lerpAngle(a: number, b: number, t: number): number {
  return a + wrap(b - a) * t;
}

/**
 * Rapproche un angle de sa consigne, comme un servomoteur :
 * filtre du premier ordre, plafonné par une vitesse angulaire maximale.
 *
 * @param rate  raideur du filtre (1/s) : plus elle est grande, plus il suit vite
 * @param maxSpeed vitesse maximale (rad/s)
 * @param dt pas de temps (s)
 */
export function approach(
  current: number,
  target: number,
  rate: number,
  maxSpeed: number,
  dt: number
): number {
  const delta = target - current;
  const step = delta * (1 - Math.exp(-rate * dt));
  const cap = maxSpeed * dt;
  return current + clamp(step, -cap, cap);
}
