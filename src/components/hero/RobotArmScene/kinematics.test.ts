/**
 * Tests du modèle géométrique : `npm test` (exécuteur intégré à Node).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  approach,
  forward,
  inverse,
  rad,
  wrap,
  wrapShoulder,
  type ArmGeometry,
  type JointLimits,
} from "./kinematics.ts";

const G: ArmGeometry = { l1: 160, l2: 136, l3: 52 };
const FREE: JointLimits = {
  q1: [-Math.PI, Math.PI * 1.5],
  q2: [-Math.PI, Math.PI],
  q3: [-Math.PI, Math.PI],
};
const close = (a: number, b: number, eps = 1e-6) =>
  assert.ok(Math.abs(a - b) < eps, `${a} ≠ ${b}`);

test("le modèle inverse retrouve la cible quand elle est atteignable", () => {
  const targets = [
    { x: 120, y: 80 },
    { x: -150, y: -40 },
    { x: 60, y: -120 },
    { x: -40, y: 200 },
  ];
  for (const t of targets) {
    for (const phi of [rad(-90), rad(0), rad(35)]) {
      for (const elbow of [1, -1] as const) {
        const r = inverse(G, t, phi, elbow, FREE);
        assert.equal(r.reachable, true);
        const f = forward(G, r.joints);
        close(f.tip.x, t.x);
        close(f.tip.y, t.y);
        close(wrap(f.phi - phi), 0);
      }
    }
  }
});

test("les deux configurations du coude donnent deux postures différentes", () => {
  const t = { x: 150, y: 20 };
  const up = inverse(G, t, rad(-90), -1, FREE);
  const down = inverse(G, t, rad(-90), 1, FREE);
  assert.ok(forward(G, up.joints).elbow.y > forward(G, down.joints).elbow.y);
});

test("une cible hors de portée étire le bras dans sa direction", () => {
  const far = { x: 2000, y: 0 };
  const r = inverse(G, far, 0, -1, FREE);
  assert.equal(r.reachable, false);
  const f = forward(G, r.joints);
  close(f.tip.y, 0, 1e-3);
  close(f.tip.x, G.l1 + G.l2 + G.l3, 1e-3);
});

test("une cible confondue avec l'épaule ne produit jamais NaN", () => {
  const r = inverse(G, { x: 0, y: 0 }, rad(-90), 1, FREE);
  for (const q of Object.values(r.joints)) assert.ok(Number.isFinite(q));
});

test("les butées articulaires sont respectées et signalées", () => {
  const limits: JointLimits = {
    q1: [rad(-20), rad(200)],
    q2: [rad(-60), rad(60)],
    q3: [rad(-150), rad(150)],
  };
  const r = inverse(G, { x: 30, y: 10 }, rad(-90), -1, limits);
  assert.ok(r.joints.q2 >= limits.q2[0] && r.joints.q2 <= limits.q2[1]);
  assert.equal(r.limited.q2, true);
});

test("wrapShoulder évite la discontinuité vers le haut", () => {
  close(wrapShoulder(rad(190)), rad(190));
  close(wrapShoulder(rad(-170)), rad(190));
  close(wrapShoulder(rad(-30)), rad(-30));
});

test("approach plafonne la vitesse et converge", () => {
  const one = approach(0, 10, 1000, 2, 0.1);
  close(one, 0.2);
  let q = 0;
  for (let i = 0; i < 400; i++) q = approach(q, 1, 9, 5, 1 / 60);
  close(q, 1, 1e-3);
});
