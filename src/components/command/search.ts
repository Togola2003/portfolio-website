/**
 * Recherche de la palette de commande. Module pur, testé par `npm test`.
 *
 * Insensible à la casse et aux accents : « electronique » trouve
 * « Électronique ». Chaque mot tapé doit apparaître dans le libellé ou les
 * mots-clés ; les correspondances en début de libellé passent devant.
 */

export interface PaletteItem {
  id: string;
  group: string;
  label: string;
  /** Précision affichée à droite : période, entreprise, raccourci */
  hint?: string;
  /** Mots-clés cachés : outils, domaines, synonymes */
  keywords?: string;
  /** Lien interne ou externe */
  href?: string;
  /** Action exécutée par la palette elle-même */
  action?: "copy-email" | "external";
  /** Valeur utilisée par l'action (adresse e-mail, URL) */
  value?: string;
}

export function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/** Score d'un élément pour une requête ; -1 s'il ne correspond pas */
export function score(item: PaletteItem, query: string): number {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return 0;
  const label = normalize(item.label);
  const haystack = `${label} ${normalize(item.hint ?? "")} ${normalize(item.keywords ?? "")}`;
  let total = 0;
  for (const w of words) {
    const at = haystack.indexOf(w);
    if (at === -1) return -1;
    if (label.startsWith(w)) total += 30;
    else if (label.includes(` ${w}`)) total += 20;
    else if (label.includes(w)) total += 10;
    else total += 2;
  }
  return total;
}

/** Éléments correspondants, du plus pertinent au moins pertinent */
export function search(items: PaletteItem[], query: string, limit = 40): PaletteItem[] {
  if (!normalize(query)) return items.slice(0, limit);
  return items
    .map((item, i) => ({ item, i, s: score(item, query) }))
    .filter((r) => r.s >= 0)
    // À score égal, l'ordre d'origine (pages, puis projets…) est conservé
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, limit)
    .map((r) => r.item);
}
