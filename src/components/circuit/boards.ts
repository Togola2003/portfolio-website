/**
 * Les deux cartes du fond : une pour les grands écrans, une pour le mobile.
 *
 * Tout est routé dans les marges, autour du texte et de la photo, pour que
 * les pistes ne passent jamais sous un mot. Coordonnées dans la viewBox.
 */
import { bus, chip, polyline, smd, type Chip, type Point } from "./layout";

export interface Pulse {
  d: string;
  /** Durée d'un trajet (s) et décalage de départ (s) */
  dur: number;
  delay: number;
}

export interface Board {
  viewBox: string;
  traces: string[];
  pulses: Pulse[];
  chips: Chip[];
  parts: string[];
  vias: Point[];
}

/** Un groupe de pistes ; `pulse` lance un train d'impulsions décalées */
interface Route {
  path: Point[];
  count: number;
  gap: number;
  pulse?: { dur: number; delay: number };
  /** Vias au bout de chaque piste */
  vias?: boolean;
}

function build(viewBox: string, routes: Route[], chips: Chip[], parts: string[]): Board {
  const traces: string[] = [];
  const pulses: Pulse[] = [];
  const vias: Point[] = [];
  for (const r of routes) {
    const lines = bus(r.path, r.count, r.gap);
    lines.forEach((line, i) => {
      const d = polyline(line);
      traces.push(d);
      // Les impulsions d'un même bus partent en léger décalage : un « train »
      if (r.pulse) pulses.push({ d, dur: r.pulse.dur, delay: r.pulse.delay + i * 0.22 });
      if (r.vias) vias.push(line[line.length - 1]);
    });
  }
  return { viewBox, traces, pulses, chips, parts, vias };
}

const PITCH = 9;

const U1 = chip(1366, 190, 56, 4, PITCH, "U1");
const U2 = chip(96, 610, 56, 4, PITCH, "U2");

export const WIDE: Board = build(
  "0 0 1440 900",
  [
    // U1 : broches du bas vers le bord droit
    { path: [[1366, 225], [1366, 470], [1440, 544]], count: 4, gap: PITCH, pulse: { dur: 4.6, delay: 0.4 } },
    // U1 : broches du haut vers le bord supérieur
    { path: [[1366, 155], [1366, 112], [1414, 64], [1414, 0]], count: 4, gap: PITCH },
    // U1 : broches de droite
    { path: [[1401, 190], [1440, 190]], count: 4, gap: PITCH },
    // U2 : broches du haut vers le bord gauche
    { path: [[96, 575], [96, 330], [40, 274], [0, 274]], count: 4, gap: PITCH, pulse: { dur: 5.4, delay: 1.6 } },
    // U2 : broches du bas
    { path: [[96, 645], [96, 760], [150, 814], [420, 814]], count: 4, gap: PITCH, pulse: { dur: 6.2, delay: 2.8 }, vias: true },
    // U2 : broches de gauche
    { path: [[61, 610], [0, 610]], count: 4, gap: PITCH },
    // Bus en haut à gauche, au-dessus du texte
    { path: [[0, 96], [170, 96], [202, 64], [430, 64]], count: 3, gap: 8, pulse: { dur: 5, delay: 0 }, vias: true },
    // Petit bus en haut, entre le texte et la photo
    { path: [[700, 0], [700, 28], [732, 60], [820, 60]], count: 2, gap: 8, vias: true },
    // Bus en bas, vers le centre
    { path: [[560, 900], [560, 852], [600, 812], [840, 812]], count: 3, gap: 8, pulse: { dur: 5.8, delay: 3.4 }, vias: true },
    // Lignes porteuses des composants
    { path: [[560, 22], [660, 22]], count: 1, gap: 0, vias: true },
    { path: [[1290, 700], [1380, 700]], count: 1, gap: 0, vias: true },
  ],
  [U1, U2],
  [smd(610, 22), smd(1336, 700)]
);

/** Bande de la zone du bras : pistes dans les marges gauche et droite seulement */
export const BAND: Board = build(
  "0 0 1440 400",
  [
    { path: [[0, 36], [90, 36], [120, 66], [120, 380]], count: 3, gap: 8, pulse: { dur: 5.2, delay: 0.8 }, vias: true },
    { path: [[1440, 52], [1350, 52], [1318, 84], [1318, 330], [1350, 362], [1440, 362]], count: 3, gap: 8, pulse: { dur: 6, delay: 2.2 } },
  ],
  [],
  []
);

const U3 = chip(352, 70, 34, 3, 7, "U3");

export const NARROW: Board = build(
  "0 0 390 844",
  [
    // Marge droite : de la puce vers le bas
    { path: [[352, 94], [352, 250], [372, 270], [372, 340]], count: 3, gap: 7, pulse: { dur: 4.8, delay: 0.6 }, vias: true },
    // Marge gauche
    { path: [[0, 56], [28, 56], [46, 74], [46, 300]], count: 3, gap: 7, pulse: { dur: 5.6, delay: 1.8 }, vias: true },
  ],
  [U3],
  []
);
