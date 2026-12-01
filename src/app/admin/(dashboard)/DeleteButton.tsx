"use client";

import { useEffect, useRef, useState } from "react";
import { SubmitButton } from "./SubmitButton";
import { IconTrash } from "@/components/icons";

/**
 * Suppression en deux temps.
 *
 * Les suppressions étaient immédiates : un clic de travers effaçait
 * définitivement un projet, une expérience ou un diplôme. Ici le premier clic
 * demande confirmation, le second exécute. La confirmation retombe d'elle-même
 * au bout de 5 secondes.
 *
 * Deux temps inline plutôt qu'un `confirm()` natif : la boîte native peut être
 * bloquée par le navigateur et n'est pas annonçable correctement.
 */
function Submit({ label }: { label: string }) {
  return (
    <SubmitButton
      variant="danger"
      pendingLabel="Suppression…"
      icon={<IconTrash className="h-4 w-4" />}
      className="btn-sm"
    >
      {label}
    </SubmitButton>
  );
}

export function DeleteButton({
  action,
  id,
  itemLabel,
}: {
  action: (formData: FormData) => void | Promise<void>;
  id: string;
  /** Nom de l'élément, rappelé dans la demande de confirmation */
  itemLabel?: string;
}) {
  const [armed, setArmed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!armed) return;
    timer.current = setTimeout(() => setArmed(false), 5000);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [armed]);

  if (!armed) {
    return (
      <button
        type="button"
        onClick={() => setArmed(true)}
        className="rounded-lg border border-red-500/30 px-3 py-1.5 text-sm font-bold text-red-300 transition-colors hover:bg-red-500/10"
      >
        Supprimer
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2" role="group" aria-label="Confirmer la suppression">
      <span className="text-xs text-red-300" aria-live="polite">
        {itemLabel ? `Supprimer « ${itemLabel} » ?` : "Confirmer ?"}
      </span>
      <form action={action} className="contents">
        <input type="hidden" name="id" value={id} />
        <Submit label="Oui, supprimer" />
      </form>
      <button
        type="button"
        onClick={() => setArmed(false)}
        className="rounded-lg border border-white/10 px-3 py-1.5 text-sm font-bold text-ink-2 transition-colors hover:bg-white/5"
      >
        Annuler
      </button>
    </div>
  );
}
