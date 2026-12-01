import { Geist, Geist_Mono } from "next/font/google";

/**
 * Polices de la V2 : Geist (titres et texte) et Geist Mono (labels
 * techniques). Téléchargées au moment du build et servies par le site :
 * aucune requête vers Google côté visiteur. Partagées par les deux
 * gabarits racines (site public et administration).
 */
export const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
export const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

export const fontVariables = `${geist.variable} ${geistMono.variable}`;
