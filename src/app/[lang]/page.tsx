import type { Lang } from "@/content/types";
import { getAssets, getContent } from "@/content/getContent";
import { getRealisations, kindLabel } from "@/content/realisations";
import type { ConveyorItem } from "@/components/hero/RobotArmScene";
import { CircuitField } from "@/components/circuit/CircuitField";
import { Button, Eyebrow, StatusPill } from "@/components/ui";
import { Portrait } from "@/components/home/Portrait";
import { HomeConveyor, HomeWorkcell } from "@/components/home/HomeScene";
import { ContactBlock, CvBlock, Featured, Principles, Proofs } from "@/components/home/Sections";
import { jsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

/** Sections pleine largeur, sans `transform` : les éléments fixes restent fiables */
const BLEED = "mx-[calc(50%-50vw)]";

/**
 * Accueil V2, disposition A validée :
 *  1. identité (nom, accroche, statut, photo) sur fond de circuit ;
 *  2. zone de travail du bras robotisé ;
 *  3. convoyeur des projets et expériences ;
 *  4. réalisations phares, preuves, principes, CV et contact.
 *
 * Le texte du premier écran est rendu côté serveur et n'attend aucun
 * JavaScript pour s'afficher : c'est lui qui porte le LCP.
 */
export default async function HomePage(props: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await props.params;
  const [c, assets, all] = await Promise.all([getContent(lang), getAssets(), getRealisations(lang)]);
  const fr = lang === "fr";

  // Phares : ceux marqués dans l'admin, sinon les trois premiers projets
  const flagged = all.filter((r) => r.featured);
  const featured = (flagged.length ? flagged : all.filter((r) => r.source === "project")).slice(0, 3);

  // Convoyeur : projets et expériences alternés
  const toItem = (r: (typeof all)[number]): ConveyorItem => ({
    key: r.key,
    href: r.href,
    title: r.org ? `${r.title} · ${r.org}` : r.title,
    kind: kindLabel(r, lang),
    period: r.period,
    image: r.images[0],
    tags: r.tags.slice(0, 2),
  });
  const projects = all.filter((r) => r.source === "project").map(toItem);
  const experiences = all.filter((r) => r.source === "experience").map(toItem);
  const items: ConveyorItem[] = [];
  for (let i = 0; i < Math.max(projects.length, experiences.length); i++) {
    if (projects[i]) items.push(projects[i]);
    if (experiences[i]) items.push(experiences[i]);
  }

  // Données structurées : la personne, pour les moteurs de recherche
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: c.meta.name,
    url: `${SITE_URL}/${lang}`,
    image: assets.photoUrl,
    jobTitle: fr ? "Élève-ingénieur en mécatronique" : "Mechatronics engineering student",
    alumniOf: { "@type": "CollegeOrUniversity", name: "EIGSI La Rochelle" },
    address: c.contact.location || undefined,
    sameAs: c.contact.linkedin ? [c.contact.linkedin] : undefined,
    knowsAbout: c.skills.groups.flatMap((g) => g.items.map((i) => i.split(" - ")[0])).slice(0, 20),
  };

  return (
    <div className="-mt-10 space-y-24 sm:space-y-32">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(person) }} />
      <div className={BLEED}>
        {/* ── Identité ── */}
        <section className="relative">
          <CircuitField />
          <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 pb-10 pt-8 lg:grid-cols-12 lg:gap-12 lg:pb-16 lg:pt-14">
            <div className="lg:order-2 lg:col-span-5">
              <Portrait src={assets.photoUrl} name={c.meta.name} caption={fr ? "Fig. 01 · Portrait" : "Fig. 01 · Portrait"} tag="EIGSI · 2027" />
            </div>
            <div className="lg:order-1 lg:col-span-7">
              <Eyebrow>{c.home.eyebrow}</Eyebrow>
              <h1 className="mt-4 text-balance text-display text-fg">{c.meta.name}</h1>
              <p className="mt-5 max-w-xl text-balance text-lead font-medium">
                <span className="text-fg">{c.home.hook[0]}</span> <span className="text-fg-2">{c.home.hook[1]}</span>
              </p>
              {c.status.available && <StatusPill className="mt-7" label={fr ? "Disponible" : "Available"} text={c.status.long} />}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button href="#realisations">{fr ? "Voir mes projets" : "See my projects"}</Button>
                <Button href={`/${lang}/resume`} variant="secondary">
                  {fr ? "Mon CV" : "My resume"}
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* ── Zone de travail du bras ── */}
        <section className="relative" aria-label={fr ? "Bras robotisé" : "Robotic arm"}>
          <CircuitField variant="band" />
          <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 lg:grid-cols-12 lg:items-center lg:gap-8">
            <div className="lg:col-span-4">
              <Eyebrow tone="signal">{fr ? "Station 01 · Prise et dépose" : "Station 01 · Pick and place"}</Eyebrow>
              <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-fg-2">
                {fr
                  ? "Il rejoue le cycle de mon bras robotique : prendre une pièce sur un poste, la déposer sur l'autre. Calcul par modèle géométrique inverse."
                  : "It replays the cycle of my robotic arm: pick a part from one station, place it on the other. Driven by inverse kinematics."}
              </p>
              <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-fg-3">
                <span className="pointer-coarse:hidden">
                  {fr ? "Approchez la souris : dans sa zone, il la suit." : "Move your mouse closer: inside its area, it follows."}
                </span>
                <span className="hidden pointer-coarse:inline">
                  {fr ? "Sur ordinateur, il suit la souris dans sa zone." : "On a computer, it follows the mouse inside its area."}
                </span>
              </p>
            </div>
            <HomeWorkcell lang={lang} />
          </div>
        </section>

        {/* ── Convoyeur ── */}
        <section className="relative pt-10">
          <HomeConveyor lang={lang} items={items} />
        </section>
      </div>

      <Featured items={featured} lang={lang} />

      <div className={BLEED}>
        <Proofs proofs={c.home.proofs} lang={lang} />
      </div>

      <Principles c={c} lang={lang} />
      <CvBlock assets={assets} name={c.meta.name} lang={lang} />
      <ContactBlock c={c} lang={lang} />
    </div>
  );
}
