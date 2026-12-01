"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import type { Lang, VideoContent } from "@/content/types";
import { IconPlay } from "@/components/icons";
import styles from "./dock.module.css";

// Le lecteur (et framer-motion) n'est téléchargé qu'au premier clic
const loadModal = () => import("@/components/VideoModal").then((m) => m.VideoModal);
const VideoModal = dynamic(loadModal, { ssr: false });

/**
 * Bulle « Ma présentation ».
 *
 * Elle flotte doucement de haut en bas pour attirer l'œil, s'immobilise au
 * survol ou au focus, et ne bouge pas du tout en mouvement réduit. La vidéo
 * n'est téléchargée qu'au clic (voir VideoModal).
 */
export function VideoBubble({ video, lang }: { video: VideoContent; lang: Lang }) {
  // Durée saisie dans l'admin (« 33 s ») ; rien n'est affiché si le champ est vide
  const duration = video.duration;
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setUsed(true);
          setOpen(true);
        }}
        onPointerEnter={loadModal}
        onFocus={loadModal}
        className={styles.bubble}
        aria-haspopup="dialog"
        aria-label={duration ? `${video.label} · ${duration}` : video.label}
      >
        <span className={styles.thumb}>
          <span className={styles.photo}>
            {video.poster && <Image src={video.poster} alt="" fill sizes="56px" className="object-cover" />}
            <span className={styles.play}>
              <IconPlay className="ml-0.5 h-4 w-4" />
            </span>
          </span>
        </span>
        <span className={styles.text} aria-hidden="true">
          <span className={styles.title}>{video.label}</span>
          {duration && <span className={styles.meta}>{duration}</span>}
        </span>
      </button>
      {used && <VideoModal open={open} onClose={close} video={video} lang={lang} />}
    </>
  );
}
