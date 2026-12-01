"use client";

import { toggleVisibility } from "../actions";
import { SubmitButton } from "./SubmitButton";
import { IconEye, IconEyeOff } from "@/components/icons";

/**
 * Bascule « visible / masqué » d'un élément.
 *
 * Masquer n'est pas supprimer : l'élément et toutes ses données restent en
 * base, seul son affichage sur le site public change. L'opération est
 * réversible d'un clic, contrairement à la suppression.
 */
export function VisibilityToggle({
  table,
  id,
  hidden,
}: {
  table: "projects" | "experiences" | "education" | "skill_groups";
  id: string;
  hidden: boolean;
}) {
  return (
    <form action={toggleVisibility}>
      <input type="hidden" name="table" value={table} />
      <input type="hidden" name="id" value={id} />
      {/* On envoie l'état VOULU, pas l'état courant */}
      <input type="hidden" name="hidden" value={hidden ? "false" : "true"} />

      <SubmitButton
        variant="ghost"
        className="btn-sm"
        pendingLabel={hidden ? "Affichage…" : "Masquage…"}
        icon={
          hidden ? (
            <IconEyeOff className="h-4 w-4 text-warm" />
          ) : (
            <IconEye className="h-4 w-4 text-ink-3" />
          )
        }
      >
        {hidden ? "Masqué" : "Visible"}
      </SubmitButton>
    </form>
  );
}
