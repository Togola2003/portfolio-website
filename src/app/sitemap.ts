import type { MetadataRoute } from "next";
import { getRealisations } from "@/content/realisations";
import { SITE_URL } from "@/lib/site";

/**
 * Sitemap des routes publiques : pages fixes, puis une entrée par projet et
 * par expérience, avec leur équivalent dans l'autre langue.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [fr, en] = await Promise.all([getRealisations("fr"), getRealisations("en")]);
  const paths = ["", "/projects", "/about", "/resume"];

  const pages: MetadataRoute.Sitemap = (["fr", "en"] as const).flatMap((lang) =>
    paths.map((path) => ({
      url: `${SITE_URL}/${lang}${path}`,
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : 0.7,
      alternates: { languages: { fr: `${SITE_URL}/fr${path}`, en: `${SITE_URL}/en${path}` } },
    }))
  );

  // Les adresses ne contiennent que le préfixe de langue : même chemin des deux côtés
  const detail: MetadataRoute.Sitemap = fr.map((r) => {
    const path = r.href.replace(/^\/fr/, "");
    const hasEn = en.some((e) => e.href === `/en${path}`);
    return {
      url: `${SITE_URL}/fr${path}`,
      changeFrequency: "yearly" as const,
      priority: 0.6,
      alternates: hasEn ? { languages: { fr: `${SITE_URL}/fr${path}`, en: `${SITE_URL}/en${path}` } } : undefined,
    };
  });
  const enOnly: MetadataRoute.Sitemap = en
    .filter((r) => !fr.some((f) => f.href === r.href.replace(/^\/en/, "/fr")))
    .map((r) => ({ url: `${SITE_URL}${r.href}`, changeFrequency: "yearly" as const, priority: 0.6 }));
  const enDetail: MetadataRoute.Sitemap = en
    .filter((r) => fr.some((f) => f.href === r.href.replace(/^\/en/, "/fr")))
    .map((r) => ({ url: `${SITE_URL}${r.href}`, changeFrequency: "yearly" as const, priority: 0.6 }));

  return [...pages, ...detail, ...enDetail, ...enOnly];
}
