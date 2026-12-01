import type { ReactNode } from "react";
import styles from "./ui.module.css";

/** Label technique en monospace, petites capitales espacées */
export function Eyebrow({
  children,
  index,
  tone = "muted",
  className = "",
}: {
  children: ReactNode;
  /** Numéro de section, ex. « 01 » */
  index?: string;
  tone?: "muted" | "signal";
  className?: string;
}) {
  return (
    <p className={`font-mono text-label uppercase ${tone === "signal" ? "text-signal" : "text-fg-2"} ${className}`}>
      {index && <span className="mr-2 text-signal">{index} /</span>}
      {children}
    </p>
  );
}

/** Étiquette compacte : type de réalisation, outil, domaine */
export function Chip({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "signal";
}) {
  const t =
    tone === "signal"
      ? "border-signal/35 bg-signal/10 text-signal"
      : "border-white/12 bg-white/[0.04] text-fg-2";
  return (
    <span className={`inline-flex h-7 items-center rounded-md border px-2.5 font-mono text-[11px] uppercase tracking-[0.1em] ${t}`}>
      {children}
    </span>
  );
}

/** Voyant vert qui pulse : réservé au statut « disponible » */
export function Led() {
  return <span className={styles.led} aria-hidden="true" />;
}

/**
 * Pastille de statut avec voyant vert qui pulse.
 * Le vert est réservé à ce seul usage dans tout le site.
 */
export function StatusPill({ label, text, className = "" }: { label: string; text?: string; className?: string }) {
  return (
    <p
      className={`inline-flex max-w-full items-center gap-3 rounded-full border border-live/35 bg-live/[0.08] py-2.5 pl-4 pr-5 text-sm ${className}`}
    >
      <Led />
      <span>
        <span className="font-semibold text-live">{label}</span>
        {text && <span className="text-fg-2"> · {text}</span>}
      </span>
    </p>
  );
}
