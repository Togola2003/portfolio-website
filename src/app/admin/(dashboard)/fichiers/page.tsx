import { getAssets } from "@/content/getContent";
import { PageTitle } from "../ui";
import { FilesManager } from "./FilesManager";

export const dynamic = "force-dynamic";

export default async function FichiersPage() {
  const assets = await getAssets();

  return (
    <div className="space-y-8">
      <PageTitle
        title="CV & photo"
        subtitle="Remplace tes CV (français et anglais) et ta photo de profil. La mise à jour est immédiate sur le site, avec la date du jour."
      />
      <FilesManager assets={assets} />
    </div>
  );
}
