import * as si from "simple-icons";

/**
 * Résolution des pictogrammes de compétences.
 *
 * Exécuté **côté serveur uniquement** : `simple-icons` contient plusieurs
 * milliers de marques, on ne veut pas de ça dans le bundle du navigateur.
 * La page résout tout au rendu et ne transmet au composant client que le
 * tracé SVG et la couleur des logos réellement utilisés.
 */

type SimpleIcon = { title: string; hex: string; path: string };

/** Famille technique, utilisée quand aucun logo de marque ne correspond */
export type Family =
  | "cube"
  | "chip"
  | "code"
  | "wave"
  | "gauge"
  | "badge"
  | "wrench"
  | "bolt"
  | "table"
  | "layers";

export interface ResolvedSkill {
  /** Libellé brut, sert de clé React */
  raw: string;
  /** Nom de la compétence, sans le niveau */
  name: string;
  /** Niveau, seulement s'il était présent dans la donnée */
  level?: string;
  /** Logo officiel de la marque, quand elle est identifiée */
  brand?: { title: string; path: string; color: string };
  /** Repli : pictogramme de la famille technique */
  family: Family;
}

/**
 * Correspondance mot-clé → marque.
 * L'ordre compte : le plus spécifique d'abord.
 */
const BRANDS: { keys: string[]; icon: SimpleIcon | undefined }[] = [
  { keys: ["catia", "3dexperience", "dassault", "solidworks"], icon: si.siDassaultsystemes },
  { keys: ["autocad"], icon: si.siAutocad },
  { keys: ["freecad"], icon: si.siFreecad },
  { keys: ["autodesk", "fusion 360", "inventor"], icon: si.siAutodesk },
  { keys: ["comsol"], icon: si.siComsol },
  { keys: ["ansys"], icon: si.siAnsys },
  { keys: ["arduino"], icon: si.siArduino },
  { keys: ["raspberry"], icon: si.siRaspberrypi },
  { keys: ["esp32", "esp8266", "espressif"], icon: si.siEspressif },
  { keys: ["stm32", "stmicro"], icon: si.siStmicroelectronics },
  { keys: ["kicad"], icon: si.siKicad },
  { keys: ["labview"], icon: si.siLabview },
  { keys: ["siemens", "tia portal"], icon: si.siSiemens },
  { keys: ["blender"], icon: si.siBlender },
  { keys: ["proteus"], icon: si.siProteus },
  { keys: ["python"], icon: si.siPython },
  { keys: ["c++", "cpp"], icon: si.siCplusplus },
  { keys: ["typescript"], icon: si.siTypescript },
  { keys: ["next.js", "nextjs"], icon: si.siNextdotjs },
  { keys: ["react"], icon: si.siReact },
  { keys: ["tailwind"], icon: si.siTailwindcss },
  { keys: ["supabase"], icon: si.siSupabase },
  { keys: ["postgre", "postgres"], icon: si.siPostgresql },
  { keys: ["mysql"], icon: si.siMysql },
  { keys: ["node.js", "nodejs"], icon: si.siNodedotjs },
  { keys: ["docker"], icon: si.siDocker },
  { keys: ["vercel"], icon: si.siVercel },
  { keys: ["figma"], icon: si.siFigma },
  { keys: ["notion"], icon: si.siNotion },
  { keys: ["github"], icon: si.siGithub },
  { keys: ["linux"], icon: si.siLinux },
  { keys: ["git"], icon: si.siGit },
];

/**
 * Correspondance mot-clé → famille technique.
 * Sert pour tout ce qui n'est pas un logiciel : soudure, cotation, Lean…
 */
const FAMILIES: { keys: string[]; family: Family }[] = [
  { keys: ["cao", "impression 3d", "conception 3d", "modelisation", "modélisation"], family: "cube" },
  { keys: ["simulation", "elements finis", "éléments finis", "thermique", "electromagnet", "électromagnét", "calcul", "matlab"], family: "wave" },
  { keys: ["capteur", "embarqu", "electroniq", "électroniq", "microcontr", "pcb", "cablage", "câblage", "carte"], family: "chip" },
  { keys: ["java", "javascript", "code", "programm", "ihm", "script", "logiciel", "console"], family: "code" },
  { keys: ["mesure", "metrolog", "métrolog", "cotation", "controle", "contrôle", "oscilloscope", "multimetre", "multimètre", "dimensionnel", "tolerance", "tolérance"], family: "gauge" },
  { keys: ["lean", "5s", "kaizen", "qualit", "norme", "iso", "amdec", "methode", "méthode", "audit", "securite", "sécurité"], family: "badge" },
  { keys: ["energ", "énerg", "electri", "électri", "puissance", "batterie", "moteur", "soudure"], family: "bolt" },
  { keys: ["mecani", "mécani", "maintenance", "usinage", "fabrication", "montage", "atelier", "dimensionnement"], family: "wrench" },
  { keys: ["office", "excel", "word", "powerpoint", "bureautique", "gestion", "document", "tableaux"], family: "table" },
];

/** Luminance relative WCAG d'une couleur hexadécimale */
function luminance(hex: string): number {
  const v = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(v.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Couleur d'affichage du logo sur fond graphite.
 *
 * Certaines marques ont un noir officiel (Autodesk, Open3D) qui serait
 * invisible : on les bascule sur un gris clair plutôt que de les afficher
 * dans une couleur inventée.
 */
function displayColor(hex: string): string {
  return luminance(hex) < 0.12 ? "#dbe4ee" : `#${hex}`;
}

/** Sépare « CATIA / 3DEXPERIENCE - bon niveau » en nom + niveau. */
function split(raw: string): { name: string; level?: string } {
  const m = raw.match(/^(.*?)\s+[–—-]\s+(.+)$/);
  return m ? { name: m[1].trim(), level: m[2].trim() } : { name: raw.trim() };
}

/**
 * Le nom d'une marque doit apparaître comme un mot entier : « notions ISO »
 * ne doit pas afficher le logo de Notion.
 */
function hasWord(text: string, key: string): boolean {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`).test(text);
}

export function resolveSkill(raw: string): ResolvedSkill {
  const s = raw.toLowerCase();
  const { name, level } = split(raw);

  for (const b of BRANDS) {
    if (b.icon && b.keys.some((k) => hasWord(s, k))) {
      return {
        raw,
        name,
        level,
        brand: {
          title: b.icon.title,
          path: b.icon.path,
          color: displayColor(b.icon.hex),
        },
        family: "layers",
      };
    }
  }

  for (const f of FAMILIES) {
    if (f.keys.some((k) => s.includes(k))) {
      return { raw, name, level, family: f.family };
    }
  }

  return { raw, name, level, family: "layers" };
}
