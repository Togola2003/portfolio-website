/**
 * Monogramme « NT » : un cartouche de plan technique, avec des repères de
 * coin et un trait de cote sous les lettres. Dessiné en SVG, net à toutes
 * les tailles.
 */
export function Monogram({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="2.5" y="2.5" width="35" height="35" rx="9" fill="#0d2038" stroke="rgba(34,211,238,0.45)" />
      {/* Repères de coin */}
      <path
        d="M7 12V7h5M28 7h5v5M33 28v5h-5M12 33H7v-5"
        fill="none"
        stroke="#22d3ee"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* N */}
      <path d="M12 26V14l7 12V14" fill="none" stroke="#f5f7fa" strokeWidth="2.1" strokeLinejoin="round" strokeLinecap="round" />
      {/* T */}
      <path d="M22.5 14h7M26 14v12" fill="none" stroke="#f5f7fa" strokeWidth="2.1" strokeLinecap="round" />
      {/* Cote */}
      <path d="M12 29.5h17.5" stroke="#22d3ee" strokeWidth="1" strokeDasharray="2 2" />
    </svg>
  );
}
