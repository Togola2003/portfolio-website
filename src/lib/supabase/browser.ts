import { createClient } from "@supabase/supabase-js";
import { createSignedUpload } from "@/app/admin/actions";

/** Client Supabase côté navigateur (clé anon publique). */
const supabaseBrowser = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  { auth: { persistSession: false } }
);

/** Garde-fou de confort par défaut ; la vidéo demande un plafond plus haut. */
const DEFAULT_MAX_BYTES = 10 * 1024 * 1024; // 10 Mo

/**
 * Types imposés selon l'extension.
 *
 * Sous Windows, le navigateur ne connaît pas `.vtt` et envoie un type vide :
 * Supabase servirait alors les sous-titres en binaire et le lecteur vidéo les
 * ignorerait sans afficher d'erreur. On ne fait donc pas confiance à
 * `file.type` pour ces extensions.
 */
const FORCED_TYPES: Record<string, string> = {
  vtt: "text/vtt",
  mp4: "video/mp4",
};

/** Plus grand côté conservé lors de la conversion (px) */
const MAX_EDGE = 2560;
const WEBP_QUALITY = 0.86;

/**
 * Convertit une photo JPEG ou PNG en WebP, réduite à 2560 px de côté au plus,
 * directement dans le navigateur. Une photo de téléphone de 8 Mo passe
 * souvent sous 600 Ko, sans perte visible. Le fichier d'origine est gardé si
 * la conversion échoue ou ne fait rien gagner. Le site produit ensuite les
 * tailles adaptées (AVIF, WebP) via l'optimiseur d'images.
 */
async function compressImage(file: File): Promise<File> {
  if (!/^image\/(jpeg|png)$/.test(file.type) || typeof createImageBitmap !== "function") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", WEBP_QUALITY));
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.(jpe?g|png)$/i, ".webp"), { type: "image/webp" });
  } catch {
    return file;
  }
}

/**
 * Upload un fichier DIRECTEMENT du navigateur vers Supabase Storage,
 * via une URL signée obtenue côté serveur. Aucune limite de taille serveur.
 * @returns le chemin stocké dans le bucket "media".
 */
export async function uploadToMedia(
  file: File,
  folder: string,
  fixedPath?: string,
  maxBytes: number = DEFAULT_MAX_BYTES
): Promise<string> {
  // Les chemins imposés (photo de profil) gardent leur extension d'origine
  if (!fixedPath) file = await compressImage(file);

  if (file.size > maxBytes) {
    const mo = Math.round(maxBytes / 1024 / 1024);
    throw new Error(`Fichier trop volumineux (${mo} Mo maximum).`);
  }

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const contentType = FORCED_TYPES[ext] ?? (file.type || undefined);

  const { path, token } = await createSignedUpload(folder, file.name, fixedPath);

  const { error } = await supabaseBrowser.storage
    .from("media")
    .uploadToSignedUrl(path, token, file, { contentType, upsert: true });

  if (error) throw error;
  return path;
}
