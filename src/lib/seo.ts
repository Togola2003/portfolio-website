import type { Metadata } from "next";
import type { Lang, SiteContent } from "@/content/types";

/**
 * Référencement : adresses canoniques, versions linguistiques, titre et
 * description du site.
 *
 * La description n'est plus lue dans l'ancien champ `meta.description`
 * (qui annonçait encore « mai 2026 ») : elle se construit à partir du
 * sous-titre de l'accueil et du bloc Disponibilité, donc elle reste juste
 * à chaque mise à jour du statut dans l'admin.
 */

/** Adresse canonique et équivalent dans l'autre langue d'une page */
export function alternatesFor(lang: Lang, path = ""): Metadata["alternates"] {
  return {
    canonical: `/${lang}${path}`,
    languages: { fr: `/fr${path}`, en: `/en${path}`, "x-default": `/fr${path}` },
  };
}

export function siteTitle(c: SiteContent, lang: Lang): string {
  const role = lang === "fr" ? "Élève-ingénieur mécatronique" : "Mechatronics engineering student";
  return `${c.meta.name} · ${role}`;
}

export function siteDescription(c: SiteContent): string {
  const status = c.status.available ? ` ${c.status.long}.` : "";
  return `${c.meta.name}, ${c.home.eyebrow}.${status}`;
}

/** Données structurées, prêtes à être placées dans une balise <script> */
export function jsonLd(data: object): string {
  // `<` échappé : le contenu ne peut pas fermer la balise <script>
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
