import type { Metadata } from "next";
import type { Lang } from "@/content/types";
import { getRealisations, type Realisation } from "@/content/realisations";
import { alternatesFor } from "@/lib/seo";

/**
 * Outils communs aux pages de fiche (projet ou expérience) : paramètres
 * statiques, métadonnées et voisin suivant dans la liste complète.
 */
export async function staticParams(source: Realisation["source"]) {
  const [fr, en] = await Promise.all([getRealisations("fr"), getRealisations("en")]);
  return [
    ...fr.filter((r) => r.source === source).map((r) => ({ lang: "fr" as Lang, slug: r.slug })),
    ...en.filter((r) => r.source === source).map((r) => ({ lang: "en" as Lang, slug: r.slug })),
  ];
}

export async function findRealisation(lang: Lang, source: Realisation["source"], slug: string) {
  const all = await getRealisations(lang);
  const index = all.findIndex((r) => r.source === source && r.slug === slug);
  if (index === -1) return null;
  const sameSource = all.filter((r) => r.source === source);
  return {
    r: all[index],
    index: sameSource.findIndex((r) => r.slug === slug),
    total: sameSource.length,
    // La suivante dans la liste complète : on passe des projets aux expériences
    next: all.length > 1 ? all[(index + 1) % all.length] : null,
  };
}

export function realisationMetadata(r: Realisation | undefined, lang: Lang): Metadata {
  if (!r) return { title: lang === "fr" ? "Page introuvable" : "Page not found" };
  return {
    title: r.title,
    description: r.summary,
    alternates: alternatesFor(lang, r.href.replace(/^\/(fr|en)/, "")),
    openGraph: {
      title: r.title,
      description: r.summary,
      images: r.images[0] ? [{ url: r.images[0], alt: r.title }] : undefined,
    },
  };
}
