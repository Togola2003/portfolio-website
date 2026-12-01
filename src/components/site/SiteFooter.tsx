import Link from "next/link";
import type { Lang, SiteContent } from "@/content/types";
import type { Realisation } from "@/content/realisations";
import { Led } from "@/components/ui";
import { Monogram } from "./Monogram";

const T = {
  fr: {
    role: "Élève-ingénieur mécatronique · EIGSI La Rochelle",
    nav: "Navigation",
    work: "Réalisations",
    contact: "Contact",
    language: "Langue",
    links: { home: "Accueil", work: "Projets et expériences", about: "À propos", cv: "Mon CV", contact: "Contact" },
    write: "M'écrire",
    available: "Disponible",
    sitemap: "Plan du site",
  },
  en: {
    role: "Mechatronics engineering student · EIGSI La Rochelle",
    nav: "Navigation",
    work: "Work",
    contact: "Contact",
    language: "Language",
    links: { home: "Home", work: "Projects and experience", about: "About", cv: "My resume", contact: "Contact" },
    write: "Email me",
    available: "Available",
    sitemap: "Site map",
  },
};

const link = "text-[14.5px] text-fg-2 transition-colors hover:text-signal";
const heading = "font-mono text-label uppercase text-fg-3";

/**
 * Pied de page V2 : un plan du site complet. Le visiteur qui arrive en bas
 * retrouve toutes les pages, toutes les réalisations, les contacts, le CV
 * et la langue. Aucune mention technique : la signature est personnelle et
 * se modifie dans l'admin (Textes → Pied de page).
 */
export function SiteFooter({ lang, c, realisations }: { lang: Lang; c: SiteContent; realisations: Realisation[] }) {
  const t = T[lang];
  const year = new Date().getFullYear();

  return (
    <footer aria-label={t.sitemap} className="relative border-t border-white/8 bg-night-deep">
      <span aria-hidden="true" className="absolute left-0 top-[-1px] h-px w-40 bg-signal" />
      <div className="mx-auto max-w-6xl px-4 pb-32 pt-16 lg:pb-28">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <Monogram className="h-10 w-10" />
              <p className="text-[19px] font-semibold tracking-[-0.01em] text-fg">{c.meta.name}</p>
            </div>
            <p className="mt-4 max-w-xs text-[14.5px] leading-relaxed text-fg-2">{t.role}</p>
            {c.status.available && (
              <p className="mt-5 flex items-start gap-3 text-sm">
                <span className="mt-1">
                  <Led />
                </span>
                <span>
                  <span className="font-semibold text-live">{t.available}</span>
                  <span className="text-fg-2"> · {c.status.long}</span>
                </span>
              </p>
            )}
            {c.contact.email && (
              <a
                href={`mailto:${c.contact.email}`}
                className="mt-6 inline-flex h-11 items-center rounded-full border border-white/15 px-5 text-sm font-semibold text-fg transition-colors hover:border-signal/70 hover:text-signal-hi"
              >
                {t.write}
              </a>
            )}
          </div>

          <nav aria-label={t.nav} className="lg:col-span-2">
            <p className={heading}>{t.nav}</p>
            <ul className="mt-4 space-y-2.5">
              <li><Link href={`/${lang}`} className={link}>{t.links.home}</Link></li>
              <li><Link href={`/${lang}/projects`} className={link}>{t.links.work}</Link></li>
              <li><Link href={`/${lang}/about`} className={link}>{t.links.about}</Link></li>
              <li><Link href={`/${lang}/resume`} className={link}>{t.links.cv}</Link></li>
              <li><Link href={`/${lang}#contact`} className={link}>{t.links.contact}</Link></li>
            </ul>
          </nav>

          <nav aria-label={t.work} className="lg:col-span-4">
            <p className={heading}>{t.work}</p>
            <ul className="mt-4 grid gap-x-6 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-1">
              {realisations.map((r) => (
                <li key={r.key} className="min-w-0">
                  <Link href={r.href} className={`${link} line-clamp-1`}>
                    {r.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-2">
            <p className={heading}>{t.contact}</p>
            <ul className="mt-4 space-y-2.5">
              {c.contact.email && (
                <li><a href={`mailto:${c.contact.email}`} className={`${link} break-all`}>{c.contact.email}</a></li>
              )}
              {c.contact.linkedin && (
                <li><a href={c.contact.linkedin} target="_blank" rel="noopener noreferrer" className={link}>LinkedIn</a></li>
              )}
              {c.contact.github && (
                <li><a href={c.contact.github} target="_blank" rel="noopener noreferrer" className={link}>GitHub</a></li>
              )}
              {c.contact.phone && (
                <li><a href={`tel:${c.contact.phone.replace(/\s/g, "")}`} className={link}>{c.contact.phone}</a></li>
              )}
              {c.contact.location && <li className="text-[14.5px] text-fg-3">{c.contact.location}</li>}
            </ul>
            <p className={`${heading} mt-8`}>{t.language}</p>
            <p className="mt-3 flex gap-2 font-mono text-[12px]">
              {(["fr", "en"] as const).map((l) => (
                <Link
                  key={l}
                  href={`/${l}`}
                  hrefLang={l}
                  aria-current={l === lang ? "true" : undefined}
                  className={`rounded-md border px-2.5 py-1 uppercase ${
                    l === lang ? "border-signal/60 text-signal" : "border-white/12 text-fg-2 hover:text-fg"
                  }`}
                >
                  {l}
                </Link>
              ))}
            </p>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-white/8 pt-6 font-mono text-[11px] tracking-[0.06em] text-fg-3 sm:flex-row sm:justify-between">
          <p>
            © {year} {c.meta.name} · {c.footer.rights}
          </p>
          <p className="text-fg-2">{c.footer.signature}</p>
        </div>
      </div>
    </footer>
  );
}
