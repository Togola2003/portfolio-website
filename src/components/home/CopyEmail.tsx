"use client";

import { useState } from "react";
import { IconCheck, IconCopy } from "@/components/icons";

/** Durée d'affichage de la confirmation (ms) */
const CONFIRM_MS = 2200;

/**
 * Adresse e-mail en grand, avec un bouton de copie et sa confirmation.
 * Si le presse-papiers est refusé, l'adresse reste sélectionnable à la main.
 */
export function CopyEmail({ email, copy }: { email: string; copy: { copy: string; copied: string; failed: string } }) {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("error");
    }
    window.setTimeout(() => setState("idle"), CONFIRM_MS);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <a
        href={`mailto:${email}`}
        className="break-all text-[clamp(1.375rem,1rem+1.6vw,2.25rem)] font-semibold tracking-[-0.02em] text-fg underline decoration-signal/40 decoration-1 underline-offset-[6px] transition-colors hover:text-signal-hi hover:decoration-signal"
      >
        {email}
      </a>
      <button
        type="button"
        onClick={onCopy}
        className={`inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors ${
          state === "copied" ? "border-live/50 text-live" : "border-white/15 text-fg-2 hover:border-signal/60 hover:text-fg"
        }`}
      >
        {state === "copied" ? <IconCheck className="h-4 w-4" /> : <IconCopy className="h-4 w-4" />}
        <span aria-live="polite">{state === "copied" ? copy.copied : state === "error" ? copy.failed : copy.copy}</span>
      </button>
    </div>
  );
}
