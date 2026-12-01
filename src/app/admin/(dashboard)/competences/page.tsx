import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { deleteSkillGroup } from "../../actions";
import { PageTitle } from "../ui";
import { DeleteButton } from "../DeleteButton";
import { VisibilityToggle } from "../VisibilityToggle";
import { AdminRow } from "../AdminRow";
import { MoveButtons } from "../MoveButtons";

export const dynamic = "force-dynamic";

export default async function CompetencesPage() {
  const db = createAdminClient();
  const { data } = await db.from("skill_groups").select("*").order("sort");

  const rows = data ?? [];
  const masques = rows.filter((g) => g.hidden).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageTitle
          title="Compétences"
          subtitle={
            masques > 0
              ? `${rows.length} groupe(s) · dont ${masques} masqué(s)`
              : `${rows.length} groupe(s)`
          }
        />
        <Link href="/admin/competences/new" className="btn btn-sm btn-primary">
          + Nouveau groupe
        </Link>
      </div>

      <div className="space-y-3">
        {rows.map((g, i) => (
          <AdminRow
            key={g.id}
            hidden={Boolean(g.hidden)}
            title={g.fr?.title ?? "Groupe sans titre"}
            subtitle={(g.fr?.items ?? []).join(", ")}
            actions={
              <>
                <MoveButtons table="skill_groups" id={g.id} first={i === 0} last={i === rows.length - 1} />
                <VisibilityToggle
                  table="skill_groups"
                  id={g.id}
                  hidden={Boolean(g.hidden)}
                />
                <Link href={`/admin/competences/${g.id}`} className="btn btn-sm btn-ghost">
                  Modifier
                </Link>
                <DeleteButton
                  action={deleteSkillGroup}
                  id={g.id}
                  itemLabel={g.fr?.title}
                />
              </>
            }
          />
        ))}

        {rows.length === 0 && (
          <p className="surface rounded-2xl p-6 text-center text-ink-2">
            Aucun groupe. Clique sur « Nouveau groupe ».
          </p>
        )}
      </div>
    </div>
  );
}
