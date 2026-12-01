"use client";

import type { Lang } from "@/content/types";
import { Workcell, type ArmLabels } from "@/components/hero/RobotArmScene";

/**
 * Zone de travail du bras robotisé sur l'accueil. Les libellés sont figés
 * au niveau du module : leur identité stable évite de relancer la boucle
 * d'animation du bras à chaque rendu.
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

export function HomeWorkcell({ lang, className = "" }: { lang: Lang; className?: string }) {
  return <Workcell labels={ARM_LABELS[lang]} className={className} />;
}
