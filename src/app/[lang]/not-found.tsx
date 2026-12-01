"use client";

import { usePathname } from "next/navigation";
import { Button, Eyebrow, LockCorners } from "@/components/ui";

/**
 * Page introuvable, dans la coque du site (navigation, pied de page).
 * Le gabarit ne transmet pas la langue à cette page : on la lit dans
 * l'adresse demandée.
 */
const COPY = {
  fr: {
    eyebrow: "Erreur 404",
    title: "Cette page n'existe pas",
    text: "Le lien est peut-être incomplet, ou la page a été déplacée.",
    home: "Accueil",
    projects: "Voir les projets",
  },
  en: {
    eyebrow: "Error 404",
    title: "This page does not exist",
    text: "The link may be incomplete, or the page has moved.",
    home: "Home",
    projects: "See the projects",
  },
} as const;

export default function NotFound() {
  const lang = usePathname()?.startsWith("/en") ? "en" : "fr";
  const t = COPY[lang];
  return (
    <div className="flex min-h-[55vh] items-center justify-center">
      <div className="relative w-full max-w-xl rounded-[28px] border border-white/10 bg-panel/60 p-8 sm:p-10">
        <LockCorners />
        <Eyebrow tone="signal">{t.eyebrow}</Eyebrow>
        <h1 className="mt-4 text-title text-fg">{t.title}</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-fg-2">{t.text}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href={`/${lang}`}>{t.home}</Button>
          <Button href={`/${lang}/projects`} variant="secondary">
            {t.projects}
          </Button>
        </div>
      </div>
    </div>
  );
}
