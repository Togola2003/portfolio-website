import { test } from "node:test";
import assert from "node:assert/strict";
import { normalize, search, type PaletteItem } from "./search.ts";

const ITEMS: PaletteItem[] = [
  { id: "home", group: "Pages", label: "Accueil", href: "/fr" },
  { id: "cv", group: "Actions", label: "Télécharger le CV", keywords: "resume pdf" },
  { id: "bras", group: "Projets", label: "Bras robotique à préhenseur adaptatif", keywords: "CATIA Arduino robotique" },
  { id: "tira", group: "Projets", label: "TIRA - Détection de défauts", keywords: "COMSOL simulation" },
  { id: "satma", group: "Expériences", label: "Stagiaire Maintenance Industrielle", hint: "SATMA SUARL" },
];

test("la normalisation retire accents et majuscules", () => {
  assert.equal(normalize("  Électronique "), "electronique");
});

test("une requête vide renvoie tous les éléments dans l'ordre", () => {
  assert.deepEqual(search(ITEMS, "").map((i) => i.id), ["home", "cv", "bras", "tira", "satma"]);
});

test("la recherche ignore les accents et trouve via les mots-clés", () => {
  assert.deepEqual(search(ITEMS, "telecharger").map((i) => i.id), ["cv"]);
  assert.deepEqual(search(ITEMS, "catia").map((i) => i.id), ["bras"]);
  assert.deepEqual(search(ITEMS, "satma").map((i) => i.id), ["satma"]);
});

test("tous les mots doivent correspondre", () => {
  assert.deepEqual(search(ITEMS, "bras comsol"), []);
});

test("un début de libellé passe avant une correspondance dans les mots-clés", () => {
  const items: PaletteItem[] = [
    { id: "a", group: "g", label: "Projet X", keywords: "robotique" },
    { id: "b", group: "g", label: "Robotique mobile" },
  ];
  assert.deepEqual(search(items, "robot").map((i) => i.id), ["b", "a"]);
});
