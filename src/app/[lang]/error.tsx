"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Button, Eyebrow, LockCorners } from "@/components/ui";

/**
 * Frontière d'erreur des pages publiques (par exemple si Supabase ne répond
 * pas). Même cadre que la page 404, en français ou en anglais selon
 * l'adresse demandée.
 */
const COPY = {
  fr: {
    eyebrow: "Erreur de chargement",
    title: "Le contenu n'a pas pu être chargé",
    text: "La connexion à la base de contenu a échoué. C'est généralement temporaire.",
    retry: "Réessayer",
    home: "Retour à l'accueil",
    ref: "Référence",
  },
  en: {
    eyebrow: "Loading error",
    title: "The content could not be loaded",
    text: "The connection to the content database failed. This is usually temporary.",
    retry: "Try again",
    home: "Back to home",
    ref: "Reference",
  },
} as const;

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const lang = usePathname()?.startsWith("/en") ? "en" : "fr";
  const t = COPY[lang];

  // Trace côté navigateur pour le diagnostic (le détail reste dans les journaux Vercel)
  useEffect(() => {
    console.error("Erreur de rendu page publique :", error);
  }, [error]);

  return (
    <div className="flex min-h-[55vh] items-center justify-center">
      <div className="relative w-full max-w-xl rounded-[28px] border border-white/10 bg-panel/60 p-8 sm:p-10">
        <LockCorners />
        <Eyebrow tone="signal">{t.eyebrow}</Eyebrow>
        <h1 className="mt-4 text-title text-fg">{t.title}</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-fg-2">{t.text}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={reset}>{t.retry}</Button>
          <Button href={`/${lang}`} variant="secondary">
            {t.home}
          </Button>
        </div>
        {error.digest && (
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-fg-3">
            {t.ref} : {error.digest}
          </p>
        )}
      </div>
    </div>
  );
}
