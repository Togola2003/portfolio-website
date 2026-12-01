import type { SVGProps } from "react";

/**
 * Jeu d'icônes du site — tracé unique, 1,5 px, grille 24×24.
 *
 * Remplace les emojis (✉ 📞 📋 📄 📍 ✕) qui rendaient différemment selon
 * les systèmes et cassaient la cohérence typographique.
 *
 * Usage : `<IconMail className="h-4 w-4" />`. La couleur suit `currentColor`.
 * Une icône purement décorative est masquée aux lecteurs d'écran ;
 * une icône porteuse de sens reçoit un `title` via la prop `label`.
 */
type IconProps = SVGProps<SVGSVGElement> & { label?: string };

function Icon({ label, children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      {...props}
    >
      {label ? <title>{label}</title> : null}
      {children}
    </svg>
  );
}

export const IconMail = (p: IconProps) => (
  <Icon {...p}>
    <rect x="2.5" y="4.5" width="19" height="15" rx="2" />
    <path d="m3 7 8.2 5.6a1.4 1.4 0 0 0 1.6 0L21 7" />
  </Icon>
);

export const IconPhone = (p: IconProps) => (
  <Icon {...p}>
    <path d="M7.5 3.5h-3a1.5 1.5 0 0 0-1.5 1.6c.5 7.9 6.5 13.9 14.4 14.4a1.5 1.5 0 0 0 1.6-1.5v-3a1.5 1.5 0 0 0-1.2-1.5l-2.6-.5a1.5 1.5 0 0 0-1.5.7l-.6 1a12 12 0 0 1-5.3-5.3l1-.6a1.5 1.5 0 0 0 .7-1.5L9 4.7a1.5 1.5 0 0 0-1.5-1.2Z" />
  </Icon>
);

export const IconCopy = (p: IconProps) => (
  <Icon {...p}>
    <rect x="9" y="9" width="12" height="12" rx="2" />
    <path d="M15 5.5A2.5 2.5 0 0 0 12.5 3H5.5A2.5 2.5 0 0 0 3 5.5v7A2.5 2.5 0 0 0 5.5 15" />
  </Icon>
);

export const IconCheck = (p: IconProps) => (
  <Icon {...p}>
    <path d="m4.5 12.5 5 5 10-11" />
  </Icon>
);

export const IconClose = (p: IconProps) => (
  <Icon {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Icon>
);

export const IconPin = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 21.5s7-5.8 7-11.3a7 7 0 1 0-14 0c0 5.5 7 11.3 7 11.3Z" />
    <circle cx="12" cy="10" r="2.5" />
  </Icon>
);

export const IconDownload = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3v12" />
    <path d="m7 10.5 5 5 5-5" />
    <path d="M3.5 20.5h17" />
  </Icon>
);

export const IconDocument = (p: IconProps) => (
  <Icon {...p}>
    <path d="M14 2.5H6.5A1.5 1.5 0 0 0 5 4v16a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 20V7.5Z" />
    <path d="M14 2.5V7a.5.5 0 0 0 .5.5H19" />
  </Icon>
);

export const IconArrowRight = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 12h16" />
    <path d="m14 6 6 6-6 6" />
  </Icon>
);

export const IconArrowLeft = (p: IconProps) => (
  <Icon {...p}>
    <path d="M20 12H4" />
    <path d="m10 6-6 6 6 6" />
  </Icon>
);

export const IconChevronRight = (p: IconProps) => (
  <Icon {...p}>
    <path d="m9 5 7 7-7 7" />
  </Icon>
);

export const IconChevronLeft = (p: IconProps) => (
  <Icon {...p}>
    <path d="m15 5-7 7 7 7" />
  </Icon>
);

export const IconMenu = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3.5 7h17M3.5 12h17M3.5 17h17" />
  </Icon>
);

export const IconSearch = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.4-4.4" />
  </Icon>
);

export const IconLinkedIn = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3" y="3" width="18" height="18" rx="2.5" />
    <path d="M7.5 10.5V17" />
    <circle cx="7.5" cy="7.3" r=".9" fill="currentColor" stroke="none" />
    <path d="M11.5 17v-3.6a2.4 2.4 0 0 1 4.8 0V17" />
    <path d="M11.5 10.5V17" />
  </Icon>
);

/** GitHub (tracé de la bibliothèque Lucide, licence ISC) */
export const IconGitHub = (p: IconProps) => (
  <Icon {...p}>
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </Icon>
);

/* ═══════════════════════════════════════════════════════════════
   Icônes de compétences — un pictogramme par famille technique.
   Même grille, même graisse : elles appartiennent au même système.
   ═══════════════════════════════════════════════════════════════ */

/** Conception 3D, CAO */
export const IconCube = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 2.6 20.5 7v10L12 21.4 3.5 17V7Z" />
    <path d="M3.8 7.2 12 11.8l8.2-4.6" />
    <path d="M12 11.8v9.4" />
  </Icon>
);

/** Systèmes embarqués, électronique */
export const IconChip = (p: IconProps) => (
  <Icon {...p}>
    <rect x="7.5" y="7.5" width="9" height="9" rx="1.6" />
    <path d="M10 2.8v3M14 2.8v3M10 18.2v3M14 18.2v3M2.8 10h3M2.8 14h3M18.2 10h3M18.2 14h3" />
  </Icon>
);

