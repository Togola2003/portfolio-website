"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { ARM, COLORS, IDLE, STATION } from "./constants";
import { createArmController, restJoints, stationPart, type ArmMode } from "./controller";
import {
  angleArc,
  capsule,
  computeLayout,
  fmtAngle,
  fmtCoord,
  geometryFor,
  type SceneLayout,
} from "./geometry";
import { deg, forward, type Vec } from "./kinematics";
import styles from "./scene.module.css";

export interface ArmLabels {
  modes: Record<ArmMode, string>;
  limit: string;
  stations: [string, string];
}

interface Props {
  /** Zone de travail : le bras y est dessiné et n'en sort jamais */
  hostRef: RefObject<HTMLElement | null>;
  reduced: boolean;
  labels: ArmLabels;
}

/** Nœuds SVG mis à jour à chaque image, hors du cycle de rendu React */
interface Nodes {
  shoulder: SVGGElement | null;
  elbow: SVGGElement | null;
  wrist: SVGGElement | null;
  fingerA: SVGGElement | null;
  fingerB: SVGGElement | null;
  part: SVGGElement | null;
  arc: SVGPathElement | null;
  t1: SVGTextElement | null;
  t2: SVGTextElement | null;
  t3: SVGTextElement | null;
  tcp: SVGTextElement | null;
  mode: SVGTextElement | null;
}

const emptyNodes = (): Nodes => ({
  shoulder: null,
  elbow: null,
  wrist: null,
  fingerA: null,
  fingerB: null,
  part: null,
  arc: null,
  t1: null,
  t2: null,
  t3: null,
  tcp: null,
  mode: null,
});

/** N'écrit dans le DOM que si la valeur a changé */
function setText(el: SVGTextElement | null, value: string) {
  if (el && el.textContent !== value) el.textContent = value;
}

/**
 * Le bras en fil de fer, dessiné en SVG dans sa zone de travail.
 *
 * Il enchaîne son cycle de prise et de dépose. Quand une souris entre dans
 * la zone, la pince la suit ; dès qu'elle en sort, le cycle reprend. Au
 * toucher, rien ne change : faire défiler la page ne déplace jamais le bras.
 *
 * Le SVG ne capte aucun clic, et la boucle d'animation ne tourne que si la
 * zone est visible et l'onglet actif.
 */
