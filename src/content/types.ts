export type Lang = "fr" | "en";

export interface MetaContent {
  name: string;
  title: string;
  description: string;
}

/** Statut d'un résultat : réel, ou à signaler comme estimation / simulation */
export type ResultStatus = "reel" | "estimation" | "simulation";

/** Type de réalisation choisi dans l'admin ; vide : déduit automatiquement */
export type KindChoice = "" | "team" | "personal" | "academic" | "internship" | "venture" | "experience";

/**
 * Champs de l'étude de cas V2, communs aux projets et aux expériences.
 * Rangés dans les colonnes JSONB fr / en existantes : aucune migration.
 * Les champs indépendants de la langue (type, équipe, domaines, statut,
 * vidéo) sont écrits à l'identique dans les deux langues.
 */
export interface CaseFields {
  /** « Mon rôle » : ce que j'ai fait personnellement */
  role: string;
  /** Décisions ou actions clés, trois au plus */
  decisions: { title: string; text: string }[];
  result: string;
  resultStatus: ResultStatus;
  kindChoice: KindChoice;
  /** Taille de l'équipe ; 0 si non renseignée */
  teamSize: number;
  /** Domaines choisis dans l'admin ; vide : déduits des étiquettes */
  domains: string[];
  /** URL publique d'une vidéo en boucle, muette */
  loopVideo: string;
  /** Dépôt GitHub du projet ; vide si aucun */
  repo: string;
}

export interface ExperienceItem extends CaseFields {
  title: string;
  company: string;
  location: string;
  period: string;
  bullets: string[];
  tags: string[];
  images?: string[];
  featured: boolean;
}

export interface EducationItem {
  title: string;
  place: string;
  period: string;
}

/**
 * Récit d'ingénierie d'un projet.
 * Tous les champs sont optionnels : un projet sans récit reste valide et
 * affiche simplement sa description courte et ses points clés.
 */
export interface ProjectNarrative {
  /** Le problème de départ, la commande, le besoin */
  problem?: string;
  /** Contraintes subies : budget, délai, matériel, normes */
  constraints?: string[];
  /** Démarche : comment le problème a été attaqué */
  approach?: string;
  /** Choix de conception et arbitrages */
  design?: string;
  /** Réalisation concrète : fabrication, intégration, code */
  build?: string;
  /** Essais, mesures, validation */
  testing?: string;
  /** Résultats obtenus, si possible chiffrés */
  results?: string[];
  /** Ce que le projet a appris */
  lessons?: string[];
}

export interface ProjectItem extends ProjectNarrative, CaseFields {
  slug: string;
  title: string;
  period: string;
  tagline: string;
  bullets: string[];
  stack: string[];
  tags: string[];
  images?: string[];
  /** Mis en avant sur la page d'accueil */
  featured?: boolean;
}

export interface SkillGroup {
  title: string;
  items: string[];
}

/** Vidéo de présentation, ouverte depuis le bouton flottant */
export interface VideoContent {
  /** Faux si désactivée dans l'admin ou si aucun fichier n'a été envoyé */
  enabled: boolean;
  /** Texte du bouton, ex. « Ma présentation » */
  label: string;
  /** Titre annoncé par la modale (lecteurs d'écran) */
  title: string;
  /** URLs publiques : MP4, image de couverture, sous-titres WebVTT */
  src: string;
  poster: string;
  track: string;
  /** Durée affichée sur la bulle, ex. « 33 s » ; chaîne vide si non renseignée */
  duration: string;
}

/** Actualité courte, ouverte depuis le bouton flottant */
export interface NewsContent {
  enabled: boolean;
  /** Texte du bouton, ex. « Actualités », « Nouveautés » */
  label: string;
  title: string;
  body: string;
  /** URL publique d'une image facultative */
  image: string;
  /** Date de mise à jour au format AAAA-MM-JJ, ou chaîne vide */
  date: string;
}

/** Disponibilité : pilote le voyant, la navigation, le hero et le contact */
export interface StatusContent {
  /** Faux : le voyant vert et la mention « Disponible » disparaissent */
  available: boolean;
  /** Version courte, pour la navigation : « PFE · janv. 2027 » */
  short: string;
  /** Version complète : « PFE de 6 mois dès janvier 2027 · … » */
  long: string;
}

/** Fichiers communs aux deux langues */
export interface Assets {
  cvUrl: string;
  /** CV en anglais ; chaîne vide tant qu'il n'a pas été envoyé */
  cvEnUrl: string;
  /** Dates de mise à jour (AAAA-MM-JJ), renseignées à l'envoi */
  cvUpdated: string;
  cvEnUpdated: string;
  photoUrl: string;
}

/** Blocs de l'accueil V2 */
export interface HomeContent {
  /** Sous-titre technique au-dessus du nom */
  eyebrow: string;
  /** Accroche en deux lignes : la première claire, la seconde atténuée */
  hook: [string, string];
  /** Aperçu « À propos » : trois principes */
  principles: { title: string; text: string }[];
  contactTitle: string;
}

/** Onglet « Maintenant » : ce que j'apprends en ce moment */
export interface NowContent {
  items: string[];
  /** Date de mise à jour (AAAA-MM-JJ), renseignée à l'enregistrement */
  date: string;
}

export interface SiteContent {
  meta: MetaContent;

  status: StatusContent;
  home: HomeContent;
  now: NowContent;

  video: VideoContent;
  news: NewsContent;

  experience: {
    title: string;
    items: ExperienceItem[];
  };

  education: {
    title: string;
    items: EducationItem[];
  };

  projects: {
    title: string;
    intro: string;
    items: ProjectItem[];
  };

  skills: {
    title: string;
    groups: SkillGroup[];
    interestsTitle: string;
    interests: string[];
  };

  contact: {
    email: string;
    phone: string;
    linkedin: string;
    /** Profil GitHub (https://github.com/…) */
    github?: string;
    location: string;
  };

  footer: {
    rights: string;
    /** Signature personnelle, ex. « Conçu et développé par moi » */
    signature: string;
  };
}
