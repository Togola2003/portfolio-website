/**
 * Coins de visée qui se resserrent autour d'un visuel au survol ou au focus
 * de leur parent (signature 3), comme une détection en vision par
 * ordinateur. Le parent doit porter la classe `group` et `relative`.
 */
const CORNERS = [
  "left-2.5 top-2.5 border-l-[1.5px] border-t-[1.5px] -translate-x-2 -translate-y-2",
  "right-2.5 top-2.5 border-r-[1.5px] border-t-[1.5px] translate-x-2 -translate-y-2",
  "bottom-2.5 left-2.5 border-b-[1.5px] border-l-[1.5px] -translate-x-2 translate-y-2",
  "bottom-2.5 right-2.5 border-b-[1.5px] border-r-[1.5px] translate-x-2 translate-y-2",
];

export function LockCorners() {
  return (
    <span aria-hidden="true">
      {CORNERS.map((pos) => (
        <span
          key={pos}
          className={`pointer-events-none absolute h-4 w-4 border-signal opacity-0 transition-[translate,opacity] duration-200 ease-precise group-hover:translate-0 group-hover:opacity-100 group-focus-visible:translate-0 group-focus-visible:opacity-100 ${pos}`}
        />
      ))}
    </span>
  );
}
