"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { CONTENT_TAG } from "@/lib/supabase/public";
import {
  checkPassword,
  createSession,
  destroySession,
  isAuthenticated,
} from "@/lib/auth";
import { allowLoginAttempt, resetLoginAttempts } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { parseCaseFields } from "./case-fields";

/** Garde-fou : toutes les mutations exigent une session valide. */
async function guard() {
  if (!(await isAuthenticated())) {
    throw new Error("Non autorisé");
  }
}

/**
 * Rafraîchit les pages publiques + admin après une modification.
 *
 * `updateTag` purge le cache de données Supabase (voir CONTENT_TAG) avec une
 * sémantique « lis tes propres écritures » : au retour de l'action, l'admin
 * voit immédiatement sa modification. `revalidatePath` régénère les pages
 * rendues. Les deux sont nécessaires : sans l'étiquette, les pages seraient
 * régénérées avec des données encore en cache et la modification
 * n'apparaîtrait qu'à l'expiration des 10 minutes.
 */
function refresh() {
  updateTag(CONTENT_TAG);
  revalidatePath("/", "layout");
}

const lines = (v: FormDataEntryValue | null): string[] =>
  String(v ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

const csv = (v: FormDataEntryValue | null): string[] =>
  String(v ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

// ════════════════════════════════════════════════════════════
//  AUTHENTIFICATION
// ════════════════════════════════════════════════════════════
export async function loginAction(formData: FormData) {
  if (!(await allowLoginAttempt())) {
    redirect("/admin/login?error=blocked");
  }
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) {
    redirect("/admin/login?error=1");
  }
  await resetLoginAttempts();
  await createSession();
  redirect("/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

// ════════════════════════════════════════════════════════════
//  TEXTES (singletons)
// ════════════════════════════════════════════════════════════
async function writeSingleton(key: string, fr: object, en: object) {
  await guard();
  const db = createAdminClient();
  // Fusionne avec l'existant pour ne pas écraser les champs non édités (upsert si absent)
  const { data } = await db.from("singletons").select("fr, en").eq("key", key).maybeSingle();
  await db
    .from("singletons")
    .upsert(
      {
        key,
        fr: { ...(data?.fr ?? {}), ...fr },
        en: { ...(data?.en ?? {}), ...en },
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    )
    .throwOnError();
  refresh();
}

// Public URL d'un fichier du bucket media (avec cache-busting)
function publicMediaUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  return `${base}/storage/v1/object/public/media/${path}?v=${Date.now()}`;
}

/** Chemins fixes des fichiers communs : rien d'autre n'est accepté */
const ASSET_PATHS = {
  cv: /^cv\/cv\.pdf$/,
  cvEn: /^cv\/cv-en\.pdf$/,
  photo: /^profile\.(png|jpe?g|webp|avif)$/,
} as const;

/**
 * Mémorise l'URL du CV (FR ou EN) ou de la photo après upload direct
 * (navigateur → Supabase). Pour un CV, la date du jour est enregistrée :
 * elle s'affiche sur le site comme date de mise à jour.
 */
export async function setAssetUrl(kind: keyof typeof ASSET_PATHS, path: string) {
  await guard();
  if (!Object.hasOwn(ASSET_PATHS, kind) || !ASSET_PATHS[kind].test(path)) {
    throw new Error("Fichier non autorisé.");
  }
  const url = publicMediaUrl(path);
  const today = new Date().toISOString().slice(0, 10);
  const value =
    kind === "cv"
      ? { cvUrl: url, cvUpdated: today }
      : kind === "cvEn"
        ? { cvEnUrl: url, cvEnUpdated: today }
        : { photoUrl: url };
  await writeSingleton("assets", value, value);
}

/** « Titre | phrase », un principe par ligne */
function principles(v: FormDataEntryValue | null) {
  return lines(v)
    .slice(0, 6)
    .map((l) => {
      const [title, ...rest] = l.split("|");
      return { title: title.trim().slice(0, 60), text: rest.join("|").trim().slice(0, 240) };
    })
    .filter((p) => p.title);
}

/** Accueil V2 : sous-titre, accroche, principes, titre du contact */
export async function saveHome(formData: FormData) {
  const block = (p: "fr" | "en") => ({
    eyebrow: text(formData.get(`${p}_eyebrow`), 120),
    hook: [text(formData.get(`${p}_hook1`), 80), text(formData.get(`${p}_hook2`), 80)],
    principles: principles(formData.get(`${p}_principles`)),
    contactTitle: text(formData.get(`${p}_contactTitle`), 80),
  });
  await writeSingleton("home", block("fr"), block("en"));
}

/** « Maintenant » : ce que j'apprends en ce moment, daté automatiquement */
export async function saveNow(formData: FormData) {
  const date = new Date().toISOString().slice(0, 10);
  await writeSingleton(
    "now",
    { items: lines(formData.get("fr_items")).slice(0, 8), date },
    { items: lines(formData.get("en_items")).slice(0, 8), date }
  );
}

/** Pied de page : signature personnelle et mention de droits */
export async function saveFooter(formData: FormData) {
  await writeSingleton(
    "footer",
    { signature: text(formData.get("fr_signature"), 160), rights: text(formData.get("fr_rights"), 80), madeWith: "" },
    { signature: text(formData.get("en_signature"), 160), rights: text(formData.get("en_rights"), 80), madeWith: "" }
  );
}

/** Disponibilité : voyant, navigation, hero et contact */
export async function saveStatus(formData: FormData) {
  const available = formData.get("available") === "on";
  await writeSingleton(
    "status",
    { available, short: text(formData.get("fr_short"), 40), long: text(formData.get("fr_long"), 160) },
    { available, short: text(formData.get("en_short"), 40), long: text(formData.get("en_long"), 160) }
  );
}

export async function saveContact(formData: FormData) {
  const shared = {
    email: String(formData.get("email") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").trim(),
    linkedin: String(formData.get("linkedin") ?? "").trim(),
    github: /^https:\/\/github\.com\/[\w.-]+\/?$/.test(String(formData.get("github") ?? "").trim())
      ? String(formData.get("github")).trim()
      : "",
  };
  await writeSingleton(
    "contact",
    { ...shared, location: String(formData.get("fr_location") ?? "").trim() },
    { ...shared, location: String(formData.get("en_location") ?? "").trim() }
  );
}

export async function saveMisc(formData: FormData) {
  await writeSingleton(
    "misc",
    {
      projectsIntro: String(formData.get("fr_projectsIntro") ?? "").trim(),
      skillsInterestsTitle: String(formData.get("fr_interestsTitle") ?? "").trim(),
      skillsInterests: csv(formData.get("fr_interests")),
    },
    {
      projectsIntro: String(formData.get("en_projectsIntro") ?? "").trim(),
      skillsInterestsTitle: String(formData.get("en_interestsTitle") ?? "").trim(),
      skillsInterests: csv(formData.get("en_interests")),
    }
  );
}

// ════════════════════════════════════════════════════════════
//  VIDÉO DE PRÉSENTATION & ACTUALITÉS (boutons flottants)
// ════════════════════════════════════════════════════════════

/** Texte libre, nettoyé et plafonné. */
const text = (v: FormDataEntryValue | null, max: number): string =>
  String(v ?? "").trim().slice(0, max);

/**
 * Chemin d'un fichier du bucket, obligatoirement dans le dossier attendu.
 * Les chemins arrivent par des champs cachés : on refuse tout ce qui ne
 * ressemble pas exactement à ce que `createSignedUpload` produit.
 */
function mediaPath(v: FormDataEntryValue | null, folder: "video" | "news"): string {
  const s = String(v ?? "").trim();
  if (!s) return "";
  if (!new RegExp(`^${folder}/[\\w.-]+$`).test(s)) {
    throw new Error("Chemin de fichier invalide.");
  }
  return s;
}

export async function saveVideo(formData: FormData) {
  await guard();
  const shared = {
    enabled: formData.get("enabled") === "on",
    src: mediaPath(formData.get("src"), "video"),
    poster: mediaPath(formData.get("poster"), "video"),
    track: mediaPath(formData.get("track"), "video"),
    duration: text(formData.get("duration"), 12),
  };
  await writeSingleton(
    "video",
    { ...shared, label: text(formData.get("fr_label"), 40), title: text(formData.get("fr_title"), 120) },
    { ...shared, label: text(formData.get("en_label"), 40), title: text(formData.get("en_title"), 120) }
  );
}

export async function saveNews(formData: FormData) {
  await guard();
  const date = text(formData.get("date"), 10);
  const shared = {
    enabled: formData.get("enabled") === "on",
    image: mediaPath(formData.get("image"), "news"),
    date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "",
  };
  await writeSingleton(
    "news",
    {
      ...shared,
      label: text(formData.get("fr_label"), 40),
      title: text(formData.get("fr_title"), 120),
      body: text(formData.get("fr_body"), 2000),
    },
    {
      ...shared,
      label: text(formData.get("en_label"), 40),
      title: text(formData.get("en_title"), 120),
      body: text(formData.get("en_body"), 2000),
    }
  );
}

// ════════════════════════════════════════════════════════════
//  PROJETS
// ════════════════════════════════════════════════════════════
export async function saveProject(formData: FormData) {
  await guard();
  const db = createAdminClient();
  const id = String(formData.get("id") ?? "");

  // Récit d'ingénierie, par langue : problème → enseignements
  const narrative = (prefix: string) => ({
    problem: String(formData.get(`${prefix}_problem`) ?? "").trim(),
    constraints: lines(formData.get(`${prefix}_constraints`)),
    approach: String(formData.get(`${prefix}_approach`) ?? "").trim(),
    design: String(formData.get(`${prefix}_design`) ?? "").trim(),
    build: String(formData.get(`${prefix}_build`) ?? "").trim(),
    testing: String(formData.get(`${prefix}_testing`) ?? "").trim(),
    results: lines(formData.get(`${prefix}_results`)),
    lessons: lines(formData.get(`${prefix}_lessons`)),
  });

  const v2 = parseCaseFields(formData);
  const row = {
    sort: Number(formData.get("sort") ?? 0),
    slug: String(formData.get("slug") ?? "").trim(),
    period: String(formData.get("period") ?? "").trim(),
    stack: csv(formData.get("stack")),
    tags: csv(formData.get("tags")),
    images: lines(formData.get("images")),
    featured: formData.get("featured") === "on",
    fr: {
      title: String(formData.get("fr_title") ?? "").trim(),
      tagline: String(formData.get("fr_tagline") ?? "").trim(),
      bullets: lines(formData.get("fr_bullets")),
      ...narrative("fr"),
      ...v2.fr,
    },
    en: {
      title: String(formData.get("en_title") ?? "").trim(),
      tagline: String(formData.get("en_tagline") ?? "").trim(),
      bullets: lines(formData.get("en_bullets")),
      ...narrative("en"),
      ...v2.en,
    },
    updated_at: new Date().toISOString(),
  };

  if (id) {
    await db.from("projects").update(row).eq("id", id).throwOnError();
  } else {
    await db.from("projects").insert(row).throwOnError();
  }
  refresh();
  redirect("/admin/projets");
}

export async function deleteProject(formData: FormData) {
  await guard();
  const db = createAdminClient();
  await db.from("projects").delete().eq("id", String(formData.get("id"))).throwOnError();
  refresh();
  redirect("/admin/projets");
}

// ════════════════════════════════════════════════════════════
//  EXPÉRIENCES
// ════════════════════════════════════════════════════════════
export async function saveExperience(formData: FormData) {
  await guard();
  const db = createAdminClient();
  const id = String(formData.get("id") ?? "");
  const v2 = parseCaseFields(formData);
  const featured = formData.get("featured") === "on";

  const row = {
    sort: Number(formData.get("sort") ?? 0),
    company: String(formData.get("company") ?? "").trim(),
    location: String(formData.get("location") ?? "").trim(),
    period: String(formData.get("period") ?? "").trim(),
    tags: csv(formData.get("tags")),
    images: lines(formData.get("images")),
    // Champs V2 et « Phare » : rangés dans le JSONB, aucune migration
    fr: {
      title: String(formData.get("fr_title") ?? "").trim(),
      bullets: lines(formData.get("fr_bullets")),
      featured,
      ...v2.fr,
    },
    en: {
      title: String(formData.get("en_title") ?? "").trim(),
      bullets: lines(formData.get("en_bullets")),
      featured,
      ...v2.en,
    },
    updated_at: new Date().toISOString(),
  };

  if (id) {
    await db.from("experiences").update(row).eq("id", id).throwOnError();
  } else {
    await db.from("experiences").insert(row).throwOnError();
  }
  refresh();
  redirect("/admin/experiences");
}

export async function deleteExperience(formData: FormData) {
  await guard();
  const db = createAdminClient();
  await db.from("experiences").delete().eq("id", String(formData.get("id"))).throwOnError();
  refresh();
  redirect("/admin/experiences");
}

// ════════════════════════════════════════════════════════════
//  FORMATION
// ════════════════════════════════════════════════════════════
export async function saveEducation(formData: FormData) {
  await guard();
  const db = createAdminClient();
  const id = String(formData.get("id") ?? "");

  const row = {
    sort: Number(formData.get("sort") ?? 0),
    place: String(formData.get("place") ?? "").trim(),
    period: String(formData.get("period") ?? "").trim(),
    fr: { title: String(formData.get("fr_title") ?? "").trim() },
    en: { title: String(formData.get("en_title") ?? "").trim() },
    updated_at: new Date().toISOString(),
  };

  if (id) {
    await db.from("education").update(row).eq("id", id).throwOnError();
  } else {
    await db.from("education").insert(row).throwOnError();
  }
  refresh();
  redirect("/admin/formation");
}

export async function deleteEducation(formData: FormData) {
  await guard();
  const db = createAdminClient();
  await db.from("education").delete().eq("id", String(formData.get("id"))).throwOnError();
  refresh();
  redirect("/admin/formation");
}

// ════════════════════════════════════════════════════════════
//  COMPÉTENCES (groupes)
// ════════════════════════════════════════════════════════════
export async function saveSkillGroup(formData: FormData) {
  await guard();
  const db = createAdminClient();
  const id = String(formData.get("id") ?? "");

  const row = {
    sort: Number(formData.get("sort") ?? 0),
    fr: { title: String(formData.get("fr_title") ?? "").trim(), items: lines(formData.get("fr_items")) },
    en: { title: String(formData.get("en_title") ?? "").trim(), items: lines(formData.get("en_items")) },
    updated_at: new Date().toISOString(),
  };

  if (id) {
    await db.from("skill_groups").update(row).eq("id", id).throwOnError();
  } else {
    await db.from("skill_groups").insert(row).throwOnError();
  }
  refresh();
  redirect("/admin/competences");
}

export async function deleteSkillGroup(formData: FormData) {
  await guard();
  const db = createAdminClient();
  await db.from("skill_groups").delete().eq("id", String(formData.get("id"))).throwOnError();
  refresh();
  redirect("/admin/competences");
}

// ════════════════════════════════════════════════════════════
//  UPLOAD DE FICHIERS (bucket "media")
//  On NE fait PAS transiter le fichier par le serveur (limite 1 Mo des
//  Server Actions / 4,5 Mo Vercel). À la place, on renvoie une URL signée :
//  le navigateur envoie le fichier DIRECTEMENT à Supabase, sans limite.
// ════════════════════════════════════════════════════════════
// Dossiers et types de fichiers réellement utilisés par l'admin (voir
// ImageManager, FilesManager et MediaField) : toute autre valeur est refusée.
// `mp4` et `vtt` servent uniquement à la vidéo de présentation.
const SAFE_FOLDERS = ["projects", "experiences", "cv", "video", "news", ""];
const ALLOWED_EXT = /\.(png|jpe?g|webp|avif|gif|pdf|mp4|vtt)$/i;

export async function createSignedUpload(
  folder: string,
  filename: string,
  fixedPath?: string
): Promise<{ path: string; token: string }> {
  await guard();

  if (!SAFE_FOLDERS.includes(folder)) {
    throw new Error("Dossier non autorisé.");
  }
  if (!ALLOWED_EXT.test(filename)) {
    throw new Error("Type de fichier non autorisé.");
  }
  if (filename.length > 120) {
    throw new Error("Nom de fichier trop long.");
  }

  const db = createAdminClient();
  const safe = filename.replace(/[^a-zA-Z0-9.\-_]/g, "_");
  // fixedPath ne vient que de notre propre code (jamais saisi librement),
  // nettoyé quand même par défense en profondeur contre la traversée de chemin.
  const cleanFixed = fixedPath?.replace(/\.\./g, "").replace(/^\/+/, "");
  const path = cleanFixed || (folder ? `${folder}/${Date.now()}-${safe}` : `${Date.now()}-${safe}`);

  const { data, error } = await db.storage
    .from("media")
    .createSignedUploadUrl(path, { upsert: true });
  if (error) throw error;

  return { path: data.path, token: data.token };
}

// ════════════════════════════════════════════════════════════
//  VISIBILITÉ — masquer un élément sans le supprimer
// ════════════════════════════════════════════════════════════

/**
 * Tables sur lesquelles la visibilité peut être basculée.
 *
 * Liste blanche stricte : le nom de la table vient du navigateur, il ne doit
 * jamais être passé tel quel à `.from()`. Un `as const` fige les valeurs et
 * permet au typage de rejeter tout autre nom dès la compilation.
 */
const TABLES_VISIBILITE = ["projects", "experiences", "education", "skill_groups"] as const;
type TableVisibilite = (typeof TABLES_VISIBILITE)[number];

/**
 * Masque ou réaffiche un élément.
 *
 * L'élément reste en base et conserve toutes ses données : seul son affichage
 * sur le site public change. C'est volontairement réversible, contrairement à
 * la suppression.
 */
export async function toggleVisibility(formData: FormData) {
  await guard();

  const table = String(formData.get("table") ?? "");
  const id = String(formData.get("id") ?? "");
  const hidden = formData.get("hidden") === "true";

  if (!TABLES_VISIBILITE.includes(table as TableVisibilite)) {
    throw new Error("Table non autorisée.");
  }
  if (!id) {
    throw new Error("Identifiant manquant.");
  }

  const db = createAdminClient();
  await db
    .from(table)
    .update({ hidden, updated_at: new Date().toISOString() })
    .eq("id", id)
    .throwOnError();

  refresh();
}

// ════════════════════════════════════════════════════════════
//  ORDRE D'AFFICHAGE : monter ou descendre un élément
// ════════════════════════════════════════════════════════════

/**
 * Échange un élément avec son voisin, puis renumérote toute la liste de 10
 * en 10. La renumérotation corrige au passage les ordres en double
 * (plusieurs éléments à 0), qui rendaient l'ordre imprévisible.
 */
export async function moveRow(formData: FormData) {
  await guard();

  const table = String(formData.get("table") ?? "");
  const id = String(formData.get("id") ?? "");
  const dir = formData.get("dir") === "up" ? -1 : 1;
  if (!TABLES_VISIBILITE.includes(table as TableVisibilite)) throw new Error("Table non autorisée.");

  const db = createAdminClient();
  const { data } = await db.from(table).select("id, sort").order("sort").order("id").throwOnError();
  const ids = (data ?? []).map((r: { id: string }) => r.id);
  const i = ids.indexOf(id);
  const j = i + dir;
  if (i === -1 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];

  const current = new Map((data ?? []).map((r: { id: string; sort: number }) => [r.id, r.sort]));
  for (const [index, rowId] of ids.entries()) {
    const sort = index * 10;
    if (current.get(rowId) !== sort) {
      await db.from(table).update({ sort }).eq("id", rowId).throwOnError();
    }
  }
  refresh();
}
