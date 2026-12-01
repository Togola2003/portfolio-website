/**
 * Géométrie du fond de circuit imprimé.
 *
 * Module pur, sans dépendance : il fabrique, une seule fois au chargement,
 * les tracés SVG d'un vrai routage de carte électronique :
 *  - des « bus » de pistes parallèles, routées à 45°, qui partent des
 *    broches d'une puce (QFP) ;
 *  - des vias en fin de piste et quelques composants montés en surface.
 */

export type Point = readonly [number, number];

/** Chemin SVG d'une ligne brisée */
export function polyline(points: readonly Point[]): string {
  return points.map(([x, y], i) => `${i ? "L" : "M"}${round(x)} ${round(y)}`).join(" ");
}

const round = (v: number) => Math.round(v * 10) / 10;

/**
 * Décale une ligne brisée de `d` (positif : à gauche du sens de parcours),
 * avec des angles en onglet : deux pistes parallèles restent parallèles
 * dans les virages, comme sur un vrai circuit.
 */
export function offset(points: readonly Point[], d: number): Point[] {
  const normals: [number, number][] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    normals.push([-(y2 - y1) / len, (x2 - x1) / len]);
  }
  return points.map(([x, y], i) => {
    const a = normals[Math.max(0, i - 1)];
    const b = normals[Math.min(normals.length - 1, i)];
    const mx = a[0] + b[0];
    const my = a[1] + b[1];
    const ml = Math.hypot(mx, my) || 1;
    const ux = mx / ml;
    const uy = my / ml;
    // Longueur de l'onglet : d / cos(demi-angle)
    const k = d / (ux * a[0] + uy * a[1] || 1);
    return [x + ux * k, y + uy * k] as const;
  });
}

/** `count` pistes parallèles, centrées sur le tracé guide */
export function bus(points: readonly Point[], count: number, gap: number): Point[][] {
  const first = -((count - 1) * gap) / 2;
  return Array.from({ length: count }, (_, i) => offset(points, first + i * gap));
}

export interface Chip {
  /** Contour du boîtier */
  body: { x: number; y: number; size: number };
  /** Toutes les broches, en un seul chemin */
  pins: string;
  /** Repère de la broche 1 */
  dot: Point;
  label: { x: number; y: number; text: string };
}

/** Boîtier carré à broches sur les quatre côtés (type QFP) */
export function chip(cx: number, cy: number, size: number, pinsPerSide: number, pitch: number, name: string): Chip {
  const h = size / 2;
  const len = 7;
  const first = -((pinsPerSide - 1) * pitch) / 2;
  const segs: string[] = [];
  for (let i = 0; i < pinsPerSide; i++) {
    const o = first + i * pitch;
    segs.push(`M${cx + o} ${cy - h} V${cy - h - len}`); // haut
    segs.push(`M${cx + o} ${cy + h} V${cy + h + len}`); // bas
    segs.push(`M${cx - h} ${cy + o} H${cx - h - len}`); // gauche
    segs.push(`M${cx + h} ${cy + o} H${cx + h + len}`); // droite
  }
  return {
    body: { x: cx - h, y: cy - h, size },
    pins: segs.join(" "),
    dot: [cx - h + 8, cy - h + 8],
    label: { x: cx, y: cy + 4, text: name },
  };
}

/** Composant CMS à deux plots, centré sur un point de piste horizontale */
export function smd(x: number, y: number): string {
  const w = 7;
  const h = 9;
  return `M${x - 9} ${y - h / 2} h${w} v${h} h${-w} Z M${x + 2} ${y - h / 2} h${w} v${h} h${-w} Z`;
}
