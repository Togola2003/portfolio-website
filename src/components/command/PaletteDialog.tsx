"use client";

import { useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useModal } from "@/lib/useModal";
import { FocusGuard } from "@/components/FocusGuard";
import { IconArrowRight, IconCheck, IconSearch } from "@/components/icons";
import { search, type PaletteItem } from "./search";

export interface PaletteCopy {
  title: string;
  placeholder: string;
  empty: string;
  copied: string;
  copyFailed: string;
  hints: { move: string; open: string; close: string };
}

/** Délai avant fermeture après une copie, pour laisser lire la confirmation (ms) */
const AFTER_COPY_MS = 900;

/**
 * Fenêtre de la palette : un champ de recherche et une liste d'options, au
 * modèle ARIA « combobox » (le focus reste dans le champ, l'option active
 * est annoncée par `aria-activedescendant`).
 *
 * Clavier : ↑ ↓ pour se déplacer, Entrée pour ouvrir, Échap pour fermer.
 */
export function PaletteDialog({
  items,
  copy,
  onClose,
}: {
  items: PaletteItem[];
  copy: PaletteCopy;
  onClose: () => void;
}) {
  const router = useRouter();
  const uid = useId().replace(/:/g, "");
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [notice, setNotice] = useState("");
  useModal(true, onClose, inputRef);

  const results = useMemo(() => search(items, query), [items, query]);
  const current = Math.min(active, Math.max(0, results.length - 1));
  const optionId = (i: number) => `${uid}-opt-${i}`;

  const move = (to: number) => {
    if (results.length === 0) return;
    const next = (to + results.length) % results.length;
    setActive(next);
    document.getElementById(optionId(next))?.scrollIntoView({ block: "nearest" });
  };

  const run = async (item: PaletteItem | undefined) => {
    if (!item) return;
    if (item.action === "copy-email" && item.value) {
      try {
        await navigator.clipboard.writeText(item.value);
        setNotice(copy.copied);
      } catch {
        setNotice(`${copy.copyFailed} ${item.value}`);
      }
      window.setTimeout(onClose, AFTER_COPY_MS);
      return;
    }
    if (!item.href) return;
    onClose();
    if (item.action === "external") window.open(item.href, "_blank", "noopener,noreferrer");
    else router.push(item.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      move(current + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      move(current - 1);
    } else if (e.key === "Home" && e.ctrlKey) {
      move(0);
    } else if (e.key === "End" && e.ctrlKey) {
      move(results.length - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      void run(results[current]);
    }
  };


  return createPortal(
    <div className="fixed inset-0 z-[210] flex items-start justify-center bg-night-deep/70 backdrop-blur-sm sm:pt-[12vh]" onClick={onClose}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={copy.title}
        onClick={(e) => e.stopPropagation()}
        className="flex h-[100dvh] w-full flex-col overflow-hidden border-white/12 bg-panel shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] sm:h-auto sm:max-h-[72vh] sm:max-w-xl sm:rounded-2xl sm:border"
      >
        <FocusGuard container={panelRef} sendTo="last" />
        <div className="flex items-center gap-3 border-b border-white/10 px-4">
          <IconSearch className="h-5 w-5 shrink-0 text-signal" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={copy.placeholder}
            role="combobox"
            aria-expanded="true"
            aria-controls={`${uid}-list`}
            aria-activedescendant={results.length ? optionId(current) : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
            className="h-14 w-full bg-transparent text-[16px] text-fg outline-none placeholder:text-fg-3 focus-visible:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-md border border-white/12 px-2 py-1 font-mono text-[11px] text-fg-3 hover:text-fg"
          >
            Esc
          </button>
        </div>

        <ul ref={listRef} id={`${uid}-list`} role="listbox" aria-label={copy.title} className="flex-1 overflow-y-auto p-2 sm:max-h-[56vh]">
          {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-fg-3">{copy.empty}</li>}
          {results.map((item, i) => {
            // Titre de groupe au premier élément de chaque groupe
            const header = i === 0 || results[i - 1].group !== item.group ? item.group : null;
            const selected = i === current;
            return (
              <li key={item.id} role="presentation">
                {header && (
                  <p role="presentation" className="px-3 pb-1.5 pt-3 font-mono text-[10.5px] uppercase tracking-[0.16em] text-fg-3">
                    {header}
                  </p>
                )}
                <div
                  id={optionId(i)}
                  role="option"
                  aria-selected={selected}
                  onMouseMove={() => setActive(i)}
                  onClick={() => void run(item)}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] ${
                    selected ? "bg-signal/12 text-fg" : "text-fg-2"
                  }`}
                >
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {item.hint && <span className="hidden shrink-0 font-mono text-[11px] text-fg-3 sm:inline">{item.hint}</span>}
                  <IconArrowRight className={`h-4 w-4 shrink-0 ${selected ? "text-signal" : "text-transparent"}`} />
                </div>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-4 border-t border-white/10 px-4 py-2.5 font-mono text-[11px] text-fg-3">
          <p role="status" aria-live="polite" className="flex items-center gap-1.5 text-live">
            {notice && <IconCheck className="h-3.5 w-3.5" />}
            {notice}
          </p>
          {!notice && (
            <p className="hidden gap-4 sm:flex">
              <span>↑↓ {copy.hints.move}</span>
              <span>↵ {copy.hints.open}</span>
              <span>Esc {copy.hints.close}</span>
            </p>
          )}
        </div>
        <FocusGuard container={panelRef} sendTo="first" />
      </div>
    </div>,
    document.body
  );
}
