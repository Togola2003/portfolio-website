import { createAdminClient } from "@/lib/supabase/admin";
import { PageTitle } from "../ui";
import { PresentationForms, type SingletonRow } from "./PresentationForms";

export const dynamic = "force-dynamic";

export default async function PresentationPage() {
  const db = createAdminClient();
  const { data } = await db
    .from("singletons")
    .select("key, fr, en")
    .in("key", ["video", "news"]);

  const row = (key: string): SingletonRow => {
    const r = data?.find((d) => d.key === key);
    return { fr: r?.fr ?? {}, en: r?.en ?? {} };
  };

  return (
    <div>
      <PageTitle
        title="Vidéo & actualités"
        subtitle="Les deux boutons flottants affichés en bas à droite du site."
      />
      <PresentationForms video={row("video")} news={row("news")} />
    </div>
  );
}
