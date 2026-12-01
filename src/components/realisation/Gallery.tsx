"use client";

import { useCallback, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useIsClient } from "@/lib/useIsClient";
import { useModal } from "@/lib/useModal";
import { FocusGuard } from "@/components/FocusGuard";
import { LockCorners } from "@/components/ui";
import { IconChevronLeft, IconChevronRight, IconClose } from "@/components/icons";

export interface GalleryCopy {
  open: string;
  close: string;
  previous: string;
  next: string;
  figure: string;
}

/** Distance minimale d'un glissement de doigt pour changer d'image (px) */
const SWIPE = 50;

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Planche d'images : une grande figure, puis des vignettes, chacune
 * numérotée comme sur un plan. Un clic ouvre la visionneuse plein écran :
 * flèches du clavier, glissement du doigt, Échap pour fermer.
 *
 * `offset` : numéro de la première figure (le visuel principal est la 01).
 */
export function Gallery({
  images,
  title,
  copy,
  offset = 2,
}: {
  images: string[];
  title: string;
  copy: GalleryCopy;
  offset?: number;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const close = useCallback(() => setIndex(null), []);
  if (images.length === 0) return null;

  return (
    <>
      <ul className="grid auto-rows-[minmax(0,1fr)] grid-cols-2 gap-3 md:grid-cols-4">
        {images.map((src, i) => (
          <li key={src} className={i === 0 ? "col-span-2 row-span-2" : ""}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              data-cursor="view"
              aria-label={`${copy.open} · ${copy.figure} ${pad(i + offset)}`}
              className="group relative block aspect-[4/3] h-full w-full overflow-hidden rounded-xl border border-white/10 bg-night-deep outline-none focus-visible:border-signal"
            >
              <Image
                src={src}
                alt=""
                fill
                sizes={i === 0 ? "(max-width: 768px) 100vw, 560px" : "(max-width: 768px) 50vw, 280px"}
                className="object-cover transition-transform duration-500 ease-precise group-hover:scale-[1.04]"
              />
              <LockCorners />
              <span className="absolute bottom-2 left-2 rounded bg-night-deep/85 px-1.5 py-0.5 font-mono text-[10px] tracking-[0.12em] text-fg-2 backdrop-blur">
                {copy.figure} {pad(i + offset)}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Viewer images={images} index={index} setIndex={setIndex} onClose={close} title={title} copy={copy} offset={offset} />
    </>
  );
}

function Viewer(props: {
  images: string[];
  index: number | null;
  setIndex: (i: number) => void;
  onClose: () => void;
  title: string;
  copy: GalleryCopy;
  offset: number;
}) {
  const mounted = useIsClient();
  if (!mounted || props.index === null) return null;
  return createPortal(<Panel {...props} index={props.index} />, document.body);
}

function Panel({
  images,
  index,
  setIndex,
  onClose,
  title,
  copy,
  offset,
}: {
  images: string[];
  index: number;
  setIndex: (i: number) => void;
  onClose: () => void;
  title: string;
  copy: GalleryCopy;
  offset: number;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);
  useModal(true, onClose, closeRef);

  const go = (dir: 1 | -1) => setIndex((index + dir + images.length) % images.length);

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} · ${copy.figure} ${pad(index + offset)}`}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > SWIPE) go(dx < 0 ? 1 : -1);
      }}
      className="fixed inset-0 z-[220] flex flex-col bg-night-deep/96 backdrop-blur-xl"
    >
      <FocusGuard container={panelRef} sendTo="last" />
      <div className="flex h-16 shrink-0 items-center justify-between gap-4 px-4">
        <p className="truncate font-mono text-label uppercase text-fg-2">
          <span className="text-signal">
            {copy.figure} {pad(index + offset)}
          </span>{" "}
          / {pad(images.length + offset - 1)} · {title}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-fg hover:border-signal/60"
        >
          <IconClose className="h-5 w-5" />
          <span className="sr-only">{copy.close}</span>
        </button>
      </div>

      <div className="relative min-h-0 flex-1 px-4 pb-6 sm:px-20">
        <Image key={images[index]} src={images[index]} alt="" fill sizes="100vw" className="object-contain p-2" />
      </div>

      {images.length > 1 && (
        <div className="flex shrink-0 items-center justify-center gap-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => go(-1)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-fg hover:border-signal/60"
          >
            <IconChevronLeft className="h-5 w-5" />
            <span className="sr-only">{copy.previous}</span>
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-fg hover:border-signal/60"
          >
            <IconChevronRight className="h-5 w-5" />
            <span className="sr-only">{copy.next}</span>
          </button>
        </div>
      )}
      <FocusGuard container={panelRef} sendTo="first" />
    </div>
  );
}
