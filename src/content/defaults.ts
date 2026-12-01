import type { HomeContent, Lang, NowContent } from "./types";

/**
 * Textes par défaut des blocs ajoutés par la V2, affichés tant que le bloc
 * n'a pas été enregistré dans l'admin (Textes → Accueil, Textes → Maintenant).
 *
 * Ils reprennent ce qui a été validé : l'accroche 3, les faits et les
 * apprentissages fournis dans le cahier des charges, et des principes tirés
 * mot pour mot du texte « Mon mindset » existant. Aucun chiffre inventé.
 */
export const HOME_DEFAULTS: Record<Lang, HomeContent> = {
  fr: {
    eyebrow: "Élève-ingénieur mécatronique · EIGSI La Rochelle · 5e année",
    hook: ["Mécanique, électronique, code.", "Je fais tourner l'ensemble."],
    proofs: [
      "Bras robotisé · conçu en équipe de 4",
      "VOLTIFY · 100 % des simulations énergétiques",
      "Vision par ordinateur · projet personnel",
      "ROS 2 · en cours de formation",
    ],
    principles: [
      {
        title: "Retirer avant d'ajouter",
        text: "Le préhenseur souple du bras robotique a remplacé des capteurs de force par une propriété du matériau.",
      },
      {
        title: "Apprendre vite, en profondeur",
        text: "AutoCAD appris en une semaine en stage ; ce site construit sans bagage en développement au départ.",
      },
      { title: "Le terrain d'abord", text: "Comprendre l'atelier ou le chantier avant de concevoir au bureau." },
    ],
    contactTitle: "Construisons quelque chose.",
  },
  en: {
    eyebrow: "Mechatronics engineering student · EIGSI La Rochelle · 5th year",
    hook: ["Mechanics, electronics, code.", "I make them run together."],
    proofs: [
      "Robotic arm · designed in a team of 4",
      "VOLTIFY · 100% of the energy simulations",
      "Computer vision · personal project",
      "ROS 2 · currently learning",
    ],
    principles: [
      {
        title: "Remove before adding",
        text: "The soft gripper of the robotic arm replaced force sensors with a property of the material.",
      },
      {
        title: "Learn fast, in depth",
        text: "AutoCAD learned in one week during an internship; this site built with no development background.",
      },
      { title: "Field first", text: "Understand the workshop or the site before designing at the desk." },
    ],
    contactTitle: "Let's build something.",
  },
};

export const NOW_DEFAULTS: Record<Lang, NowContent> = {
  fr: {
    items: [
      "ROS 2 : prise en main de l'environnement",
      "Robotique de manipulation : Denavit-Hartenberg et modèle géométrique direct",
      "Bases de l'informatique quantique avec Qiskit",
    ],
    date: "",
  },
  en: {
    items: [
      "ROS 2: getting started with the environment",
      "Manipulation robotics: Denavit-Hartenberg and forward kinematics",
      "Quantum computing basics with Qiskit",
    ],
    date: "",
  },
};
