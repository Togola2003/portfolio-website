import { moveRow } from "../actions";

/**
 * Boutons Monter / Descendre d'une ligne de liste. Fonctionnent au clavier
 * comme à la souris ; désactivés en tête et en fin de liste.
 */
export function MoveButtons({
  table,
  id,
  first,
  last,
}: {
  table: "projects" | "experiences" | "education" | "skill_groups";
  id: string;
  first: boolean;
  last: boolean;
}) {
  const btn =
    "flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-ink-2 transition-colors hover:border-accent/50 hover:text-accent disabled:cursor-not-allowed disabled:opacity-30";
  return (
    <form action={moveRow} className="flex gap-1">
      <input type="hidden" name="table" value={table} />
      <input type="hidden" name="id" value={id} />
      <button type="submit" name="dir" value="up" disabled={first} aria-label="Monter" title="Monter" className={btn}>
        ↑
      </button>
      <button type="submit" name="dir" value="down" disabled={last} aria-label="Descendre" title="Descendre" className={btn}>
        ↓
      </button>
    </form>
  );
}
