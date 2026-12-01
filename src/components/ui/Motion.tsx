"use client";

import type { CSSProperties, ReactNode } from "react";
import { useInView } from "@/lib/useInView";
import { STAGGER } from "@/design/motion";
import styles from "./ui.module.css";

/**
 * Apparition au défilement : montée de 24 px et fondu, une seule fois.
 * `index` décale l'apparition des éléments voisins de 60 ms chacun.
 *
 * À réserver au contenu situé sous la ligne de flottaison : le texte du
 * premier écran ne doit jamais attendre le JavaScript pour s'afficher.
 * `eager` affiche l'élément tout de suite, sans animation, quand il peut
 * se trouver dans le premier écran.
 */
export function Reveal({
  children,
  index = 0,
  className = "",
  as: Tag = "div",
  eager = false,
}: {
  children: ReactNode;
  index?: number;
  className?: string;
  as?: "div" | "li" | "section";
  eager?: boolean;
}) {
  const [ref, shown] = useInView<HTMLElement>();
  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={`${styles.reveal} ${className}`}
      data-shown={eager || shown ? "true" : "false"}
      style={{ "--reveal-delay": `${Math.round(index * STAGGER * 1000)}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}

/**
 * Titre de section : label technique, titre, et la ligne cyan qui se trace
 * dessous quand la section arrive à l'écran (signature 1).
 */
export function SectionHeading({
  eyebrow,
  index,
  title,
  id,
  children,
}: {
  eyebrow: string;
  index?: string;
  title: string;
  id?: string;
  /** Phrase d'introduction facultative */
  children?: ReactNode;
}) {
  const [ref, shown] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} data-shown={shown ? "true" : "false"}>
      <p className="font-mono text-label uppercase text-fg-2">
        {index && <span className="mr-2 text-signal">{index} /</span>}
        {eyebrow}
      </p>
      <h2 id={id} className="mt-3 text-title text-fg">
        {title}
      </h2>
      <span aria-hidden="true" className={`${styles.traceLine} mt-5 block h-px w-24 bg-signal`} />
      {children && <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-fg-2">{children}</p>}
    </div>
  );
}

/**
 * Visuel révélé par un balayage laser horizontal à son arrivée (signature 2).
 * Le conteneur fixe la forme : l'image passée en enfant le remplit.
 */
export function ScanFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  const [ref, shown] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} data-shown={shown ? "true" : "false"} className={`relative overflow-hidden ${className}`}>
      {children}
      <span className={styles.scan} aria-hidden="true" />
    </div>
  );
}
