"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";
import type { ConveyorItem } from "./types";
import styles from "./scene.module.css";

export interface ConveyorLabels {
  eyebrow: string;
  title: string;
  prev: string;
  next: string;
  region: string;
  open: string;
}

interface Props {
  items: ConveyorItem[];
  labels: ConveyorLabels;
  /** Force le mode « mouvement réduit » (prototype) */
  forceReduced?: boolean;
}

/** Distance (px) au-delà de laquelle un appui devient un glissement */
const DRAG_THRESHOLD = 6;
/** Durée de l'agrandissement avant la navigation (ms) */
const EXPAND_MS = 560;
/** Rayon des rouleaux, pour une rotation cohérente avec le défilement */
const ROLLER_R = 7;
/** Délai au bout duquel le convoyeur apparaît s'il est déjà à l'écran (ms) */
const REVEAL_FALLBACK_MS = 2200;

const pad = (n: number) => String(n).padStart(2, "0");

/** Pas entre deux cartes : largeur d'une carte + espacement (gap-5) */
function stepOf(track: HTMLElement): number {
  const first = track.querySelector<HTMLElement>("li");
  return first ? first.offsetWidth + 20 : 300;
}

/**
 * Le convoyeur : les réalisations défilent comme des pièces sur un tapis.
 *
 * Défilement natif (doigt, pavé tactile, molette horizontale), glissement à
 * la souris, flèches du clavier et boutons précédent / suivant. Le tapis fait
 * partie du contenu défilant ; seuls les rouleaux tournent, en fonction de la
 * position.
 */
