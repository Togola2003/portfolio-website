import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { Card, PageTitle } from "./ui";

export const dynamic = "force-dynamic";

const TILES = [
  { href: "/admin/textes", label: "Textes & statut", desc: "Hero, statut, à propos, contact" },
  { href: "/admin/projets", label: "Projets", desc: "Ajouter / modifier / supprimer" },
  { href: "/admin/experiences", label: "Expériences", desc: "Parcours professionnel" },
  { href: "/admin/formation", label: "Formation", desc: "Diplômes et études" },
  { href: "/admin/competences", label: "Compétences", desc: "Groupes de compétences" },
  { href: "/admin/fichiers", label: "CV & photo", desc: "Uploader le CV PDF et la photo" },
  { href: "/admin/presentation", label: "Vidéo & actualités", desc: "Boutons flottants du site" },
];

export default async function Dashboard() {
  const db = createAdminClient();
  const [p, e, ed, s] = await Promise.all([
    db.from("projects").select("*", { count: "exact", head: true }),
    db.from("experiences").select("*", { count: "exact", head: true }),
    db.from("education").select("*", { count: "exact", head: true }),
    db.from("skill_groups").select("*", { count: "exact", head: true }),
  ]);

  const stats = [
    { label: "Projets", value: p.count ?? 0 },
    { label: "Expériences", value: e.count ?? 0 },
    { label: "Formations", value: ed.count ?? 0 },
    { label: "Groupes de compétences", value: s.count ?? 0 },
  ];

  return (
    <div className="space-y-8">
      <PageTitle title="Tableau de bord" subtitle="Gère tout le contenu de ton portfolio depuis ici." />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((st) => (
          <Card key={st.label} className="text-center">
            <p className="text-3xl font-black text-accent">{st.value}</p>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-3">
              {st.label}
            </p>
          </Card>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TILES.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="skill-tile flex-col !items-start"
          >
            <p className="font-bold text-ink transition-colors">{t.label}</p>
            <p className="mt-1 text-sm text-ink-2">{t.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
