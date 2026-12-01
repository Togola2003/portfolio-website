import type { ReactNode } from "react";
import type { Metadata } from "next";
import "../globals.css";
import { fontVariables } from "../fonts";

/**
 * Gabarit racine de l'administration, séparé de celui du site public pour
 * que chaque page publique déclare sa propre langue (`<html lang>`).
 * L'administration n'est jamais indexée.
 */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
