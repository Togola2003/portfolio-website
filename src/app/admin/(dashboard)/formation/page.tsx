import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { deleteEducation } from "../../actions";
import { PageTitle } from "../ui";
import { DeleteButton } from "../DeleteButton";
import { VisibilityToggle } from "../VisibilityToggle";
import { AdminRow } from "../AdminRow";
import { MoveButtons } from "../MoveButtons";

export const dynamic = "force-dynamic";

export default async function FormationPage() {
  const db = createAdminClient();
  const { data } = await db.from("education").select("*").order("sort");

  const rows = data ?? [];
  const masques = rows.filter((e) => e.hidden).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageTitle
          title="Formation"
          subtitle={
            masques > 0
              ? `${rows.length} formation(s) · dont ${masques} masquée(s)`
              : `${rows.length} formation(s)`
          }
        />
        <Link href="/admin/formation/new" className="btn btn-sm btn-primary">
          + Nouvelle
        </Link>
      </div>

      <div className="space-y-3">
        {rows.map((e, i) => (
          <AdminRow
            key={e.id}
            hidden={Boolean(e.hidden)}
            title={e.fr?.title ?? e.place}
            subtitle={`${e.place ?? ""}${e.period ? ` · ${e.period}` : ""}`}
            actions={
              <>
                <MoveButtons table="education" id={e.id} first={i === 0} last={i === rows.length - 1} />
                <VisibilityToggle
                  table="education"
                  id={e.id}
                  hidden={Boolean(e.hidden)}
                />
                <Link href={`/admin/formation/${e.id}`} className="btn btn-sm btn-ghost">
                  Modifier
                </Link>
                <DeleteButton
                  action={deleteEducation}
                  id={e.id}
                  itemLabel={e.fr?.title ?? e.place}
                />
              </>
            }
          />
        ))}

        {rows.length === 0 && (
          <p className="surface rounded-2xl p-6 text-center text-ink-2">
            Aucune formation. Clique sur « Nouvelle ».
          </p>
        )}
      </div>
    </div>
  );
}
