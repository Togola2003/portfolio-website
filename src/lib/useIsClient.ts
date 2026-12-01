import { useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * Vrai une fois le composant affiché dans le navigateur, faux pendant le
 * rendu serveur. Sert aux portails, qui ont besoin de `document.body`.
 *
 * Remplace le motif `useEffect(() => setMounted(true), [])`, qui provoque
 * un second rendu inutile.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}
