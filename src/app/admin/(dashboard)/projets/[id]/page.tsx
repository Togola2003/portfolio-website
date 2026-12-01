import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { ProjectForm } from "../ProjectForm";
import { PageTitle } from "../../ui";
import { EditTools, caseValue } from "../../EditTools";

export const dynamic = "force-dynamic";

export default async function ProjectEditPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const isNew = id === "new";

  let project = null;
  if (!isNew) {
    const db = createAdminClient();
    const { data } = await db.from("projects").select("*").eq("id", id).single();
    if (!data) notFound();
    project = data;
  }

  return (
    <div className="space-y-6">
      <Link href="/admin/projets" className="text-sm font-bold text-accent hover:text-accent-hi">
        ← Retour aux projets
      </Link>
      <PageTitle title={isNew ? "Nouveau projet" : "Modifier le projet"} />
      {project && (
        <EditTools
          fr={project.fr}
          en={project.en}
          publicHref={`/fr/projects/${project.slug}`}
          keys={["title", "tagline", "bullets", "role", "result", "decisions"]}
        />
      )}
      <ProjectForm project={project} caseFields={caseValue(project?.fr, project?.en)} />
    </div>
  );
}
