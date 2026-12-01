import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { deleteExperience } from "../../actions";
import { PageTitle } from "../ui";
import { DeleteButton } from "../DeleteButton";
import { VisibilityToggle } from "../VisibilityToggle";
import { AdminRow } from "../AdminRow";
import { MoveButtons } from "../MoveButtons";

export const dynamic = "force-dynamic";

export default async function ExperiencesPage() {
  const db = createAdminClient();
  const { data } = await db.from("experiences").select("*").order("sort");

  const rows = data ?? [];
  const masques = rows.filter((e) => e.hidden).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageTitle
          title="Expériences"
          subtitle={
            masques > 0
              ? `${rows.length} expérience(s) · dont ${masques} masquée(s)`
              : `${rows.length} expérience(s)`
          }
        />
        <Link href="/admin/experiences/new" className="btn btn-sm btn-primary">
          + Nouvelle
        </Link>
      </div>

      <div className="space-y-3">
        {rows.map((e, i) => (
          <AdminRow
            key={e.id}
            hidden={Boolean(e.hidden)}
            title={e.fr?.title ?? e.company}
            subtitle={`${e.company ?? ""}${e.period ? ` · ${e.period}` : ""}`}
            actions={
              <>
                <MoveButtons table="experiences" id={e.id} first={i === 0} last={i === rows.length - 1} />
                <VisibilityToggle
                  table="experiences"
                  id={e.id}
                  hidden={Boolean(e.hidden)}
                />
                <Link href={`/admin/experiences/${e.id}`} className="btn btn-sm btn-ghost">
                  Modifier
                </Link>
                <DeleteButton
                  action={deleteExperience}
                  id={e.id}
                  itemLabel={e.fr?.title ?? e.company}
                />
              </>
            }
          />
        ))}

        {rows.length === 0 && (
          <p className="surface rounded-2xl p-6 text-center text-ink-2">
            Aucune expérience. Clique sur « Nouvelle ».
          </p>
        )}
      </div>
    </div>
  );
}
