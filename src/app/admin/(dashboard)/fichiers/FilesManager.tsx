"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { uploadToMedia } from "@/lib/supabase/browser";
import type { Assets } from "@/content/types";
import { setAssetUrl } from "../../actions";
import { Card } from "../ui";
import { IconCheck, IconDocument } from "@/components/icons";

type Feedback = { kind: "ok" | "error"; text: string };
type Busy = "cv" | "cvEn" | "photo" | null;

const fileInput =
  "text-sm text-ink-2 file:mr-3 file:rounded-lg file:border-0 file:bg-accent file:px-4 file:py-2 file:font-bold file:text-[#06121f] hover:file:bg-accent-hi disabled:opacity-50";

/** « 2026-10-14 » → « 14 octobre 2026 » */
function formatDate(iso: string): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(`${iso}T12:00:00`)
  );
}

export function FilesManager({ assets }: { assets: Assets }) {
  const router = useRouter();
  const [busy, setBusy] = useState<Busy>(null);
  const [msg, setMsg] = useState<Feedback | null>(null);

  async function upload(kind: Exclude<Busy, null>, file: File) {
    setBusy(kind);
    setMsg(null);
    try {
      let path: string;
      if (kind === "photo") {
        const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
        path = await uploadToMedia(file, "", `profile.${ext}`);
      } else {
        path = await uploadToMedia(file, "cv", kind === "cv" ? "cv/cv.pdf" : "cv/cv-en.pdf");
      }
      await setAssetUrl(kind, path);
      const done = { cv: "CV français mis à jour.", cvEn: "CV anglais mis à jour.", photo: "Photo mise à jour." };
      setMsg({ kind: "ok", text: done[kind] });
      router.refresh();
    } catch (e) {
      setMsg({ kind: "error", text: (e as Error).message });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-8">
      {msg && (
        <p
          role={msg.kind === "error" ? "alert" : "status"}
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-sm font-bold ${
            msg.kind === "error"
              ? "border-red-500/40 bg-red-500/10 text-red-200"
              : "border-accent/40 bg-accent/10 text-accent-hi"
          }`}
        >
          {msg.kind === "ok" && <IconCheck className="h-4 w-4 shrink-0" />}
          {msg.kind === "error" ? `Échec : ${msg.text}` : msg.text}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <CvSlot
          title="CV en français (PDF)"
          url={assets.cvUrl}
          updated={assets.cvUpdated}
          busy={busy === "cv"}
          disabled={busy !== null}
          onFile={(f) => upload("cv", f)}
        />
        <CvSlot
          title="CV en anglais (PDF)"
          url={assets.cvEnUrl}
          updated={assets.cvEnUpdated}
          busy={busy === "cvEn"}
          disabled={busy !== null}
          onFile={(f) => upload("cvEn", f)}
          empty="Aucun CV anglais : le bouton « Download (EN) » propose le CV français en attendant."
        />
      </div>

      {/* PHOTO */}
      <Card className="space-y-4">
        <h2 className="font-black text-ink">Photo de profil</h2>
        <div className="relative h-40 w-40 overflow-hidden rounded-2xl border border-white/10">
          <Image src={assets.photoUrl} alt="Photo actuelle" fill className="object-cover" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="file"
            accept="image/*"
            disabled={busy !== null}
            className={fileInput}
            onChange={(e) => e.target.files?.[0] && upload("photo", e.target.files[0])}
          />
          {busy === "photo" && <span className="text-sm font-bold text-accent">Envoi en cours…</span>}
        </div>
      </Card>
    </div>
  );
}

function CvSlot({
  title,
  url,
  updated,
  busy,
  disabled,
  onFile,
  empty,
}: {
  title: string;
  url: string;
  updated: string;
  busy: boolean;
  disabled: boolean;
  onFile: (f: File) => void;
  empty?: string;
}) {
  return (
    <Card className="space-y-4">
      <h2 className="font-black text-ink">{title}</h2>
      {url ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm font-bold text-accent hover:text-accent-hi"
          >
            <IconDocument className="h-4 w-4" />
            Voir le CV actuel
          </a>
          {updated && <span className="text-xs text-ink-3">Mis à jour le {formatDate(updated)}</span>}
        </div>
      ) : (
        <p className="text-sm text-ink-3">{empty}</p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="file"
          accept="application/pdf"
          disabled={disabled}
          className={fileInput}
          onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
        />
        {busy && <span className="text-sm font-bold text-accent">Envoi en cours…</span>}
      </div>
    </Card>
  );
}
