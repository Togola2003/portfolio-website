/**
 * Ouverture de la palette de commande depuis n'importe quel composant
 * (bouton de la navigation, menu mobile), sans dépendance entre eux.
 */
export const PALETTE_EVENT = "palette:open";

export function openPalette() {
  window.dispatchEvent(new Event(PALETTE_EVENT));
}
