"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useIsClient } from "@/lib/useIsClient";
import { createPortal } from "react-dom";
import { getImageProps } from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import type { Lang, VideoContent } from "@/content/types";
import { overlay } from "@/lib/motion";
import { useModal } from "@/lib/useModal";
import { IconClose, IconPlay } from "./icons";
import { FocusGuard } from "./FocusGuard";

const t = {
  fr: {
    close: "Fermer la vidéo",
    play: "Lire la vidéo",
    fallback: "Votre navigateur ne peut pas lire cette vidéo.",
    download: "Télécharger la vidéo",
  },
  en: {
    close: "Close video",
    play: "Play video",
    fallback: "Your browser cannot play this video.",
    download: "Download the video",
  },
};

/**
 * Contenu de la modale, monté uniquement pendant l'ouverture.
 *
 * Tant qu'il n'est pas monté, la balise <video> n'existe pas : aucun octet de
 * la vidéo n'est téléchargé avant le clic. Une fois monté, `preload="none"`
 * garantit que seul le poster est chargé jusqu'à ce que la lecture démarre.
 */
function VideoPanel({
  video,
  lang,
  onClose,
}: {
  video: VideoContent;
  lang: Lang;
  onClose: () => void;
}) {
  const tx = t[lang];
  const reduced = useReducedMotion();
  const ov = overlay(reduced);

  const panelRef = useRef<HTMLDivElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  // Mettre la vidéo en pause avant l'animation de sortie : sinon le son
  // continuerait pendant le fondu. Échap, la croix et le clic extérieur
  // passent tous par ici.
  const close = useCallback(() => {
    videoRef.current?.pause();
    onClose();
  }, [onClose]);

  useModal(true, close, playRef);

  // Pause garantie au démontage, quelle que soit la façon dont on ferme
  useEffect(() => {
    const el = videoRef.current;
    return () => el?.pause();
  }, []);

  // Poster passé par l'optimiseur d'images. `props.src` pointe vers la plus
  // grande variante (3840 px) : on prend la variante « 1x » du srcset, en
  // 1080 px, suffisante pour une fenêtre de 896 px au plus.
  const posterProps = video.poster
    ? getImageProps({ src: video.poster, alt: "", width: 1080, height: 608, quality: 75 }).props
    : null;
  const poster = posterProps
    ? (posterProps.srcSet?.split(", ")[0]?.split(" ")[0] ?? posterProps.src)
    : undefined;

  const play = () => {
    void videoRef.current?.play();
  };

  return (
    <motion.div
      initial={ov.backdrop.initial}
      animate={ov.backdrop.animate}
      exit={ov.backdrop.exit}
      transition={ov.backdrop.transition}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-base/92 backdrop-blur-xl sm:p-8"
      onClick={close}
    >
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={video.title}
        initial={ov.panel.initial}
        animate={ov.panel.animate}
        exit={ov.panel.exit}
        transition={ov.panel.transition}
        onClick={(e) => e.stopPropagation()}
        className="relative flex h-[100dvh] w-full items-center bg-black sm:h-auto sm:max-w-4xl sm:overflow-hidden sm:rounded-3xl sm:border sm:border-white/10 sm:shadow-e3"
      >
        <FocusGuard container={panelRef} sendTo="last" />
        {/* crossOrigin : indispensable pour charger les sous-titres hébergés
            sur Supabase, qui est un autre domaine que le site. */}
        <video
          ref={videoRef}
          controls
          playsInline
          preload="none"
          poster={poster}
          crossOrigin="anonymous"
          onPlay={() => {
            setStarted(true);
            // Le bouton de lecture disparaît : le focus passe au lecteur
            // pour que l'espace et les flèches restent utilisables.
            if (document.activeElement === playRef.current) videoRef.current?.focus();
          }}
          className="max-h-[100dvh] w-full bg-black object-contain sm:max-h-[80vh]"
        >
          <source src={video.src} type="video/mp4" />
          {video.track && (
            <track kind="subtitles" src={video.track} srcLang="fr" label="Français" default />
          )}
          <p className="p-6 text-ink">
            {tx.fallback}{" "}
            <a href={video.src} className="text-accent underline">
              {tx.download}
            </a>
          </p>
        </video>

        {/* Grand bouton de lecture, uniquement avant le premier démarrage */}
        {!started && (
          <button
            ref={playRef}
            type="button"
            onClick={play}
            aria-label={tx.play}
            className="absolute left-1/2 top-1/2 flex h-[72px] w-[72px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-accent text-[#06121f] shadow-[0_12px_40px_-12px_rgba(77,166,255,0.9)] transition-transform duration-200 hover:scale-105 active:scale-95"
          >
            <IconPlay className="ml-1 h-8 w-8" />
          </button>
        )}

        <button
          type="button"
          onClick={close}
          aria-label={tx.close}
          className="btn-icon absolute right-3 z-10 sm:right-4 sm:top-4"
          style={{ top: "max(0.75rem, env(safe-area-inset-top))" }}
        >
          <IconClose className="h-5 w-5" />
        </button>
        <FocusGuard container={panelRef} sendTo="first" />
      </motion.div>
    </motion.div>
  );
}

/**
 * Modale de la vidéo de présentation.
 *
 * Rendue dans <body> via un portail, pour échapper à tout ancêtre porteur
 * d'un `transform` (qui deviendrait le référentiel des éléments fixes).
 * Plein écran sur mobile, fenêtre centrée sur grand écran.
 */
export function VideoModal({
  open,
  onClose,
  video,
  lang,
}: {
  open: boolean;
  onClose: () => void;
  video: VideoContent;
  lang: Lang;
}) {
  const mounted = useIsClient();
  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && <VideoPanel key="video" video={video} lang={lang} onClose={onClose} />}
    </AnimatePresence>,
    document.body
  );
}
