"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import styles from "./cursor.module.css";

/**
 * Curseur réticule du site, sur ordinateur uniquement.
 *
 * Un point suit exactement la souris (la précision du pointage ne change
 * pas) ; un anneau de visée le rejoint avec un léger retard. L'anneau
 * change selon ce qu'il survole :
 *  - lien ou bouton         → il s'élargit ;
 *  - `data-cursor="view"`   → il entoure la carte et affiche « VOIR » ;
 *  - `data-cursor="target"` → zone du bras : il se verrouille en cible ;
 *  - champ de saisie        → il s'efface et le curseur texte natif revient.
 *
 * Désactivé sur écran tactile et en mouvement réduit : le curseur du
 * système reste alors en place.
 */
const QUERY = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/** Fraction du chemin parcourue par l'anneau à chaque image */
const FOLLOW = 0.2;

type CursorState = "default" | "link" | "view" | "target" | "text";

const INTERACTIVE = "a, button, summary, label, select, [role='button']";
const TEXT_FIELDS = "input, textarea, [contenteditable='true']";

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function stateOf(target: EventTarget | null): CursorState {
  if (!(target instanceof Element)) return "default";
  if (target.closest(TEXT_FIELDS)) return "text";
  const tagged = target.closest<HTMLElement>("[data-cursor]");
  if (tagged?.dataset.cursor === "view") return "view";
  if (target.closest(INTERACTIVE)) return "link";
  if (tagged?.dataset.cursor === "target") return "target";
  return "default";
}

export function ReticleCursor({ viewLabel }: { viewLabel: string }) {
  const enabled = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!enabled || !root || !dot || !ring) return;

    document.documentElement.classList.add("has-reticle");

    const mouse = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let raf = 0;
    let state: CursorState = "default";

    // L'anneau rattrape la souris, puis la boucle s'arrête d'elle-même
    const frame = () => {
      pos.x += (mouse.x - pos.x) * FOLLOW;
      pos.y += (mouse.y - pos.y) * FOLLOW;
      ring.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      raf = Math.abs(mouse.x - pos.x) + Math.abs(mouse.y - pos.y) > 0.3 ? requestAnimationFrame(frame) : 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      dot.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0)`;
      root.dataset.visible = "true";
      const next = stateOf(e.target);
      if (next !== state) {
        state = next;
        root.dataset.state = next;
      }
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onLeave = () => {
      root.dataset.visible = "false";
    };
    const onDown = () => root.setAttribute("data-pressed", "true");
    const onUp = () => root.removeAttribute("data-pressed");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-reticle");
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={rootRef} className={styles.root} data-state="default" data-visible="false" aria-hidden="true">
      <span ref={ringRef} className={styles.ringAnchor}>
        <span className={styles.ring}>
          <svg viewBox="-20 -20 40 40" className={styles.reticle}>
            <circle r="9" fill="none" strokeDasharray="3 3" />
            <path d="M-17,0 H-11 M11,0 H17 M0,-17 V-11 M0,11 V17" />
          </svg>
        </span>
        <span className={styles.label}>{viewLabel}</span>
      </span>
      <span ref={dotRef} className={styles.dot} />
    </div>
  );
}
