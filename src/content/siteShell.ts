import "server-only";
import type { Assets, Lang, SiteContent } from "./types";
import type { ActionBarCopy, NavCopy } from "@/components/site/types";
import type { PaletteCopy } from "@/components/command/PaletteDialog";
import type { PaletteItem } from "@/components/command/search";
import { resolveSkill } from "@/lib/skill-icons";
import type { Realisation } from "./realisations";

/**
 * Libellés de la coque du site (navigation, barre mobile, palette) et
 * contenu de la palette de commande, construits à partir du vrai contenu.
 *
 * Les liens « À propos » et « Contact » pointent vers les sections de
 * l'accueil ; ils basculeront vers la page À propos en phase 5.
 */
export function shellCopy(lang: Lang) {
  const fr = lang === "fr";
  const nav: NavCopy = {
    home: fr ? "Accueil" : "Home",
    mainNav: fr ? "Navigation principale" : "Main navigation",
    links: [
      {
        href: `/${lang}/projects`,
        label: fr ? "Projets et expériences" : "Projects and experience",
        match: [`/${lang}/projects`, `/${lang}/experience`],
      },
      { href: `/${lang}/about`, label: fr ? "À propos" : "About", match: [`/${lang}/about`] },
      { href: `/${lang}#contact`, label: "Contact" },
    ],
    cv: "CV",
    search: fr ? "Rechercher" : "Search",
    menu: "Menu",
    close: fr ? "Fermer le menu" : "Close menu",
    langShort: fr ? "EN" : "FR",
    langName: fr ? "English version" : "version française",
    available: fr ? "Disponible" : "Available",
  };

  const actionBar: ActionBarCopy = {
    label: fr ? "Raccourcis" : "Shortcuts",
    projects: fr ? "Projets" : "Projects",
    cv: "CV",
    contact: "Contact",
  };

  const palette: PaletteCopy = {
    title: fr ? "Recherche rapide" : "Quick search",
    placeholder: fr ? "Un projet, une compétence, une action…" : "A project, a skill, an action…",
    empty: fr ? "Aucun résultat." : "No results.",
    copied: fr ? "E-mail copié" : "Email copied",
    copyFailed: fr ? "Copie impossible, voici l'adresse :" : "Could not copy, here is the address:",
    hints: fr
      ? { move: "naviguer", open: "ouvrir", close: "fermer" }
      : { move: "move", open: "open", close: "close" },
  };

  return { nav, actionBar, palette };
}

export function paletteItems(lang: Lang, c: SiteContent, assets: Assets, realisations: Realisation[]): PaletteItem[] {
  const fr = lang === "fr";
  const g = fr
    ? { pages: "Pages", actions: "Actions", projects: "Projets", exp: "Expériences", skills: "Compétences" }
    : { pages: "Pages", actions: "Actions", projects: "Projects", exp: "Experience", skills: "Skills" };

  const pages: PaletteItem[] = [
    { id: "p-home", group: g.pages, label: fr ? "Accueil" : "Home", href: `/${lang}` },
    { id: "p-projects", group: g.pages, label: fr ? "Projets et expériences" : "Projects and experience", href: `/${lang}/projects`, keywords: "realisations work" },
    { id: "p-exp", group: g.pages, label: fr ? "Expérience professionnelle" : "Professional experience", href: `/${lang}/projects?type=experiences`, keywords: "stages internships" },
    { id: "p-about", group: g.pages, label: fr ? "À propos" : "About", href: `/${lang}/about`, keywords: "mindset parcours background" },
    { id: "p-edu", group: g.pages, label: fr ? "Parcours et formation" : "Background and education", href: `/${lang}/about#parcours`, keywords: "EIGSI ecole school formation" },
    { id: "p-skills", group: g.pages, label: fr ? "Compétences" : "Skills", href: `/${lang}/about#competences` },
    { id: "p-now", group: g.pages, label: fr ? "Ce que j'apprends en ce moment" : "What I am learning now", href: `/${lang}/about#maintenant`, keywords: "maintenant now ros qiskit" },
    { id: "p-cv-block", group: g.pages, label: fr ? "CV en une page" : "One-page resume", href: `/${lang}#cv`, keywords: "cv resume" },
    { id: "p-cv", group: g.pages, label: fr ? "Mon CV" : "My resume", href: `/${lang}/resume`, keywords: "cv resume pdf" },
    { id: "p-contact", group: g.pages, label: "Contact", href: `/${lang}#contact`, keywords: "email telephone linkedin" },
  ];

  const actions: PaletteItem[] = [
    { id: "a-cv-fr", group: g.actions, label: fr ? "Télécharger le CV (FR)" : "Download the resume (FR)", href: assets.cvUrl, action: "external", keywords: "cv resume pdf" },
    ...(assets.cvEnUrl
      ? [{ id: "a-cv-en", group: g.actions, label: fr ? "Télécharger le CV (EN)" : "Download the resume (EN)", href: assets.cvEnUrl, action: "external" as const, keywords: "cv resume pdf english" }]
      : []),
    ...(c.contact.email
      ? [{ id: "a-email", group: g.actions, label: fr ? "Copier l'e-mail" : "Copy email address", hint: c.contact.email, action: "copy-email" as const, value: c.contact.email, keywords: "mail contact" }]
      : []),
    ...(c.contact.linkedin
      ? [{ id: "a-linkedin", group: g.actions, label: fr ? "Ouvrir LinkedIn" : "Open LinkedIn", href: c.contact.linkedin, action: "external" as const }]
      : []),
    { id: "a-lang", group: g.actions, label: fr ? "Switch to English" : "Passer en français", href: fr ? "/en" : "/fr", keywords: "langue language english francais" },
  ];

  const projects: PaletteItem[] = c.projects.items.map((p) => ({
    id: `pr-${p.slug}`,
    group: g.projects,
    label: p.title,
    hint: p.period,
    href: `/${lang}/projects/${p.slug}`,
    keywords: [...p.stack, ...p.tags, p.tagline].join(" "),
  }));

  const experiences: PaletteItem[] = realisations
    .filter((r) => r.source === "experience")
    .map((r) => ({
      id: `ex-${r.slug}`,
      group: g.exp,
      label: r.title,
      hint: r.org,
      href: r.href,
      keywords: [...r.tags, r.location, r.period].join(" "),
    }));

  // Une entrée par compétence, sans doublon (même nom dans deux groupes)
  const seen = new Set<string>();
  const skills: PaletteItem[] = [];
  for (const group of c.skills.groups) {
    for (const raw of group.items) {
      const { name } = resolveSkill(raw);
      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      skills.push({ id: `sk-${skills.length}`, group: g.skills, label: name, hint: group.title, href: `/${lang}/about#competences` });
    }
  }

  return [...pages, ...actions, ...projects, ...experiences, ...skills];
}
