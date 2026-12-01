/**
 * Captures de validation de fin de phase, en 1440 px et en 390 px.
 *
 *   node scripts/capture.mjs <url de base> <dossier de sortie> <chemin> [chemin…]
 *   ex. : node scripts/capture.mjs http://localhost:3000 captures/phase-0 /fr /lab/bras
 *
 * Utilise le navigateur Edge déjà installé sur la machine (playwright-core
 * ne télécharge aucun navigateur). Pour chaque page : une capture de
 * l'écran d'accueil (animations en cours), puis une capture pleine page dans
 * son état final (mouvement réduit).
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";

const [base, outDir, ...paths] = process.argv.slice(2);
if (!base || !outDir || paths.length === 0) {
  console.error("Usage : node scripts/capture.mjs <url> <dossier> <chemin> [chemin…]");
  process.exit(1);
}

const VIEWPORTS = [
  { name: "1440", viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1 },
  { name: "390", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
];

const slug = (p) => p.replace(/^\/+|\/+$/g, "").replace(/[^\w-]+/g, "_") || "racine";
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ channel: "msedge", headless: true });

try {
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext(vp);
    const page = await context.newPage();
    for (const p of paths) {
      await page.goto(new URL(p, base).href, { waitUntil: "networkidle" });
      await pause(2500);
      const file = path.join(outDir, `${slug(p)}-${vp.name}`);
      await page.screenshot({ path: `${file}.png` });

      // Pleine page : état final, sans animation en cours. Le mode « mouvement
      // réduit » affiche chaque élément à sa place définitive.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.reload({ waitUntil: "networkidle" });
      await pause(800);
      await page.screenshot({ path: `${file}-full.png`, fullPage: true });
      await page.emulateMedia({ reducedMotion: null });
      console.log(`✓ ${file}`);
    }
    await context.close();
  }
} finally {
  await browser.close();
}
