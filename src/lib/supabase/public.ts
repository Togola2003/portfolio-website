import { createClient } from "@supabase/supabase-js";

/**
 * Étiquette de cache unique pour tout le contenu éditorial du site.
 * L'admin appelle `revalidateTag(CONTENT_TAG)` après chaque sauvegarde,
 * ce qui purge le cache instantanément.
 */
export const CONTENT_TAG = "site-content";

/** Filet de sécurité : le cache expire de lui-même au bout de 10 minutes. */
const REVALIDATE_SECONDS = 600;

/**
 * Client Supabase PUBLIC (clé anon).
 * Soumis au Row Level Security : lecture autorisée, écriture interdite.
 *
 * ── Pourquoi le cache est indispensable ici ──
 * Chaque affichage de page appelle `getContent()` (5 requêtes) + `getAssets()`
 * (1 requête). Sans cache, chaque visiteur ET chaque passage de robot
 * d'indexation déclenchait 6 allers-retours vers la base — de quoi saturer
 * l'instance et provoquer les erreurs 522 observées.
 *
 * Le `cache()` de React ne dédoublonne qu'à l'intérieur d'une même requête.
 * C'est le cache de données de Next.js, activé ci-dessous, qui mutualise
 * entre les visiteurs.
 */
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anon) {
    throw new Error(
      "Variables Supabase manquantes : NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY (voir .env.local)"
    );
  }

  return createClient(url, anon, {
    auth: { persistSession: false },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          next: { revalidate: REVALIDATE_SECONDS, tags: [CONTENT_TAG] },
        } as RequestInit),
    },
  });
}

/** URL publique d'un fichier stocké dans le bucket "media". */
export function mediaUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  if (!path) return "";
  if (path.startsWith("http")) return path; // déjà une URL complète
  return `${base}/storage/v1/object/public/media/${path}`;
}
