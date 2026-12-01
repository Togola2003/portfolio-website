"use client";

import type { Lang } from "@/content/types";
import {
  Conveyor,
  Workcell,
  type ArmLabels,
  type ConveyorItem,
  type ConveyorLabels,
} from "@/components/hero/RobotArmScene";

/**
 * Parties interactives de l'accueil : la zone du bras et le convoyeur.
 * Les libellés sont figés au niveau du module : leur identité stable évite
 * de relancer la boucle d'animation du bras à chaque rendu.
 */
const ARM_LABELS: Record<Lang, ArmLabels> = {
  fr: {
    modes: { track: "SUIVI · CURSEUR", cycle: "CYCLE AUTO · A ⇄ B" },
    limit: "BUTÉE",
    stations: ["POSTE A", "POSTE B"],
  },
  en: {
    modes: { track: "TRACKING · CURSOR", cycle: "AUTO CYCLE · A ⇄ B" },
    limit: "LIMIT",
    stations: ["STATION A", "STATION B"],
  },
};

const CONVEYOR_LABELS: Record<Lang, ConveyorLabels> = {
  fr: {
    eyebrow: "Réalisations",
    title: "Projets et expériences",
    prev: "Précédent",
    next: "Suivant",
    region: "Projets et expériences, défilement horizontal",
    open: "Ouverture de la fiche",
  },
  en: {
    eyebrow: "Work",
    title: "Projects and experience",
    prev: "Previous",
    next: "Next",
    region: "Projects and experience, horizontal scrolling",
    open: "Opening the case study",
  },
};

export function HomeWorkcell({ lang }: { lang: Lang }) {
  return <Workcell labels={ARM_LABELS[lang]} className="h-[clamp(240px,34svh,340px)] lg:col-span-8" />;
}

export function HomeConveyor({ lang, items }: { lang: Lang; items: ConveyorItem[] }) {
  return <Conveyor items={items} labels={CONVEYOR_LABELS[lang]} />;
}
