"use client";

import { useRef, useState } from "react";
import { uploadToMedia } from "@/lib/supabase/browser";
import { IconCheck, IconSpinner, IconTrash, IconUpload } from "@/components/icons";

const SUPA = process.env.NEXT_PUBLIC_SUPABASE_URL;
const toUrl = (path: string) => `${SUPA}/storage/v1/object/public/media/${path}`;

/**
 * Champ d'envoi d'un fichier unique (vidéo, image ou sous-titres).
 *
 * Le fichier part directement du navigateur vers Supabase ; le chemin obtenu
 * est placé dans un champ caché, que l'action serveur reçoit à l'enregistrement.
 * `onBusyChange` permet au formulaire de bloquer « Enregistrer » tant qu'un
 * envoi est en cours.
 */
export function MediaField({
  name,
  label,
  hint,
  accept,
  folder,
  kind,
  initial,
  maxMb = 10,
  warnMb,
  onBusyChange,
}: {
  name: string;
  label: string;
  hint?: string;
  accept: string;
  folder: "video" | "news" | "projects" | "experiences";
  kind: "video" | "image" | "text";
  initial: string;
  maxMb?: number;
  /** Au-delà de ce poids, un avertissement s'affiche (le fichier est accepté) */
  warnMb?: number;
  onBusyChange?: (busy: boolean) => void;
}) {
  const [path, setPath] = useState(initial);
  const [warning, setWarning] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handle(file: File) {
    setBusy(true);
    onBusyChange?.(true);
    setError(null);
    setWarning(
      warnMb && file.size > warnMb * 1024 * 1024
        ? `Fichier lourd (${(file.size / 1024 / 1024).toFixed(1)} Mo) : visez moins de ${warnMb} Mo pour un chargement rapide sur téléphone.`
        : null
    );
    try {
      setPath(await uploadToMedia(file, folder, undefined, maxMb * 1024 * 1024));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      onBusyChange?.(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const fileName = path.split("/").pop()?.replace(/^\d+-/, "");

  return (
    <div className="space-y-2.5">
      <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-3">{label}</p>
      <input type="hidden" name={name} value={path} />

      {path && kind === "video" && (
        <video
          src={toUrl(path)}
          controls
          preload="metadata"
          className="max-h-56 w-full rounded-xl border border-white/10 bg-black"
        />
      )}
      {path && kind === "image" && (
        // Aperçu d'admin uniquement : pas besoin de l'optimiseur d'images
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={toUrl(path)}
          alt=""
          className="max-h-40 rounded-xl border border-white/10 object-cover"
        />
      )}
      {path && (
        <p className="flex items-center gap-2 text-sm text-ink-2">
          <IconCheck className="h-4 w-4 text-accent" />
          <a href={toUrl(path)} target="_blank" rel="noreferrer" className="truncate hover:text-accent">
            {fileName}
          </a>
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="btn btn-sm btn-ghost disabled:cursor-wait disabled:opacity-70"
        >
          {busy ? (
            <IconSpinner className="h-4 w-4 animate-spin" />
          ) : (
            <IconUpload className="h-4 w-4" />
          )}
          {busy ? "Envoi en cours…" : path ? "Remplacer" : "Choisir un fichier"}
        </button>
        {path && !busy && (
          <button
            type="button"
            onClick={() => setPath("")}
            className="btn btn-sm btn-ghost text-red-200"
          >
            <IconTrash className="h-4 w-4" />
            Retirer
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handle(e.target.files[0])}
      />

      {hint && <p className="text-xs text-ink-3">{hint}</p>}
      {warning && (
        <p role="status" className="rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
          {warning}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
          Échec de l&apos;envoi : {error}
        </p>
      )}
    </div>
  );
}
