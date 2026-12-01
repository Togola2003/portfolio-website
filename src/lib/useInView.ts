"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Vrai dès que l'élément entre à l'écran, puis le reste (déclenchement unique).
 *
 * @param margin marge de l'observateur, ex. "0px 0px -10% 0px" pour attendre
 *               que l'élément soit un peu remonté avant de le révéler
 */
export function useInView<T extends Element>(margin = "0px 0px -10% 0px") {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: margin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [margin, inView]);

  return [ref, inView] as const;
}
