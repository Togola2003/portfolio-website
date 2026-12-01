import { notFound } from "next/navigation";

/**
 * Toute adresse inconnue sous /fr ou /en aboutit ici : on renvoie la page
 * 404 du site (avec sa navigation) plutôt que la page blanche par défaut.
 */
export default function UnknownPage(): never {
  notFound();
}
