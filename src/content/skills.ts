import type { SiteContent } from "./types";
import type { Realisation } from "./realisations";
import type { SkillCard } from "@/components/about/AboutTabs";
import { resolveSkill } from "@/lib/skill-icons";
import { normalize } from "@/components/command/search";

/**
 * Chaque compétence saisie dans l'admin, avec les réalisations qui la
 * prouvent (son nom apparaît dans leur titre, leurs outils, leurs
 * étiquettes ou leurs points). Utilisé par l'accueil et la page À propos.
 */
export function skillsWithProof(groups: SiteContent["skills"]["groups"], all: Realisation[]): SkillCard[] {
  const corpus = all.map((r) => ({
    r,
    text: normalize(
      [r.title, ...r.stack, ...r.tags, ...r.points, r.summary, r.role, r.result, ...r.decisions.flatMap((d) => [d.title, d.text])].join(" ")
    ),
  }));
  return groups.flatMap((g) =>
    g.items.map((raw) => {
      const s = resolveSkill(raw);
      // « CATIA / 3DEXPERIENCE » → « catia », « 3dexperience » ;
      // « Conception mécanique et dimensionnement » → « conception mecanique », « dimensionnement »
      const keys = s.name
        .split(/[/,()]| et | and /)
        .map((k) => normalize(k))
        .filter((k) => k.length >= 3 && !["niveau", "pratique"].includes(k));
      const usedIn = corpus
        .filter(({ text }) => keys.some((k) => new RegExp(`(^|[^a-z0-9])${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`).test(text)))
        .map(({ r }) => ({ title: r.title, href: r.href }));
      return { key: `${g.title}-${raw}`, name: s.name, level: s.level ?? "", group: g.title, brand: s.brand, family: s.family, usedIn };
    })
  );
}
