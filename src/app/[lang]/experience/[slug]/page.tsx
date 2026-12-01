import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Lang } from "@/content/types";
import { CaseStudy } from "@/components/realisation/CaseStudy";
import { getContent } from "@/content/getContent";
import { findRealisation, realisationMetadata, staticParams } from "@/components/realisation/page-helpers";

/** Une fiche ajoutée dans l'admin s'affiche sans attendre un nouveau build */
export const dynamicParams = true;

export function generateStaticParams() {
  return staticParams("experience");
}

export async function generateMetadata(props: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang: raw, slug } = await props.params;
  const lang: Lang = raw === "en" ? "en" : "fr";
  const found = await findRealisation(lang, "experience", slug);
  return realisationMetadata(found?.r, lang);
}

export default async function ExperiencePage(props: { params: Promise<{ lang: Lang; slug: string }> }) {
  const { lang, slug } = await props.params;
  const found = await findRealisation(lang, "experience", slug);
  if (!found) notFound();
  const c = await getContent(lang);
  return <CaseStudy {...found} lang={lang} authorName={c.meta.name} />;
}
