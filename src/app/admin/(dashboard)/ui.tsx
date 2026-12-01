import type { ReactNode } from "react";
import { SubmitButton } from "./SubmitButton";

/**
 * Briques d'interface de l'administration.
 * Elles reprennent le design system du site public : mêmes tokens de couleur,
 * mêmes rayons, mêmes surfaces. L'admin n'est plus un thème à part.
 */

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`surface rounded-2xl p-6 ${className}`}>{children}</div>
  );
}

export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-xl font-black tracking-tight text-ink sm:text-2xl">
        {title}
      </h1>
      {subtitle && <p className="mt-1 text-sm text-ink-2">{subtitle}</p>}
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-white/10 bg-base/60 px-3.5 py-2.5 text-sm text-ink outline-none transition-colors duration-200 placeholder:text-ink-3 hover:border-white/20 focus:border-accent/60";

const labelCls =
  "text-[11px] font-bold uppercase tracking-[0.1em] text-ink-3";

export function Field({
  label,
  name,
  defaultValue = "",
  placeholder,
  required,
  type = "text",
}: {
  label: string;
  name: string;
  /** `null` : colonne vide en base, affichée comme un champ vide */
  defaultValue?: string | number | null;
  placeholder?: string;
  required?: boolean;
  type?: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className={labelCls}>{label}</span>
      <input
        type={type}
        name={name}
        defaultValue={defaultValue ?? ""}
        placeholder={placeholder}
        required={required}
        className={inputCls}
      />
    </label>
  );
}

export function TextArea({
  label,
  name,
  defaultValue = "",
  placeholder,
  rows = 4,
  hint,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  placeholder?: string;
  rows?: number;
  hint?: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className={labelCls}>{label}</span>
      {hint && (
        <span className="block text-[11px] font-normal normal-case text-ink-3">
          {hint}
        </span>
      )}
      <textarea
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        rows={rows}
        className={`${inputCls} resize-y leading-relaxed`}
      />
    </label>
  );
}

/**
 * Bouton d'enregistrement.
 * Délègue à `SubmitButton`, qui gère l'état d'envoi : indicateur qui tourne,
 * libellé modifié et bouton désactivé le temps de la requête.
 */
export function SaveButton({ children }: { children?: ReactNode }) {
  return <SubmitButton>{children}</SubmitButton>;
}
