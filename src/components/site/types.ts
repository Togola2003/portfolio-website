import type { Lang, StatusContent } from "@/content/types";

export interface NavLink {
  href: string;
  label: string;
  /** Préfixes de chemin pour lesquels le lien est « actif » */
  match?: string[];
}

/** Textes de la navigation, déjà traduits */
export interface NavCopy {
  home: string;
  mainNav: string;
  links: NavLink[];
  cv: string;
  search: string;
  menu: string;
  close: string;
  /** Libellé visible du changement de langue, ex. « EN » */
  langShort: string;
  /** Complément lu par les lecteurs d'écran, ex. « English version » */
  langName: string;
  available: string;
}

export interface SiteNavProps {
  lang: Lang;
  name: string;
  copy: NavCopy;
  status: StatusContent;
  /** Page CV du site */
  cvHref: string;
}

export interface ActionBarCopy {
  label: string;
  projects: string;
  cv: string;
  contact: string;
}
