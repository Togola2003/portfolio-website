import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { deleteProject } from "../../actions";
import { PageTitle } from "../ui";
import { DeleteButton } from "../DeleteButton";
import { VisibilityToggle } from "../VisibilityToggle";
import { AdminRow } from "../AdminRow";
import { MoveButtons } from "../MoveButtons";

export const dynamic = "force-dynamic";

export default async function ProjetsPage() {
  const db = createAdminClient();
  const { data } = await db.from("projects").select("*").order("sort");

  const rows = data ?? [];
  const masques = rows.filter((p) => p.hidden).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageTitle
          title="Projets"
          subtitle={
            masques > 0
              ? `${rows.length} projet(s) · dont ${masques} masqué(s)`
              : `${rows.length} projet(s)`
          }
        />
        <Link href="/admin/projets/new" className="btn btn-sm btn-primary">
          + Nouveau projet
        </Link>
      </div>

      <div className="space-y-3">
        {rows.map((p, i) => (
          <AdminRow
            key={p.id}
            hidden={Boolean(p.hidden)}
            title={p.fr?.title ?? p.slug}
            subtitle={`${p.period ?? ""}${p.tags?.length ? ` · ${p.tags.join(", ")}` : ""}`}
            badge={
              p.featured ? (
                <span className="shrink-0 rounded-md border border-warm/40 bg-warm/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-warm">
                  À la une
                </span>
              ) : null
            }
            actions={
              <>
                <MoveButtons table="projects" id={p.id} first={i === 0} last={i === rows.length - 1} />
                <VisibilityToggle
                  table="projects"
                  id={p.id}
                  hidden={Boolean(p.hidden)}
                />
                <Link href={`/admin/projets/${p.id}`} className="btn btn-sm btn-ghost">
                  Modifier
                </Link>
                <DeleteButton
                  action={deleteProject}
                  id={p.id}
                  itemLabel={p.fr?.title ?? p.slug}
                />
              </>
            }
          />
        ))}

        {rows.length === 0 && (
          <p className="surface rounded-2xl p-6 text-center text-ink-2">
            Aucun projet. Clique sur « Nouveau projet ».
          </p>
        )}
      </div>
    </div>
  );
}
