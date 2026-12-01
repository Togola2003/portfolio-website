/**
 * Garde-fou de lisibilité : chaque couleur de texte de la V2 doit atteindre
 * le niveau AA (4,5:1) sur chacun des fonds où elle peut apparaître.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { contrast, grade, PALETTE } from "./contrast.ts";

const BACKGROUNDS = [PALETTE.night, PALETTE.nightDeep, PALETTE.panel, PALETTE.panelHi];
const TEXTS = [PALETTE.fg, PALETTE.fg2, PALETTE.fg3, PALETTE.signal, PALETTE.live];

test("le calcul de contraste donne 21:1 entre noir et blanc", () => {
  assert.equal(Math.round(contrast("#000000", "#ffffff")), 21);
  assert.equal(grade(4.5), "AA");
  assert.equal(grade(4.49), "échec");
});

test("tous les textes atteignent AA sur tous les fonds V2", () => {
  for (const bg of BACKGROUNDS) {
    for (const fg of TEXTS) {
      const r = contrast(fg, bg);
      assert.ok(r >= 4.5, `${fg} sur ${bg} : ${r.toFixed(2)}:1`);
    }
  }
});

test("le texte du bouton principal est lisible sur le cyan", () => {
  assert.ok(contrast(PALETTE.signalInk, PALETTE.signal) >= 7);
});
