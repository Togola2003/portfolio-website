import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  experimental: {
    // Cache disque de Turbopack désactivé : il gardait une version périmée
    // des styles Tailwind quand de nouveaux fichiers ou de nouveaux jetons
    // apparaissaient (la V2 a été publiée une fois avec l'ancienne palette,
    // à partir du cache du déploiement précédent). Un build complet prend
    // une dizaine de secondes de plus, mais il est toujours exact.
    turbopackFileSystemCacheForBuild: false,
    turbopackFileSystemCacheForDev: false,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "gviyrsrivitsqksuhykm.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async redirects() {
    return [
      // La racine envoie vers la version française (redirection temporaire :
      // une détection de langue pourra s'y ajouter sans casser de cache)
      { source: "/", destination: "/fr", permanent: false },
      // Les expériences ont rejoint la page « Projets et expériences »
      {
        source: "/:lang(fr|en)/experience",
        destination: "/:lang/projects?type=experiences",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
