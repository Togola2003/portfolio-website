import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { loginAction } from "../actions";
import { SubmitButton } from "../(dashboard)/SubmitButton";
import { IconLock } from "@/components/icons";

export const metadata = { title: "Admin · Connexion" };

export default async function LoginPage(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await isAuthenticated()) redirect("/admin");
  const { error } = await props.searchParams;

  const message =
    error === "blocked"
      ? "Trop de tentatives. Réessaie dans une heure."
      : error === "1"
        ? "Mot de passe incorrect."
        : null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-base px-4">
      <form
        action={loginAction}
        className="glass w-full max-w-sm space-y-6 rounded-3xl p-8"
      >
        <div className="space-y-2 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-xl font-black text-[#06121f]">
            NT
          </span>
          <h1 className="text-2xl font-black tracking-tight text-ink">Espace admin</h1>
          <p className="text-sm text-ink-2">Connecte-toi pour gérer ton portfolio.</p>
        </div>

        {message && (
          <p
            role="alert"
            className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-2.5 text-sm text-red-200"
          >
            {message}
          </p>
        )}

        <label className="block space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-3">
            Mot de passe
          </span>
          <input
            type="password"
            name="password"
            autoFocus
            required
            autoComplete="current-password"
            className="w-full rounded-xl border border-white/10 bg-base/60 px-4 py-3 text-ink outline-none transition-colors duration-200 hover:border-white/20 focus:border-accent/60"
          />
        </label>

        <SubmitButton
          pendingLabel="Connexion…"
          icon={<IconLock className="h-4 w-4" />}
          className="w-full"
        >
          Se connecter
        </SubmitButton>
      </form>
    </div>
  );
}
