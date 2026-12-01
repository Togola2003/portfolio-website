import type { ReactNode } from "react";

/**
 * Ligne de liste de l'administration.
 *
 * Un élément masqué est visuellement dégradé — opacité réduite, bordure
 * chaude, mention explicite — pour qu'on repère d'un coup d'œil ce qui
 * n'apparaît plus sur le site public.
 */
export function AdminRow({
  title,
  subtitle,
  badge,
  actions,
  hidden = false,
}: {
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  actions: ReactNode;
  hidden?: boolean;
}) {
  return (
    <div
      className={`surface flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 transition-opacity duration-200 ${
        hidden ? "border-warm/25 opacity-60" : ""
      }`}
    >
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 font-bold text-ink">
          <span className="truncate">{title}</span>
          {badge}
          {hidden && (
            <span className="shrink-0 rounded-md border border-warm/40 bg-warm/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-warm">
              Masqué du site
            </span>
          )}
        </p>
        {subtitle && <p className="truncate text-sm text-ink-2">{subtitle}</p>}
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
    </div>
  );
}
