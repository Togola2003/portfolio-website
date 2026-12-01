import type { Lang } from "@/content/types";
import { getAssets, getContent } from "@/content/getContent";
import { getRealisations } from "@/content/realisations";
import { skillsWithProof } from "@/content/skills";
import { CircuitField } from "@/components/circuit/CircuitField";
import { Button, Eyebrow, SectionHeading, StatusPill } from "@/components/ui";
import { IconGitHub, IconLinkedIn } from "@/components/icons";
import { Portrait } from "@/components/home/Portrait";
import { HomeWorkcell } from "@/components/home/HomeScene";
import { ContactBlock, CvBlock, Featured, Principles, SkillsBand } from "@/components/home/Sections";
import { jsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

/** Sections pleine largeur, sans `transform` : les éléments fixes restent fiables */
const BLEED = "mx-[calc(50%-50vw)]";

/**
 * Accueil V3, pensé pour un recruteur pressé (voir docs/AUDIT_VITRINE.md) :
 *  1. identité (nom, titre, statut, photo, liens) sur fond de circuit ;
 *  2. compétences reliées à leurs preuves, et le bras robotisé en signature ;
 *  3. trois réalisations phares (rôle, résultat vérifiable, code) ;
 *  4. principes, CV et contact.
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

  // Compétences par groupe, chacune avec les réalisations qui la prouvent
  const skills = skillsWithProof(c.skills.groups, all);
  const skillGroups = c.skills.groups.map((g) => ({ title: g.title, skills: skills.filter((x) => x.group === g.title) }));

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
    sameAs: [c.contact.linkedin, c.contact.github].filter(Boolean),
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
                {c.contact.github && (
                  <a href={c.contact.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 text-fg-2 transition-colors hover:border-signal/60 hover:text-fg">
                    <IconGitHub className="h-5 w-5" />
                  </a>
                )}
                {c.contact.linkedin && (
                  <a href={c.contact.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 text-fg-2 transition-colors hover:border-signal/60 hover:text-fg">
                    <IconLinkedIn className="h-5 w-5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

      </div>

      {/* ── Compétences, et le bras robotisé en signature ── */}
      <section aria-labelledby="competences" className="space-y-10">
        <SectionHeading index="01" eyebrow={fr ? "Compétences" : "Skills"} title={fr ? "Ce que je sais faire" : "What I can do"} id="competences" />
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <SkillsBand groups={skillGroups} lang={lang} />
          </div>
          <figure className="lg:col-span-5">
            <HomeWorkcell lang={lang} className="h-[clamp(220px,30svh,300px)]" />
            <figcaption className="mt-3 font-mono text-label uppercase text-fg-3">
              {fr ? "Mon bras robotique, rejoué par modèle géométrique inverse" : "My robotic arm, replayed with inverse kinematics"}
            </figcaption>
          </figure>
        </div>
      </section>

      <Featured items={featured} lang={lang} />

      <Principles c={c} lang={lang} />
      <CvBlock assets={assets} name={c.meta.name} lang={lang} />
      <ContactBlock c={c} lang={lang} />
    </div>
  );
}
