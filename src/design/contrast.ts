/**
 * Contraste WCAG 2.x entre deux couleurs hexadécimales (#rrggbb).
 * Module pur, vérifié par src/design/contrast.test.ts.
 */

function channel(v: number): number {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) throw new Error(`Couleur invalide : ${hex}`);
  const n = parseInt(m[1], 16);
  const r = channel((n >> 16) & 255);
  const g = channel((n >> 8) & 255);
  const b = channel(n & 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** Niveau atteint pour du texte courant (AA : 4,5, AAA : 7) */
export function grade(ratio: number): "AAA" | "AA" | "échec" {
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  return "échec";
}

/** Palette V2 : miroir des jetons de globals.css, pour les vérifications */
export const PALETTE = {
  night: "#0b1a2e",
  nightDeep: "#070f1c",
  panel: "#0d2038",
  panelHi: "#12294a",
  fg: "#f5f7fa",
  fg2: "#b4c4d6",
  fg3: "#7d93ad",
  signal: "#22d3ee",
  signalInk: "#06121f",
  live: "#4ade80",
} as const;
