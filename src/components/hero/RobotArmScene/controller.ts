/**
 * Commande du bras : choisit une consigne, résout le modèle inverse et
 * asservit les articulations. Aucune dépendance au DOM ni à React.
 *
 * Deux modes :
 *  1. « cycle » (par défaut) : le bras déplace une pièce d'un poste à
 *     l'autre, comme le vrai bras entre ses deux convoyeurs ;
 *  2. « suivi » : quand la souris entre dans sa zone de travail, le bout de
 *     la pince la suit. Hors de cette zone, il reprend son cycle.
 */
import { ARM, IDLE, STATION } from "./constants";
import { geometryFor, LIMITS } from "./geometry";
import {
  approach,
  forward,
  inverse,
  lerpAngle,
  rad,
  type ElbowConfig,
  type InverseResult,
  type Joints,
  type Vec,
} from "./kinematics";

export type ArmMode = "track" | "cycle";

export interface ArmInputs {
  /** Position de la souris dans la zone de travail, repère de l'épaule (px), ou null */
  pointer: Vec | null;
  /** Horodatage (ms) */
  now: number;
}

export interface ArmPose {
  mode: ArmMode;
  joints: Joints;
  /** Ouverture de la pince, de 0 (fermée) à 1 (ouverte) */
  open: number;
  elbow: Vec;
  wrist: Vec;
  tip: Vec;
  limited: InverseResult["limited"];
  /** Centre de la pièce transportée */
  part: Vec;
  holding: boolean;
}

const DOWN = -Math.PI / 2;
/** Recul du point de saisie par rapport au bout des doigts (fraction de s) */
const GRASP_DEPTH = 0.04;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t: number) => t * t * (3 - 2 * t);
const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

export function restJoints(): Joints {
  return { q1: rad(ARM.restPose.q1), q2: rad(ARM.restPose.q2), q3: rad(ARM.restPose.q3) };
}

/** Hauteur du centre de la pièce posée sur un poste (repère de l'épaule) */
function partRestY(s: number): number {
  return (-ARM.columnHeight + STATION.height + STATION.part / 2) * s;
}

export function stationPart(s: number, station: 0 | 1): Vec {
  return { x: IDLE.stations[station] * s, y: partRestY(s) };
}

/**
 * Orientation de la pince en mode suivi : verticale près du sol pour
 * « prendre », pointée vers le curseur quand il monte au-dessus de l'épaule.
 */
function trackingPhi(t: Vec, s: number): number {
  const k = smooth(clamp01((t.y + 0.05 * s) / (0.55 * s)));
  return lerpAngle(DOWN, Math.atan2(t.y, t.x), k);
}

/** Le bras ne descend ni sous ses postes, ni à travers son propre socle */
function keepAboveFloor(t: Vec, s: number): Vec {
  const nearBase = Math.abs(t.x) < 0.34 * s;
  const floor = (nearBase ? -ARM.columnHeight + 0.07 : -ARM.columnHeight + STATION.height + 0.02) * s;
  return t.y < floor ? { x: t.x, y: floor } : t;
}

interface CycleStep {
  target: Vec;
  open: number;
  /** Étape de prise ou de dépose : on marque une pause sur place */
  pause?: "grip" | "release";
}

export function createArmController() {
  let q = restJoints();
  let open = 1;
  let elbow: ElbowConfig = -1;
  let holding = false;
  let restStation: 0 | 1 = 0;

  // Cycle automatique
  let from: 0 | 1 = 0;
  let step = 0;
  let stepStart = 0;
  let arrivedAt: number | null = null;
  let lastMode: ArmMode | null = null;

  function cycleSteps(s: number): CycleStep[] {
    const to: 0 | 1 = from === 0 ? 1 : 0;
    const a = stationPart(s, from);
    const b = stationPart(s, to);
    const up = IDLE.clearance * s;
    const grasp = GRASP_DEPTH * s;
    return [
      { target: { x: a.x, y: a.y + up }, open: 1 },
      { target: { x: a.x, y: a.y - grasp }, open: 1 },
      { target: { x: a.x, y: a.y - grasp }, open: 0, pause: "grip" },
      { target: { x: a.x, y: a.y + up }, open: 0 },
      { target: { x: b.x, y: b.y + up }, open: 0 },
      { target: { x: b.x, y: b.y - grasp }, open: 0 },
      { target: { x: b.x, y: b.y - grasp }, open: 1, pause: "release" },
      { target: { x: b.x, y: b.y + up }, open: 1 },
    ];
  }

  function advanceCycle(tip: Vec, current: CycleStep, now: number, count: number) {
    const arrived = dist(tip, current.target) < IDLE.arriveTolerance;
    const timedOut = now - stepStart > IDLE.stepTimeoutMs;
    if (!arrived && !timedOut) return;

    if (current.pause) {
      arrivedAt ??= now;
      if (now - arrivedAt < IDLE.gripPauseMs && !timedOut) return;
      if (current.pause === "grip") holding = true;
      if (current.pause === "release") {
        holding = false;
        restStation = from === 0 ? 1 : 0;
      }
    }

    arrivedAt = null;
    stepStart = now;
    step += 1;
    if (step >= count) {
      step = 0;
      from = from === 0 ? 1 : 0;
    }
  }

  function update(dt: number, s: number, input: ArmInputs): ArmPose {
    const g = geometryFor(s);

    let mode: ArmMode;
    let target: Vec;
    let phi = DOWN;
    let openTarget: number;
    let steps: CycleStep[] | null = null;

    if (input.pointer) {
      mode = "track";
      target = keepAboveFloor(input.pointer, s);
      phi = trackingPhi(target, s);
      openTarget = holding ? 0 : 1;
    } else {
      mode = "cycle";
      steps = cycleSteps(s);
      // Reprise du cycle : le chronomètre de l'étape repart de zéro
      if (lastMode !== "cycle") {
        stepStart = input.now;
        arrivedAt = null;
      }
      target = steps[step].target;
      openTarget = steps[step].open;
    }
    lastMode = mode;

    // Configuration du coude, avec hystérésis pour éviter les bascules
    const wx = target.x - g.l3 * Math.cos(phi);
    if (wx < -ARM.elbowSwitch * s) elbow = 1;
    else if (wx > ARM.elbowSwitch * s) elbow = -1;

    const ik = inverse(g, target, phi, elbow, LIMITS);
    q = {
      q1: approach(q.q1, ik.joints.q1, ARM.stiffness, ARM.maxJointSpeed, dt),
      q2: approach(q.q2, ik.joints.q2, ARM.stiffness, ARM.maxJointSpeed, dt),
      q3: approach(q.q3, ik.joints.q3, ARM.stiffness, ARM.maxJointSpeed, dt),
    };
    open = approach(open, openTarget, 14, 6, dt);

    const fk = forward(g, q);
    if (steps) advanceCycle(fk.tip, steps[step], input.now, steps.length);

    // Une pièce tenue reste entre les doigts : on recule depuis le bout de la pince
    const back = GRASP_DEPTH * s;
    const part = holding
      ? { x: fk.tip.x - back * Math.cos(fk.phi), y: fk.tip.y - back * Math.sin(fk.phi) }
      : stationPart(s, restStation);

    return {
      mode,
      joints: q,
      open,
      elbow: fk.elbow,
      wrist: fk.wrist,
      tip: fk.tip,
      limited: ik.limited,
      part,
      holding,
    };
  }

  return { update };
}
