/**
 * URL publique canonique du site.
 *
 * Utilisée pour les metadata Open Graph, le sitemap et robots.txt.
 * Vercel expose `VERCEL_PROJECT_PRODUCTION_URL` sur tous les déploiements,
 * ce qui évite de coder le domaine en dur.
 */
export const SITE_URL = (() => {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");

  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;

  return "http://localhost:3000";
})();
