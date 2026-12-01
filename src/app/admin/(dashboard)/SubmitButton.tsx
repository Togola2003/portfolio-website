"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { IconCheck, IconSpinner } from "@/components/icons";

/**
 * Bouton de soumission avec état d'envoi.
 *
 * Problème corrigé : les boutons d'action ne donnaient aucun signe qu'on avait
 * cliqué. On ne savait que l'enregistrement était parti qu'au moment où la page
 * changeait — soit parfois plus d'une seconde plus tard.
 *
 * Ici, dès le clic : le bouton s'enfonce, se désactive, affiche un indicateur
 * qui tourne et change de libellé. `useFormStatus` lit l'état du formulaire
 * parent, donc ce composant doit rester **à l'intérieur** du `<form>`.
 */
export function SubmitButton({
  children = "Enregistrer",
  pendingLabel = "Enregistrement…",
  variant = "primary",
  icon,
  className = "",
  disabled = false,
}: {
  children?: ReactNode;
  pendingLabel?: string;
  variant?: "primary" | "ghost" | "danger";
  icon?: ReactNode;
  className?: string;
  /** Bloque l'envoi, par exemple tant qu'un fichier est encore en cours d'upload */
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();

  const variantClass =
    variant === "primary"
      ? "btn-primary"
      : variant === "danger"
        ? "border border-red-500/50 bg-red-500/15 text-red-200 hover:bg-red-500/25"
        : "btn-ghost";

  return (
    <button
      type="submit"
      disabled={pending || disabled}
      aria-busy={pending}
      className={`btn ${variantClass} disabled:cursor-wait disabled:opacity-70 ${className}`}
    >
      {/* `icon={null}` retire l'icône ; l'omettre garde la coche par défaut.
          `??` ne suffirait pas : il retombe aussi sur la valeur par défaut
          quand on passe explicitement `null`. */}
      {pending ? (
        <IconSpinner className="h-4 w-4 animate-spin" />
      ) : icon === undefined ? (
        <IconCheck className="h-4 w-4" />
      ) : (
        icon
      )}
      {pending ? pendingLabel : children}
    </button>
  );
}
