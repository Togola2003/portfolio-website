"use client";

import { useState } from "react";
import { saveNews, saveVideo } from "../../actions";
import { Card, Field, TextArea } from "../ui";
import { SubmitButton } from "../SubmitButton";
import { MediaField } from "./MediaField";

type Localized = Record<string, string | boolean | undefined>;
export interface SingletonRow {
  fr: Localized;
  en: Localized;
}

const str = (v: unknown) => (typeof v === "string" ? v : "");

/**
 * Retour après enregistrement : succès ou erreur, annoncé aux lecteurs
 * d'écran sans voler le focus.
 */
function Feedback({ state }: { state: "idle" | "ok" | "error" }) {
  if (state === "idle") return null;
  return (
    <p
      role={state === "error" ? "alert" : "status"}
      className={`text-sm font-semibold ${state === "error" ? "text-red-300" : "text-accent"}`}
    >
      {state === "error" ? "L'enregistrement a échoué. Réessaie." : "Enregistré — visible sur le site."}
    </p>
  );
}

/** Interrupteur Visible / Masqué du bouton flottant */
function Toggle({ defaultChecked, label }: { defaultChecked: boolean; label: string }) {
  return (
    <label className="flex items-start gap-3 rounded-xl border border-accent/20 bg-accent/5 p-4">
      <input
        type="checkbox"
        name="enabled"
        defaultChecked={defaultChecked}
        className="mt-0.5 h-4 w-4 accent-[#4da6ff]"
      />
      <span className="space-y-1">
        <span className="block text-sm font-bold text-ink">{label}</span>
        <span className="block text-xs text-ink-3">
          Décoché, le bouton disparaît du site. Rien n&apos;est supprimé : il suffit de
          recocher pour le faire revenir.
        </span>
      </span>
    </label>
  );
}

export function PresentationForms({
  video,
  news,
}: {
  video: SingletonRow;
  news: SingletonRow;
}) {
  const [videoBusy, setVideoBusy] = useState(0);
  const [newsBusy, setNewsBusy] = useState(false);
  const [videoState, setVideoState] = useState<"idle" | "ok" | "error">("idle");
  const [newsState, setNewsState] = useState<"idle" | "ok" | "error">("idle");

  // Plusieurs fichiers peuvent monter en même temps (vidéo + couverture) :
  // on compte les envois actifs au lieu d'un simple booléen.
  const trackBusy = (busy: boolean) => setVideoBusy((n) => n + (busy ? 1 : -1));

  // Action côté navigateur qui appelle l'action serveur, pour pouvoir
  // afficher un retour après coup. `useFormStatus` continue de fonctionner.
  const submit =
    (save: (fd: FormData) => Promise<void>, setState: (s: "idle" | "ok" | "error") => void) =>
    async (fd: FormData) => {
      setState("idle");
      try {
        await save(fd);
        setState("ok");
      } catch {
        setState("error");
      }
    };

  return (
    <div className="space-y-8">
      {/* ══════════ VIDÉO ══════════ */}
      <Card>
        <form action={submit(saveVideo, setVideoState)} className="space-y-6">
          <div>
            <h2 className="text-lg font-black text-ink">Vidéo de présentation</h2>
            <p className="mt-1 text-sm text-ink-2">
              Affichée dans le bouton flottant « Ma présentation », en bas à droite de toutes
              les pages.
            </p>
          </div>

          <Toggle
            defaultChecked={video.fr.enabled === true}
            label="Afficher le bouton vidéo sur le site"
          />

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Texte du bouton (FR)" name="fr_label" defaultValue={str(video.fr.label)} placeholder="Ma présentation" />
            <Field label="Button text (EN)" name="en_label" defaultValue={str(video.en.label)} placeholder="My introduction" />
            <Field label="Titre de la vidéo (FR)" name="fr_title" defaultValue={str(video.fr.title)} placeholder="Présentation en 30 secondes" />
            <Field label="Video title (EN)" name="en_title" defaultValue={str(video.en.title)} placeholder="30-second introduction" />
            <Field label="Durée affichée sur la bulle" name="duration" defaultValue={str(video.fr.duration)} placeholder="33 s" />
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <MediaField
              name="src"
              label="Vidéo (MP4)"
              accept="video/mp4"
              folder="video"
              kind="video"
              initial={str(video.fr.src)}
              maxMb={50}
              hint="50 Mo maximum. Idéalement H.264 + AAC, optimisée pour le web."
              onBusyChange={trackBusy}
            />
            <MediaField
              name="poster"
              label="Image de couverture"
              accept="image/jpeg,image/png,image/webp,image/avif"
              folder="video"
              kind="image"
              initial={str(video.fr.poster)}
              hint="Affichée avant la lecture et en miniature dans le bouton."
              onBusyChange={trackBusy}
            />
            <MediaField
              name="track"
              label="Sous-titres (.vtt)"
              accept=".vtt,text/vtt"
              folder="video"
              kind="text"
              initial={str(video.fr.track)}
              hint="Format WebVTT, en français. Facultatif mais recommandé."
              onBusyChange={trackBusy}
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <SubmitButton disabled={videoBusy > 0}>
              {videoBusy > 0 ? "Envoi du fichier en cours…" : "Enregistrer la vidéo"}
            </SubmitButton>
            <Feedback state={videoState} />
          </div>
        </form>
      </Card>

      {/* ══════════ ACTUALITÉS ══════════ */}
      <Card>
        <form action={submit(saveNews, setNewsState)} className="space-y-6">
          <div>
            <h2 className="text-lg font-black text-ink">Actualités</h2>
            <p className="mt-1 text-sm text-ink-2">
              Une annonce courte : un projet qui démarre, un événement, une nouvelle en cours.
              Elle apparaît en bulle flottante au-dessus de « Ma présentation », à condition
              d&apos;avoir au moins un titre ou un texte.
            </p>
          </div>

          <Toggle
            defaultChecked={news.fr.enabled === true}
            label="Afficher le bouton Actualités sur le site"
          />

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Nom du bouton (FR)" name="fr_label" defaultValue={str(news.fr.label)} placeholder="Actualités" />
            <Field label="Button name (EN)" name="en_label" defaultValue={str(news.en.label)} placeholder="News" />
            <Field label="Titre (FR)" name="fr_title" defaultValue={str(news.fr.title)} />
            <Field label="Title (EN)" name="en_title" defaultValue={str(news.en.title)} />
            <TextArea label="Texte (FR)" name="fr_body" rows={5} defaultValue={str(news.fr.body)} hint="Les retours à la ligne sont conservés." />
            <TextArea label="Text (EN)" name="en_body" rows={5} defaultValue={str(news.en.body)} hint="Line breaks are kept." />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <MediaField
              name="image"
              label="Image (facultative)"
              accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
              folder="news"
              kind="image"
              initial={str(news.fr.image)}
              onBusyChange={setNewsBusy}
            />
            <Field label="Date de mise à jour" name="date" type="date" defaultValue={str(news.fr.date)} />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <SubmitButton disabled={newsBusy}>
              {newsBusy ? "Envoi du fichier en cours…" : "Enregistrer l'actualité"}
            </SubmitButton>
            <Feedback state={newsState} />
          </div>
        </form>
      </Card>
    </div>
  );
}
