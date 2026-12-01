import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { logoutAction } from "../actions";
import { AdminNav } from "./AdminNav";
import { SubmitButton } from "./SubmitButton";

export const metadata = { title: "Admin · Portfolio" };

export const NAV = [
  { href: "/admin", label: "Tableau de bord" },
  { href: "/admin/textes", label: "Textes & statut" },
  { href: "/admin/projets", label: "Projets" },
  { href: "/admin/experiences", label: "Expériences" },
  { href: "/admin/formation", label: "Formation" },
  { href: "/admin/competences", label: "Compétences" },
  { href: "/admin/fichiers", label: "CV & photo" },
  { href: "/admin/presentation", label: "Vidéo & actualités" },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  if (!(await isAuthenticated())) redirect("/admin/login");

  return (
    <div className="min-h-screen bg-base text-ink">
      <header className="sticky top-0 z-50 border-b border-white/8 bg-surface-1/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent text-[13px] font-black text-[#06121f]">
              NT
            </span>
            <span className="font-black tracking-tight">Admin</span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/fr"
              target="_blank"
              className="btn btn-sm btn-ghost hidden sm:inline-flex"
            >
              Voir le site
            </Link>
            <form action={logoutAction}>
              <SubmitButton
                variant="ghost"
                pendingLabel="Déconnexion…"
                icon={null}
                className="btn-sm"
              >
                Déconnexion
              </SubmitButton>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl gap-6 px-4 py-8">
        <AdminNav items={NAV} />
        <main className="min-w-0 flex-1 pb-20 md:pb-0">{children}</main>
      </div>
    </div>
  );
}
