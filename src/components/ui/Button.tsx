import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";

/**
 * Bouton V2, rendu en lien (`href`) ou en bouton.
 *
 *  - `primary`   : l'action principale de l'écran, une seule par vue ;
 *  - `secondary` : action secondaire, contour clair ;
 *  - `ghost`     : action discrète, sans contour.
 *
 * Hauteur minimale 44 px (cible tactile), retour visible au survol, au
 * focus clavier et à l'appui.
 */
type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "lg";

const BASE =
  "inline-flex items-center justify-center gap-2.5 rounded-full font-semibold whitespace-nowrap " +
  "transition-[transform,background-color,border-color,color] duration-200 ease-precise " +
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal active:scale-[0.97]";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-signal text-signal-ink hover:-translate-y-0.5 hover:bg-signal-hi",
  secondary: "border border-white/20 text-fg hover:border-signal/70 hover:text-signal-hi",
  ghost: "text-fg-2 hover:text-fg",
};

const SIZES: Record<Size, string> = {
  md: "h-11 px-5 text-[15px]",
  lg: "h-12 px-6 text-[15px]",
};

interface Common {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

type AsLink = Common & { href: string; external?: boolean } & Omit<ComponentProps<"a">, "href" | "className" | "children">;
type AsButton = Common & { href?: undefined } & Omit<ComponentProps<"button">, "className" | "children">;

export function Button(props: AsLink | AsButton) {
  const { variant = "primary", size = "lg", icon, children, className = "", ...rest } = props;
  const cls = `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
  const content = (
    <>
      {children}
      {icon}
    </>
  );

  if (rest.href !== undefined) {
    const { href, external, ...anchor } = rest;
    return external ? (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls} {...anchor}>
        {content}
      </a>
    ) : (
      <Link href={href} className={cls} {...anchor}>
        {content}
      </Link>
    );
  }

  // `href` vaut ici `undefined` : le passer à <button> est sans effet
  const { type = "button", ...button } = rest;
  return (
    <button type={type} className={cls} {...button}>
      {content}
    </button>
  );
}
