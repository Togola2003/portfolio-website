"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import type { Lang, NewsContent } from "@/content/types";
import { IconMegaphone } from "@/components/icons";
import styles from "./dock.module.css";

// Le panneau (et framer-motion) n'est téléchargé qu'au premier clic
const loadPanel = () => import("@/components/NewsPanel").then((m) => m.NewsPanel);
const NewsPanel = dynamic(loadPanel, { ssr: false });

/**
 * Bulle « Actualités », posée au-dessus de « Ma présentation ». Elle
 * n'apparaît que si l'actualité est activée dans l'admin (Textes du site).
 */
export function NewsBubble({ news, lang }: { news: NewsContent; lang: Lang }) {
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const label = news.title ? `${news.label} · ${news.title}` : news.label;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setUsed(true);
          setOpen(true);
        }}
        onPointerEnter={loadPanel}
        onFocus={loadPanel}
        className={`${styles.bubble} ${styles.late}`}
        aria-haspopup="dialog"
        aria-label={label}
      >
        <span className={styles.thumb}>
          <span className={styles.icon}>
            <IconMegaphone className="h-5 w-5" />
          </span>
        </span>
        <span className={styles.text} aria-hidden="true">
          <span className={styles.title}>{news.label}</span>
          {news.title && <span className={`${styles.meta} ${styles.metaClip}`}>{news.title}</span>}
        </span>
      </button>
      {used && <NewsPanel open={open} onClose={close} news={news} lang={lang} />}
    </>
  );
}
