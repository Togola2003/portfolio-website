"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { morph } from "@/lib/motion";

/**
 * Navigation de l'administration.
 *
 * L'ancienne version ne signalait pas la page courante : on ne savait jamais
 * où on se trouvait. La pastille active glisse d'un onglet à l'autre, comme
 * sur le site public.
 */
export function AdminNav({ items }: { items: { href: string; label: string }[] }) {
  const pathname = usePathname();
  const reduced = useReducedMotion();

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <>
      {/* Colonne latérale — écrans larges */}
      <nav aria-label="Sections" className="hidden w-56 shrink-0 space-y-1 md:block">
        {items.map((n) => {
          const active = isActive(n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active ? "page" : undefined}
              className={`relative block rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-200 ${
                active ? "text-[#06121f]" : "text-ink-2 hover:text-ink"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="admin-nav-active"
                  transition={morph(reduced)}
                  className="absolute inset-0 rounded-xl bg-accent"
                />
              )}
              <span className="relative z-10">{n.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Barre basse — mobile */}
      <nav
        aria-label="Sections"
        className="no-scrollbar fixed inset-x-0 bottom-0 z-50 flex gap-1.5 overflow-x-auto border-t border-white/8 bg-surface-1/92 p-2 backdrop-blur-xl md:hidden"
      >
        {items.map((n) => {
          const active = isActive(n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active ? "page" : undefined}
              className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition-colors duration-200 ${
                active ? "bg-accent text-[#06121f]" : "text-ink-2 active:bg-white/5"
              }`}
            >
              {n.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
