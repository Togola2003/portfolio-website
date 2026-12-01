"use client";

import { useEffect, useRef } from "react";
import { BAND, NARROW, WIDE, type Board } from "./boards";
import styles from "./circuit.module.css";

/**
 * Fond de circuit imprimé : bus de pistes parallèles routées à 45°, puces,
 * composants et vias. Les pistes se tracent une fois, quand la zone entre à
 * l'écran, puis le fond reste immobile : le décor ne doit pas détourner
 * l'attention du contenu. Mouvement réduit : circuit visible d'emblée.
 */
function Layer({ board, className }: { board: Board; className: string }) {
  return (
    <svg viewBox={board.viewBox} preserveAspectRatio="xMidYMin slice" className={className} aria-hidden="true">
      <g className={styles.traces}>
        {board.traces.map((d, i) => (
          <path key={i} d={d} pathLength={1} className={styles.trace} style={{ animationDelay: `${(i % 12) * 60}ms` }} />
        ))}
      </g>

      {board.chips.map((c) => (
        <g key={c.label.text} className={styles.chip}>
          <path d={c.pins} className={styles.pins} />
          <rect x={c.body.x} y={c.body.y} width={c.body.size} height={c.body.size} rx={4} />
          <circle cx={c.dot[0]} cy={c.dot[1]} r={2.2} className={styles.led} />
          <text x={c.label.x} y={c.label.y} textAnchor="middle" className={styles.label}>
            {c.label.text}
          </text>
        </g>
      ))}

      <g className={styles.parts}>
        {board.parts.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>

      <g className={styles.vias}>
        {board.vias.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={3.5} />
        ))}
      </g>

    </svg>
  );
}

/**
 * `hero` : grande carte autour du texte et de la photo (et sa version mobile).
 * `band` : bande basse, pistes dans les marges seulement (pas de version mobile).
 */
export function CircuitField({ variant = "hero" }: { variant?: "hero" | "band" }) {
  const ref = useRef<HTMLDivElement>(null);

  // Tracé à la première apparition, une seule fois
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.dataset.drawn = "true";
      io.disconnect();
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={styles.field}
      data-drawn="false"
    >
      <Layer board={variant === "band" ? BAND : WIDE} className={`${styles.layer} hidden md:block`} />
      {variant === "hero" && <Layer board={NARROW} className={`${styles.layerNarrow} md:hidden`} />}
    </div>
  );
}
