-- ════════════════════════════════════════════════════════════════
--  06 — Visibilité : masquer un élément sans le supprimer
-- ════════════════════════════════════════════════════════════════
--
--  Migration ADDITIVE et RÉVERSIBLE :
--   - aucune table supprimée
--   - aucune colonne supprimée ou renommée
--   - aucune donnée modifiée
--   - `IF NOT EXISTS` : relancer le script ne casse rien
--
--  Tout élément existant reste visible (valeur par défaut `false`).
--
--  À coller dans Supabase → SQL Editor → Run.
-- ════════════════════════════════════════════════════════════════

alter table public.projects
  add column if not exists hidden boolean not null default false;

alter table public.experiences
  add column if not exists hidden boolean not null default false;

alter table public.education
  add column if not exists hidden boolean not null default false;

alter table public.skill_groups
  add column if not exists hidden boolean not null default false;

-- Index partiels : les lectures publiques ne demandent que les éléments
-- visibles, autant ne pas parcourir les autres.
create index if not exists projects_visible_idx
  on public.projects (sort) where hidden = false;

create index if not exists experiences_visible_idx
  on public.experiences (sort) where hidden = false;

create index if not exists education_visible_idx
  on public.education (sort) where hidden = false;

create index if not exists skill_groups_visible_idx
  on public.skill_groups (sort) where hidden = false;

-- ────────────────────────────────────────────────────────────────
--  Vérification (facultatif) : liste les colonnes créées
-- ────────────────────────────────────────────────────────────────
-- select table_name, column_name, column_default
-- from information_schema.columns
-- where table_schema = 'public' and column_name = 'hidden'
-- order by table_name;