/** Programmation */
export const IconCode = (p: IconProps) => (
  <Icon {...p}>
    <path d="m8.5 8-4.5 4 4.5 4" />
    <path d="m15.5 8 4.5 4-4.5 4" />
  </Icon>
);

/** Simulation, calcul numérique */
export const IconWave = (p: IconProps) => (
  <Icon {...p}>
    <path d="M2.5 12c2 0 2-5 4-5s2 10 4 10 2-10 4-10 2 5 4 5" />
  </Icon>
);

/** Mesure, instrumentation */
export const IconGauge = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3.5 17a9 9 0 1 1 17 0" />
    <path d="m12 13.5 4-4" />
    <circle cx="12" cy="15" r="1.3" fill="currentColor" stroke="none" />
  </Icon>
);

/** Qualité, méthode, validation */
export const IconBadgeCheck = (p: IconProps) => (
  <Icon {...p}>
    <path d="m12 2.7 2.3 1.9 3 .1.6 2.9 2.2 2-1.2 2.7 .5 3-2.8 1.1-1.6 2.5-2.9-.6-2.6 1.5-2.6-1.5-2.9.6-1.6-2.5-2.8-1.1.5-3L3.9 9.6l2.2-2 .6-2.9 3-.1Z" />
    <path d="m9 12 2.1 2.1L15.3 10" />
  </Icon>
);

/** Mécanique, maintenance */
export const IconWrench = (p: IconProps) => (
  <Icon {...p}>
    <path d="M15.2 3.4a5.5 5.5 0 0 0-6.6 7l-5.1 5.1a2 2 0 0 0 0 2.8l2.2 2.2a2 2 0 0 0 2.8 0l5.1-5.1a5.5 5.5 0 0 0 7-6.6l-3.1 3.1-3-.8-.8-3Z" />
  </Icon>
);

/** Énergie, électricité */
export const IconBolt = (p: IconProps) => (
  <Icon {...p}>
    <path d="M13.4 2.5 4.8 13.2h5.8l-.9 8.3 8.6-10.7h-5.8Z" />
  </Icon>
);

/** Bureautique, documentation */
export const IconTable = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3" y="4.5" width="18" height="15" rx="2" />
    <path d="M3 9.5h18M9 9.5v10" />
  </Icon>
);

/** Envoi de fichier */
export const IconUpload = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 15.5V3.5" />
    <path d="m7 8.5 5-5 5 5" />
    <path d="M3.5 20.5h17" />
  </Icon>
);

/** Lecture — triangle plein, lisible même en très petit */
export const IconPlay = (p: IconProps) => (
  <Icon {...p}>
    <path d="M8 5.6v12.8a.9.9 0 0 0 1.37.77l10.2-6.4a.9.9 0 0 0 0-1.54L9.37 4.83A.9.9 0 0 0 8 5.6Z" fill="currentColor" />
  </Icon>
);

/** Porte-voix — actualités */
export const IconMegaphone = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3.5 10.2v3.6a1.2 1.2 0 0 0 1.2 1.2h2.1l9.7 4.8V4.2L6.8 9H4.7a1.2 1.2 0 0 0-1.2 1.2Z" />
    <path d="m6.8 15 1.3 4.6a1.2 1.2 0 0 0 1.16.9h.94" />
    <path d="M19.5 9.5a3.6 3.6 0 0 1 0 5" />
  </Icon>
);

/** Corbeille — suppression */
export const IconTrash = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 6.5h16" />
    <path d="M9.5 6.5V4.8A1.3 1.3 0 0 1 10.8 3.5h2.4a1.3 1.3 0 0 1 1.3 1.3v1.7" />
    <path d="M6.5 6.5 7.4 19a1.6 1.6 0 0 0 1.6 1.5h6a1.6 1.6 0 0 0 1.6-1.5l.9-12.5" />
    <path d="M10.5 10.5v6M13.5 10.5v6" />
  </Icon>
);

/** Cadenas — authentification */
export const IconLock = (p: IconProps) => (
  <Icon {...p}>
    <rect x="4" y="10.5" width="16" height="10.5" rx="2" />
    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
  </Icon>
);

/** Indicateur d'attente — à faire tourner via `animate-spin` */
export const IconSpinner = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3a9 9 0 1 0 9 9" />
  </Icon>
);

/** Œil — visibilité activée */
export const IconEye = (p: IconProps) => (
  <Icon {...p}>
    <path d="M2.2 12S5.6 5.5 12 5.5 21.8 12 21.8 12 18.4 18.5 12 18.5 2.2 12 2.2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
);

/** Œil barré — élément masqué */
export const IconEyeOff = (p: IconProps) => (
  <Icon {...p}>
    <path d="M9.9 5.8A9.9 9.9 0 0 1 12 5.5c6.4 0 9.8 6.5 9.8 6.5a17 17 0 0 1-3 3.9" />
    <path d="M6.3 7.8A16.8 16.8 0 0 0 2.2 12S5.6 18.5 12 18.5a9.7 9.7 0 0 0 4.2-.9" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    <path d="m3.5 3.5 17 17" />
  </Icon>
);

/** Repli générique */
export const IconLayers = (p: IconProps) => (
  <Icon {...p}>
    <path d="m12 3 8.5 4.5L12 12 3.5 7.5Z" />
    <path d="m3.5 12.5 8.5 4.5 8.5-4.5" />
  </Icon>
);
