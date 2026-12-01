import { NextResponse, type NextRequest } from "next/server";

/**
 * Langues inconnues : `/xx/...` doit répondre 404, pas 500.
 *
 * Le gabarit `[lang]` n'impose plus `dynamicParams = false`, sinon une fiche
 * ajoutée dans l'admin répondait 404 jusqu'au déploiement suivant. Ce filtre
 * renvoie donc ici vers la page 404 du site toute adresse dont le premier
 * segment n'est pas une langue, l'admin ou un fichier.
 */
const ALLOWED = new Set(["fr", "en", "admin"]);

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const first = pathname.split("/")[1];
  // Fichiers du dossier public (CV, photo…) : servis tels quels
  if (ALLOWED.has(first) || pathname.includes(".")) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = "/fr/page-introuvable";
  return NextResponse.rewrite(url);
}

// Les pages des deux langues et l'admin ne passent même pas par ici
export const config = {
  matcher: ["/((?!_next/|fr/|en/|admin/).+)"],
};
