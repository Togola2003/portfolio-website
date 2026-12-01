"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";
import type { ArmLabels } from "./ArmCanvas";

/**
 * Le dessin du bras est chargé après le reste de la page : le texte et les
 * boutons s'affichent immédiatement. La zone a une hauteur fixe, donc rien
 * ne bouge quand le bras arrive.
 */
const ArmCanvas = dynamic(() => import("./ArmCanvas").then((m) => m.ArmCanvas), {
  ssr: false,
});

export interface WorkcellProps {
  labels: ArmLabels;
  /** Hauteur et largeur de la zone (classes Tailwind) */
  className?: string;
  /** Force le mode « mouvement réduit » (prototype) */
  forceReduced?: boolean;
}

/**
 * Zone de travail du bras robotisé.
 *
 * Le bras ne quitte jamais cette zone. Il y enchaîne son cycle de prise et
 * de dépose, et suit la souris uniquement quand elle y entre. Le curseur
 * réticule du site passe alors en mode « cible » (`data-cursor="target"`).
 *
 * Les paramètres (longueurs, butées, couleurs) sont dans `constants.ts`.
 */
export function Workcell({ labels, className = "", forceReduced = false }: WorkcellProps) {
  const reduced = useReducedMotionSafe() || forceReduced;
  const hostRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={hostRef} data-cursor="target" className={`relative ${className}`}>
      <ArmCanvas hostRef={hostRef} reduced={reduced} labels={labels} />
    </div>
  );
}
