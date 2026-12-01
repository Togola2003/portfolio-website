"use client";

import { useEffect, useRef } from "react";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";

/**
 * Vidéo en boucle, muette, à la place du visuel principal.
 *
 * Rien n'est téléchargé tant qu'elle n'approche pas de l'écran
 * (`preload="none"`) ; elle se met en pause dès qu'elle en sort. En
 * mouvement réduit, elle ne démarre pas seule : l'image d'attente reste
 * affichée et les commandes permettent de la lancer.
 */
export function LoopVideo({ src, poster, label }: { src: string; poster?: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotionSafe();

  useEffect(() => {
    const video = ref.current;
    if (!video || reduced) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void video.play().catch(() => {});
        else video.pause();
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(video);
    return () => io.disconnect();
  }, [reduced]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      controls={reduced}
      aria-label={label}
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}
