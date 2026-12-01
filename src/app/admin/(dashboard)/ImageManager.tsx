"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { uploadToMedia } from "@/lib/supabase/browser";

const SUPA = process.env.NEXT_PUBLIC_SUPABASE_URL;
const toUrl = (path: string) =>
  path.startsWith("http") ? path : `${SUPA}/storage/v1/object/public/media/${path}`;

/**
 * Gestionnaire d'images réutilisable (projets, expériences...).
 * - Upload direct vers Supabase, aperçu immédiat, suppression.
 * - Stocke la liste des chemins dans un <input hidden name={name}> (un par ligne)
 *   pour que la Server Action les reçoive dans le FormData.
 */
export function ImageManager({
  name = "images",
  folder,
  initial = [],
}: {
  name?: string;
  folder: string;
  initial?: string[];
}) {
  const [images, setImages] = useState<string[]>(initial);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFiles(files: FileList) {
    setUploading(true);
    setError(null);
    try {
      for (const file of Array.from(files)) {
        const path = await uploadToMedia(file, folder);
        setImages((prev) => [...prev, path]);
      }
    } catch (e) {
      // Message inline plutôt qu'un alert() natif : celui-ci bloque la page,
      // peut être supprimé par le navigateur et n'est pas annoncé proprement.
      setError((e as Error).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const move = (i: number, dir: -1 | 1) => {
    setImages((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  return (
    <div className="space-y-3 rounded-2xl border border-white/10 bg-base/60/50 p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-wide text-ink-2">Images</p>
        <span className="text-[11px] text-ink-3">{images.length} image(s)</span>
      </div>
      <input type="hidden" name={name} value={images.join("\n")} />

      <div className="flex flex-wrap gap-3">
        {images.map((img, i) => (
          <div key={img + i} className="group relative h-28 w-36 overflow-hidden rounded-xl border border-white/10">
            <Image src={toUrl(img)} alt="" fill className="object-cover" />
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-base/60/80 px-1.5 py-1 opacity-0 transition-opacity group-hover:opacity-100">
              <button type="button" onClick={() => move(i, -1)} className="px-1 text-xs text-ink-2 hover:text-ink" title="Reculer">←</button>
              <button
                type="button"
                onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))}
                className="px-1 text-xs font-bold text-red-300 hover:text-red-200"
                title="Supprimer"
              >
                Supprimer
              </button>
              <button type="button" onClick={() => move(i, 1)} className="px-1 text-xs text-ink-2 hover:text-ink" title="Avancer">→</button>
            </div>
            {i === 0 && (
              <span className="absolute left-1 top-1 rounded-md bg-accent px-1.5 py-0.5 text-[10px] font-black text-[#06121f]">
                Couverture
              </span>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="flex h-28 w-36 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-white/20 text-sm font-bold text-ink-2 hover:border-accent/60 hover:text-accent disabled:opacity-50"
        >
          {uploading ? "Envoi..." : "+ Ajouter"}
          <span className="text-[10px] font-normal text-ink-3">plusieurs possibles</span>
        </button>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => e.target.files?.length && handleFiles(e.target.files)}
      />
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200"
        >
          Échec de l&apos;envoi : {error}
        </p>
      )}

      <p className="text-[11px] text-ink-3">
        La 1ʳᵉ image sert de couverture. Change l&apos;ordre avec ← →.
      </p>
    </div>
  );
}
