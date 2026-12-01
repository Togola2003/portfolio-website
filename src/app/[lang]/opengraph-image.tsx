import { ImageResponse } from "next/og";
import type { Lang } from "@/content/types";
import { getAssets, getContent } from "@/content/getContent";

/**
 * Image de partage (LinkedIn, messageries), générée pour chaque langue à
 * partir du vrai contenu : photo, nom, accroche, statut et ligne cyan.
 * Toujours à jour, sans fichier à gérer. 1200 × 630, le format attendu
 * par LinkedIn et Open Graph.
 */
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "N'golo dit Ladji Togola · Portfolio";

/** Une image par langue, générée au build puis régénérée avec le contenu */
export function generateStaticParams(): { lang: Lang }[] {
  return [{ lang: "fr" }, { lang: "en" }];
}

export default async function OpenGraphImage(props: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await props.params;
  const lang: Lang = raw === "en" ? "en" : "fr";
  const [c, { photoUrl }] = await Promise.all([getContent(lang), getAssets()]);
  const photo = photoUrl.startsWith("http") ? photoUrl : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#0b1a2e",
          color: "#f5f7fa",
          fontFamily: "sans-serif",
          position: "relative",
          padding: 64,
        }}
      >
        {/* Grille technique très légère */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            backgroundImage:
              "linear-gradient(rgba(34,211,238,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.07) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        <div style={{ position: "absolute", left: 64, top: 0, width: 220, height: 4, background: "#22d3ee", display: "flex" }} />

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1, paddingRight: 48 }}>
          <div style={{ display: "flex", fontSize: 20, letterSpacing: 4, color: "#9fb3c8", textTransform: "uppercase" }}>
            {lang === "fr" ? "Élève-ingénieur mécatronique · EIGSI" : "Mechatronics engineering student · EIGSI"}
          </div>
          <div style={{ display: "flex", marginTop: 24, fontSize: 68, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2 }}>
            {c.meta.name}
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 24, fontSize: 32, lineHeight: 1.25 }}>
            <span style={{ display: "flex", color: "#f5f7fa" }}>{c.home.hook[0]}</span>
            <span style={{ display: "flex", color: "#9fb3c8" }}>{c.home.hook[1]}</span>
          </div>
          {c.status.available && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                marginTop: 36,
                padding: "12px 22px",
                borderRadius: 999,
                border: "2px solid rgba(74,222,128,0.45)",
                background: "rgba(74,222,128,0.10)",
                fontSize: 22,
                alignSelf: "flex-start",
              }}
            >
              <div style={{ display: "flex", width: 14, height: 14, borderRadius: 999, background: "#4ade80", marginRight: 14 }} />
              <span style={{ display: "flex", color: "#4ade80", fontWeight: 700, marginRight: 10 }}>
                {lang === "fr" ? "Disponible" : "Available"}
              </span>
              <span style={{ display: "flex", color: "#c9d6e3" }}>· {c.status.short}</span>
            </div>
          )}
        </div>

        {photo && (
          <div style={{ display: "flex", position: "relative", width: 380, height: 475, alignSelf: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo}
              alt=""
              width={380}
              height={475}
              style={{ width: 380, height: 475, objectFit: "cover", borderRadius: 32, border: "2px solid rgba(255,255,255,0.12)" }}
            />
            {/* Équerres de plan aux quatre coins */}
            <div style={{ position: "absolute", left: -14, top: -14, width: 26, height: 26, borderLeft: "3px solid #22d3ee", borderTop: "3px solid #22d3ee", display: "flex" }} />
            <div style={{ position: "absolute", right: -14, top: -14, width: 26, height: 26, borderRight: "3px solid #22d3ee", borderTop: "3px solid #22d3ee", display: "flex" }} />
            <div style={{ position: "absolute", left: -14, bottom: -14, width: 26, height: 26, borderLeft: "3px solid #22d3ee", borderBottom: "3px solid #22d3ee", display: "flex" }} />
            <div style={{ position: "absolute", right: -14, bottom: -14, width: 26, height: 26, borderRight: "3px solid #22d3ee", borderBottom: "3px solid #22d3ee", display: "flex" }} />
          </div>
        )}
      </div>
    ),
    size
  );
}
