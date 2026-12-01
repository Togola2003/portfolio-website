import { test } from "node:test";
import assert from "node:assert/strict";
import { missingTranslations, parseCaseFields } from "./case-fields.ts";

function form(entries: [string, string][]) {
  const fd = new FormData();
  for (const [k, v] of entries) fd.append(k, v);
  return fd;
}

test("les champs valides sont lus et partagés entre les deux langues", () => {
  const r = parseCaseFields(
    form([
      ["kind", "team"],
      ["teamSize", "4"],
      ["domains", "robotique"],
      ["domains", "mecanique"],
      ["resultStatus", "simulation"],
      ["loopVideo", "projects/1791-cycle.mp4"],
      ["repo", "https://github.com/Togola2003/lidarlab-slam-2d"],
      ["fr_role", "Conception mécanique complète"],
      ["fr_dec1_title", "Préhenseur souple"],
      ["fr_dec1_text", "Pas de capteur de force."],
      ["fr_dec2_title", ""],
      ["en_role", "Full mechanical design"],
    ])
  );
  assert.equal(r.fr.kind, "team");
  assert.equal(r.en.teamSize, 4);
  assert.deepEqual(r.fr.domains, ["robotique", "mecanique"]);
  assert.equal(r.en.resultStatus, "simulation");
  assert.equal(r.fr.loopVideo, "projects/1791-cycle.mp4");
  assert.equal(r.en.repo, "https://github.com/Togola2003/lidarlab-slam-2d");
  assert.deepEqual(r.fr.decisions, [{ title: "Préhenseur souple", text: "Pas de capteur de force." }]);
  assert.equal(r.en.role, "Full mechanical design");
});

test("les valeurs inattendues sont neutralisées", () => {
  const r = parseCaseFields(
    form([
      ["kind", "admin"],
      ["teamSize", "-3"],
      ["domains", "<script>"],
      ["resultStatus", "faux"],
      ["loopVideo", "../secrets/../x.mp4"],
      ["repo", "javascript:alert(1)//github.com/a/b"],
    ])
  );
  assert.equal(r.fr.kind, "");
  assert.equal(r.fr.teamSize, 0);
  assert.deepEqual(r.fr.domains, []);
  assert.equal(r.fr.resultStatus, "reel");
  assert.equal(r.fr.loopVideo, "");
  assert.equal(r.fr.repo, "");
});

test("une traduction manquante est signalée seulement si le français existe", () => {
  assert.deepEqual(
    missingTranslations({ title: "Bras", role: "", bullets: ["a"] }, { title: "", bullets: [] }, ["title", "role", "bullets"]),
    ["title", "bullets"]
  );
});
