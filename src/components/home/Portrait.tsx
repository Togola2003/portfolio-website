import Image from "next/image";
import styles from "./home.module.css";

/**
 * Portrait dans un cadre de plan technique : équerres de coin tracées à
 * l'apparition et légende en monospace. La photo se remplace dans l'admin
 * (CV & photo).
 */
export function Portrait({ src, name, caption, tag }: { src: string; name: string; caption: string; tag: string }) {
  return (
    <figure className="relative mx-auto w-full max-w-[200px] sm:max-w-[300px] lg:max-w-[400px]">
      <div className="relative">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] border border-white/10 bg-night-deep">
          <Image
            src={src}
            alt={name}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(max-width: 640px) 200px, (max-width: 1024px) 300px, 400px"
            className="object-cover"
          />
        </div>
        <CornerMarks offset={12} length={18} />
      </div>
      <figcaption className="mt-5 flex justify-between gap-3 whitespace-nowrap font-mono text-[9.5px] uppercase tracking-[0.1em] text-fg-3 sm:text-[10.5px] sm:tracking-[0.16em]">
        <span>{caption}</span>
        <span className="text-signal">{tag}</span>
      </figcaption>
    </figure>
  );
}

/** Quatre équerres posées autour du cadre, à `offset` px de ses bords */
function CornerMarks({ offset, length }: { offset: number; length: number }) {
  const corners = [
    { pos: { top: -offset, left: -offset }, d: `M0,${length} V0 H${length}` },
    { pos: { top: -offset, right: -offset }, d: `M0,0 H${length} V${length}` },
    { pos: { bottom: -offset, left: -offset }, d: `M0,0 V${length} H${length}` },
    { pos: { bottom: -offset, right: -offset }, d: `M${length},0 V${length} H0` },
  ];
  return (
    <>
      {corners.map((c, i) => (
        <svg
          key={i}
          width={length}
          height={length}
          viewBox={`0 0 ${length} ${length}`}
          className="pointer-events-none absolute overflow-visible"
          style={c.pos}
          aria-hidden="true"
        >
          <path
            d={c.d}
            fill="none"
            stroke="#22d3ee"
            strokeWidth="1.5"
            pathLength={1}
            className={styles.frameMark}
            style={{ animationDelay: `${200 + i * 90}ms` }}
          />
        </svg>
      ))}
    </>
  );
}