export function Conveyor({ items, labels, forceReduced = false }: Props) {
  const router = useRouter();
  const reduced = useReducedMotionSafe() || forceReduced;
  const [revealed, setRevealed] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, moved: false, x: 0, left: 0 });
  const [index, setIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [expanded, setExpanded] = useState<ConveyorItem | null>(null);

  // Le convoyeur apparaît au premier défilement. Sur un très grand écran où
  // il est déjà visible, il apparaît seul après un court délai.
  useEffect(() => {
    if (revealed) return;
    const reveal = () => setRevealed(true);
    // Page rechargée en cours de lecture : déjà révélé
    if (window.scrollY > 4) {
      const raf = requestAnimationFrame(reveal);
      return () => cancelAnimationFrame(raf);
    }
    window.addEventListener("scroll", reveal, { passive: true, once: true });
    let timer = 0;
    const io = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (entry.isIntersecting) timer = window.setTimeout(reveal, REVEAL_FALLBACK_MS);
    });
    if (wrapRef.current) io.observe(wrapRef.current);
    return () => {
      window.removeEventListener("scroll", reveal);
      window.clearTimeout(timer);
      io.disconnect();
    };
  }, [revealed]);

  // Position et rotation des rouleaux, au rythme du défilement
  useEffect(() => {
    const track = trackRef.current;
    const wrap = wrapRef.current;
    if (!track || !wrap) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        setIndex(Math.min(items.length - 1, Math.round(track.scrollLeft / stepOf(track))));
        wrap.style.setProperty("--roll", `${(track.scrollLeft / ROLLER_R) * (180 / Math.PI)}deg`);
      });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [items.length]);

  const scrollByCard = (dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: dir * stepOf(track), behavior: reduced ? "auto" : "smooth" });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      scrollByCard(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      scrollByCard(-1);
    }
  };

  // Glissement à la souris (le doigt et le pavé tactile défilent nativement)
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !trackRef.current) return;
    drag.current = { active: true, moved: false, x: e.clientX, left: trackRef.current.scrollLeft };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const track = trackRef.current;
    if (!d.active || !track) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > DRAG_THRESHOLD) {
      d.moved = true;
      setDragging(true);
      track.setPointerCapture(e.pointerId);
    }
    if (d.moved) track.scrollLeft = d.left - dx;
  };
  const endDrag = () => {
    const d = drag.current;
    const track = trackRef.current;
    d.active = false;
    if (!d.moved || !track) return;
    setDragging(false);
    // Le tapis se recale sur la carte la plus proche
    const step = stepOf(track);
    track.scrollTo({ left: Math.round(track.scrollLeft / step) * step, behavior: "smooth" });
    // Le clic qui suit immédiatement le relâchement est ignoré, pas les suivants
    window.setTimeout(() => {
      d.moved = false;
    }, 0);
  };

  const choose = (e: React.MouseEvent, item: ConveyorItem) => {
    // Nouvel onglet, clic du milieu, glissement : comportement natif
    if (drag.current.moved || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) {
      if (drag.current.moved) e.preventDefault();
      return;
    }
    if (reduced) return;
    e.preventDefault();
    setExpanded(item);
    window.setTimeout(() => {
      router.push(item.href);
    }, EXPAND_MS);
  };

  // Retour arrière vers la page : l'état d'agrandissement ne doit pas rester
  useEffect(() => {
    const reset = () => setExpanded(null);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  if (reduced) {
    return (
      <div className={`${styles.conveyor} mx-auto max-w-6xl px-4`} data-reduced="true">
        <Header labels={labels} index={index} total={items.length} />
        <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.key}>
              <Card item={item} />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      className={styles.conveyor}
      data-revealed={revealed ? "true" : "false"}
      // Un utilisateur au clavier qui arrive ici voit le convoyeur sans faire défiler
      onFocus={() => setRevealed(true)}
    >
      <div className="mx-auto flex max-w-6xl items-end justify-between gap-4 px-4">
        <Header labels={labels} index={index} total={items.length} />
        <div className="hidden gap-2 sm:flex">
          <button type="button" onClick={() => scrollByCard(-1)} aria-label={labels.prev} className={arrowBtn}>
            <Chevron dir="left" />
          </button>
          <button type="button" onClick={() => scrollByCard(1)} aria-label={labels.next} className={arrowBtn}>
            <Chevron dir="right" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        role="region"
        aria-label={labels.region}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        data-dragging={dragging ? "true" : "false"}
        className={`${styles.track} mt-4 overflow-x-auto rounded-xl outline-offset-4`}
      >
        <ul className="relative flex w-max gap-5 px-[max(1rem,calc((100vw-72rem)/2+1rem))] pb-6 pt-2">
          {items.map((item, i) => (
            <li
              key={item.key}
              className={`${styles.card} w-[78vw] max-w-[300px] shrink-0 sm:w-[280px]`}
              style={{ "--delay": `${120 + i * 70}ms` } as React.CSSProperties}
            >
              <Card item={item} onChoose={choose} />
            </li>
          ))}
          <span className={styles.belt} aria-hidden="true" />
        </ul>
      </div>

      {/* Rouleaux sous le tapis */}
      <svg className="mx-auto -mt-[7px] block h-4 w-full max-w-6xl px-4" aria-hidden="true" preserveAspectRatio="none">
        {Array.from({ length: 14 }, (_, i) => (
          <g key={i} className={styles.roller}>
            <circle cx={`${(i + 0.5) * (100 / 14)}%`} cy="8" r={ROLLER_R - 1} fill="#070f1c" stroke="rgba(34,211,238,0.35)" />
            {/* Rayon : c'est lui qui rend la rotation visible */}
            <line x1={`${(i + 0.5) * (100 / 14)}%`} x2={`${(i + 0.5) * (100 / 14)}%`} y1="3" y2="13" stroke="rgba(34,211,238,0.5)" />
          </g>
        ))}
      </svg>

      <AnimatePresence>
        {expanded && (
          <motion.div
            className="fixed inset-0 z-[300] flex items-end bg-[#070f1c]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              layoutId={`media-${expanded.key}`}
              className="absolute inset-0 overflow-hidden"
              transition={{ duration: EXPAND_MS / 1000, ease: [0.22, 1, 0.36, 1] }}
            >
              {expanded.image && (
                <Image src={expanded.image} alt="" fill sizes="100vw" className="object-cover opacity-50" />
              )}
            </motion.div>
            {/* Dégradé opaque sous le texte : il reste lisible quelle que soit l'image */}
            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#070f1c] via-[#070f1c]/85 to-transparent" aria-hidden="true" />
            <div className="relative px-6 pb-12 sm:px-12">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#22d3ee]">{expanded.kind}</p>
              <p className="mt-2 max-w-3xl text-3xl font-semibold text-[#f5f7fa] sm:text-5xl">{expanded.title}</p>
              <p className="sr-only" role="status">{labels.open}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const arrowBtn =
  "flex h-11 w-11 items-center justify-center rounded-full border border-white/12 text-[#f5f7fa] transition-colors hover:border-[#22d3ee]/60 hover:text-[#22d3ee] active:scale-95";

function Header({ labels, index, total }: { labels: ConveyorLabels; index: number; total: number }) {
  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7189a3]">
        {labels.eyebrow} · <span className="tabular-nums text-[#22d3ee]">{pad(index + 1)}</span> / {pad(total)}
      </p>
      <h2 id="realisations" className="mt-2 text-2xl font-semibold tracking-tight text-[#f5f7fa] sm:text-3xl">
        {labels.title}
      </h2>
    </div>
  );
}

function Card({
  item,
  onChoose,
}: {
  item: ConveyorItem;
  onChoose?: (e: React.MouseEvent, item: ConveyorItem) => void;
}) {
  return (
    <Link
      href={item.href}
      onClick={(e) => onChoose?.(e, item)}
      data-cursor="view"
      draggable={false}
      className={`${styles.card} group relative block rounded-2xl border border-white/8 bg-[#0d2038]/70 p-2.5 outline-none transition-colors hover:border-[#22d3ee]/35 focus-visible:border-[#22d3ee]`}
    >
      <motion.div layoutId={`media-${item.key}`} className={`${styles.media} aspect-[4/3] rounded-xl bg-[#070f1c]`}>
        {item.image ? (
          <Image
            src={item.image}
            alt=""
            fill
            draggable={false}
            sizes="(max-width: 640px) 78vw, 280px"
            className="object-cover"
          />
        ) : null}
        <span className={styles.scan} aria-hidden="true" />
        <span aria-hidden="true">
          <span className={styles.corner} />
          <span className={styles.corner} />
          <span className={styles.corner} />
          <span className={styles.corner} />
        </span>
      </motion.div>
      {/* Contour tracé par la ligne cyan au survol */}
      <svg className={`${styles.outline} pointer-events-none absolute inset-0 h-full w-full overflow-visible`} aria-hidden="true">
        <rect
          pathLength={1}
          rx="16"
          fill="none"
          stroke="#22d3ee"
          strokeWidth="1.5"
          style={{ x: 0.75, y: 0.75, width: "calc(100% - 1.5px)", height: "calc(100% - 1.5px)" }}
        />
      </svg>
      <div className="px-1.5 pb-1.5 pt-3">
        <div className="flex items-center justify-between gap-3 font-mono text-[10.5px] uppercase tracking-[0.14em]">
          <span className="text-[#22d3ee]">{item.kind}</span>
          <span className="text-[#7189a3]">{item.period}</span>
        </div>
        <p className="mt-1.5 line-clamp-2 min-h-[2.6em] text-[15px] font-medium leading-snug text-[#f5f7fa]">
          {item.title}
        </p>
        {item.tags.length > 0 && (
          <p className="mt-2 truncate font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#9fb3c8]">
            {item.tags.join(" · ")}
          </p>
        )}
      </div>
    </Link>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d={dir === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