export function ArmCanvas({ hostRef, reduced, labels }: Props) {
  const uid = useId().replace(/:/g, "");
  const [layout, setLayout] = useState<SceneLayout | null>(null);
  const layoutRef = useRef<SceneLayout | null>(null);
  const nodes = useRef<Nodes>(emptyNodes());

  // ── Mise en page : recalculée seulement quand la taille change ──
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const measure = () => {
      const r = host.getBoundingClientRect();
      const next = computeLayout(r, r);
      layoutRef.current = next;
      setLayout(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    return () => ro.disconnect();
  }, [hostRef]);

  // ── Boucle d'animation ──
  useEffect(() => {
    const host = hostRef.current;
    if (!host || reduced) return;

    const controller = createArmController();
    let pointer: Vec | null = null; // repère de la zone (px)
    let raf = 0;
    let last = 0;
    let onScreen = true;

    const onPointer = (e: PointerEvent) => {
      // Souris et stylet seulement : un doigt qui fait défiler la page
      // ne doit jamais entraîner le bras.
      if (e.pointerType === "touch") return;
      const r = host.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onLeave = () => {
      pointer = null;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const l = layoutRef.current;
      const n = nodes.current;
      if (!l) return;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
      last = now;

      const pose = controller.update(dt, l.s, {
        pointer: pointer ? { x: pointer.x - l.sx, y: l.sy - pointer.y } : null,
        now,
      });

      const { q1, q2, q3 } = pose.joints;
      n.shoulder?.setAttribute("transform", `translate(${l.sx} ${l.sy}) rotate(${-deg(q1)})`);
      n.elbow?.setAttribute("transform", `translate(${ARM.l1 * l.s} 0) rotate(${-deg(q2)})`);
      n.wrist?.setAttribute("transform", `translate(${ARM.l2 * l.s} 0) rotate(${-deg(q3)})`);

      const o = (0.18 + 0.62 * pose.open) * ARM.linkWidth * l.s;
      n.fingerA?.setAttribute("transform", `translate(0 ${-o})`);
      n.fingerB?.setAttribute("transform", `translate(0 ${o})`);

      n.part?.setAttribute("transform", `translate(${l.sx + pose.part.x} ${l.sy - pose.part.y})`);
      n.arc?.setAttribute("d", angleArc(l.sx, l.sy, 0.11 * l.s, q1));

      // Annotations des angles, à côté de chaque articulation, sans sortir de la zone
      const gap = 0.05 * l.s;
      const maxX = l.width - 78;
      n.t2?.setAttribute("x", String(Math.min(maxX, l.sx + pose.elbow.x + gap)));
      n.t2?.setAttribute("y", String(l.sy - pose.elbow.y - gap * 0.4));
      n.t3?.setAttribute("x", String(Math.min(maxX, l.sx + pose.wrist.x + gap)));
      n.t3?.setAttribute("y", String(l.sy - pose.wrist.y - gap * 0.4));
      setText(n.t1, `θ1 ${fmtAngle(q1)}${pose.limited.q1 ? ` ${labels.limit}` : ""}`);
      setText(n.t2, `θ2 ${fmtAngle(q2)}${pose.limited.q2 ? ` ${labels.limit}` : ""}`);
      setText(n.t3, `θ3 ${fmtAngle(q3)}${pose.limited.q3 ? ` ${labels.limit}` : ""}`);

      setText(n.tcp, `TCP  X ${fmtCoord(pose.tip.x)}  Y ${fmtCoord(pose.tip.y)}  PX`);
      setText(n.mode, labels.modes[pose.mode]);
    };

    const start = () => {
      if (!raf && onScreen && !document.hidden) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) start();
      else stop();
    });
    io.observe(host);

    host.addEventListener("pointermove", onPointer, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      io.disconnect();
      host.removeEventListener("pointermove", onPointer);
      host.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [hostRef, reduced, labels]);

  if (!layout) return null;

  const { s, sx, sy, footY, mount } = layout;
  const w = ARM.linkWidth * s;
  const l1 = ARM.l1 * s;
  const l2 = ARM.l2 * s;
  const l3 = ARM.l3 * s;
  const palm = l3 * 0.42;

  // Pose initiale : celle de repos, aussi utilisée en mouvement réduit
  const rest = restJoints();
  const restFk = forward(geometryFor(s), rest);
  const restPart = stationPart(s, 0);

  const stroke = { fill: COLORS.fill, stroke: COLORS.line, strokeWidth: 1.4 };
  const trace = (delay: number) => ({
    className: styles.trace,
    pathLength: 1,
    style: { animationDelay: `${delay}ms` },
  });
  const corner = 14;
  const marks = [
    [mount.x, mount.y, 1, 1],
    [mount.x + mount.w, mount.y, -1, 1],
    [mount.x, mount.y + mount.h, 1, -1],
    [mount.x + mount.w, mount.y + mount.h, -1, -1],
  ] as const;
  const padH = STATION.height * s;
  const padW = STATION.width * s;
  const part = STATION.part * s;

  return (
    <svg
      className={`${styles.overlay} pointer-events-none absolute inset-0 h-full w-full`}
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      aria-hidden="true"
      data-reduced={reduced ? "true" : "false"}
    >
      <defs>
        <pattern id={`hatch-${uid}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="7" stroke={COLORS.lineFaint} strokeWidth="1.2" />
        </pattern>
      </defs>

      {/* Repères de cadrage de la zone de travail, comme sur un plan */}
      {marks.map(([x, y, dx, dy], i) => (
        <path
          key={i}
          d={`M${x},${y + dy * corner} V${y} H${x + dx * corner}`}
          fill="none"
          stroke={COLORS.lineSoft}
          strokeWidth="1"
          {...trace(80 * i)}
        />
      ))}

      {/* Sol et socle */}
      <line x1={sx - 0.36 * s} y1={footY} x2={sx + 0.36 * s} y2={footY} stroke={COLORS.lineSoft} strokeWidth="1" {...trace(120)} />
      <rect x={sx - 0.36 * s} y={footY} width={0.72 * s} height={0.035 * s} fill={`url(#hatch-${uid})`} className={styles.fade} />
      <path
        d={`M${sx - 0.11 * s},${footY} L${sx - 0.06 * s},${sy + 0.02 * s} H${sx + 0.06 * s} L${sx + 0.11 * s},${footY} Z`}
        {...stroke}
        {...trace(180)}
      />

      {/* Les deux postes entre lesquels le bras déplace la pièce */}
      {[0, 1].map((i) => {
        const cx = sx + IDLE.stations[i] * s;
        const top = footY - padH;
        return (
          <g key={i}>
            <rect x={cx - padW / 2} y={top} width={padW} height={padH} rx={padH / 2} {...stroke} strokeWidth={1} {...trace(260 + i * 90)} />
            {[-0.32, 0, 0.32].map((k) => (
              <circle key={k} cx={cx + k * padW} cy={top + padH / 2} r={padH * 0.26} fill="none" stroke={COLORS.lineSoft} strokeWidth="1" className={styles.fade} />
            ))}
            <text x={cx} y={footY + 0.075 * s} textAnchor="middle" className={`${styles.mono} ${styles.fade}`} fill={COLORS.ink3}>
              {labels.stations[i]}
            </text>
          </g>
        );
      })}

      {/* Pièce transportée */}
      <g ref={(el) => { nodes.current.part = el; }} transform={`translate(${sx + restPart.x} ${sy - restPart.y})`} className={styles.fade}>
        <rect x={-part / 2} y={-part / 2} width={part} height={part} rx="2" fill={COLORS.fill} stroke={COLORS.ink2} strokeWidth="1.2" />
        <path d={`M${-part / 2},${-part / 2} L${part / 2},${part / 2} M${part / 2},${-part / 2} L${-part / 2},${part / 2}`} stroke={COLORS.ink3} strokeWidth="0.8" />
      </g>

      {/* Bras : chaîne de repères imbriqués, épaule → coude → poignet */}
      <g ref={(el) => { nodes.current.shoulder = el; }} transform={`translate(${sx} ${sy}) rotate(${-deg(rest.q1)})`}>
        <path d={capsule(l1, w)} {...stroke} {...trace(320)} />
        <line x1={0} y1={0} x2={l1} y2={0} stroke={COLORS.lineFaint} strokeDasharray="10 4 2 4" />
        <g ref={(el) => { nodes.current.elbow = el; }} transform={`translate(${l1} 0) rotate(${-deg(rest.q2)})`}>
          <path d={capsule(l2, w * 0.86)} {...stroke} {...trace(460)} />
          <line x1={0} y1={0} x2={l2} y2={0} stroke={COLORS.lineFaint} strokeDasharray="10 4 2 4" />
          <g ref={(el) => { nodes.current.wrist = el; }} transform={`translate(${l2} 0) rotate(${-deg(rest.q3)})`}>
            <rect x={0} y={-w * 0.6} width={palm} height={w * 1.2} rx={w * 0.2} {...stroke} {...trace(600)} />
            <line x1={palm} y1={-w * 1.05} x2={palm} y2={w * 1.05} stroke={COLORS.line} strokeWidth="1.4" {...trace(640)} />
            <g ref={(el) => { nodes.current.fingerA = el; }} transform={`translate(0 ${-w * 0.6})`}>
              <path d={`M${palm},-1.5 H${l3} V3.5`} fill="none" stroke={COLORS.line} strokeWidth="1.6" strokeLinejoin="round" {...trace(700)} />
            </g>
            <g ref={(el) => { nodes.current.fingerB = el; }} transform={`translate(0 ${w * 0.6})`}>
              <path d={`M${palm},1.5 H${l3} V-3.5`} fill="none" stroke={COLORS.line} strokeWidth="1.6" strokeLinejoin="round" {...trace(700)} />
            </g>
            <circle r={w * 0.42} {...stroke} {...trace(560)} />
            <circle r={1.6} fill={COLORS.line} />
          </g>
          <circle r={w * 0.5} {...stroke} {...trace(420)} />
          <circle r={2} fill={COLORS.line} />
        </g>
        <circle r={w * 0.62} {...stroke} {...trace(280)} />
        <circle r={2.4} fill={COLORS.line} />
      </g>

      {/* Cotation de θ1 : horizontale de référence et arc */}
      <line x1={sx} y1={sy} x2={sx + 0.16 * s} y2={sy} stroke={COLORS.lineSoft} strokeDasharray="3 3" className={styles.fade} />
      <path ref={(el) => { nodes.current.arc = el; }} d={angleArc(sx, sy, 0.11 * s, rest.q1)} fill="none" stroke={COLORS.lineSoft} strokeWidth="1" className={styles.fade} />

      <g className={`${styles.mono} ${styles.fade}`} fill={COLORS.ink2}>
        <text ref={(el) => { nodes.current.t1 = el; }} x={sx + 0.13 * s} y={sy + 0.05 * s}>
          {`θ1 ${fmtAngle(rest.q1)}`}
        </text>
        <text ref={(el) => { nodes.current.t2 = el; }} x={sx + restFk.elbow.x + 0.05 * s} y={sy - restFk.elbow.y}>
          {`θ2 ${fmtAngle(rest.q2)}`}
        </text>
        <text ref={(el) => { nodes.current.t3 = el; }} x={sx + restFk.wrist.x + 0.05 * s} y={sy - restFk.wrist.y}>
          {`θ3 ${fmtAngle(rest.q3)}`}
        </text>
      </g>

      {/* Télémétrie, dans les coins de la zone */}
      <g className={`${styles.mono} ${styles.fade}`} fill={COLORS.ink3}>
        <text x={mount.x + 20} y={mount.y + 24}>
          MGI · RRR · 3 DDL
        </text>
        <text ref={(el) => { nodes.current.mode = el; }} x={mount.x + mount.w - 20} y={mount.y + 24} textAnchor="end" fill={COLORS.line}>
          {labels.modes.cycle}
        </text>
        <text ref={(el) => { nodes.current.tcp = el; }} x={mount.x + 20} y={mount.y + 42}>
          {`TCP  X ${fmtCoord(restFk.tip.x)}  Y ${fmtCoord(restFk.tip.y)}  PX`}
        </text>
      </g>
    </svg>
  );
}
