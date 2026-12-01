import { test } from "node:test";
import assert from "node:assert/strict";
import { domainsOf, parseBullets, slugify } from "./realisation-utils.ts";

test("slugify produit une adresse lisible et stable", () => {
  assert.equal(slugify("Stagiaire Maintenance Industrielle · SATMA SUARL"), "stagiaire-maintenance-industrielle-satma-suarl");
  assert.equal(slugify("  Étudiant-Entrepreneur - Projet VOLTIFY "), "etudiant-entrepreneur-projet-voltify");
});

test("les domaines sont déduits des étiquettes, sans doublon, dans l'ordre fixe", () => {
  assert.deepEqual(domainsOf(["Robotique", "Mécanique", "CAO", "Embarqué"]), ["robotique", "mecanique", "embarque"]);
  assert.deepEqual(domainsOf(["Contrôle qualité", "Simulation"]), ["simulation", "industrie"]);
  assert.deepEqual(domainsOf(["Inconnu"]), []);
});

test("les points préfixés alimentent leurs sections, les autres restent des points", () => {
  const p = parseBullets([
    "Problème : saisir des pièces sans les abîmer.",
    "Conception sous CATIA",
    "Ce que j'en retiens : le problème a été déplacé dans la matière.",
    "Solution retenue : un préhenseur souple.",
  ]);
  assert.equal(p.context, "Saisir des pièces sans les abîmer.");
  assert.equal(p.solution, "Un préhenseur souple.");
  assert.equal(p.lesson, "Le problème a été déplacé dans la matière.");
  assert.deepEqual(p.points, ["Conception sous CATIA"]);
});
