import { motion, useReducedMotion } from 'framer-motion';

/* Round record-label badge: MEMPHIS BEST arched on top, SOUL FOOD below, skillet in the middle. */
export function Logo({ size = 56, title = true }: { size?: number; title?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title ? 'Memphis Best Soul Food' : undefined}>
      <defs>
        <path id="lg-top" d="M 32 100 A 68 68 0 0 1 168 100" />
        <path id="lg-bot" d="M 26 100 A 74 74 0 0 0 174 100" />
      </defs>
      <circle cx="100" cy="100" r="98" fill="#1F1B18" />
      <circle cx="100" cy="100" r="90" fill="#D9642B" />
      <circle cx="100" cy="100" r="86" fill="none" stroke="#F8F1E4" strokeWidth="2" strokeDasharray="4 4" />
      <text fontFamily="Alfa Slab One, serif" fontSize="25" fill="#1F1B18" letterSpacing="1">
        <textPath href="#lg-top" startOffset="50%" textAnchor="middle">MEMPHIS BEST</textPath>
      </text>
      <text fontFamily="Alfa Slab One, serif" fontSize="25" fill="#1F1B18" letterSpacing="2" dominantBaseline="hanging">
        <textPath href="#lg-bot" startOffset="50%" textAnchor="middle">SOUL FOOD</textPath>
      </text>
      {/* skillet */}
      <g transform="translate(100 104)">
        <rect x="22" y="-6" width="34" height="11" rx="5" fill="#1F1B18" transform="rotate(-18)" />
        <ellipse cx="0" cy="0" rx="30" ry="24" fill="#1F1B18" />
        <ellipse cx="0" cy="-3" rx="23" ry="16" fill="#E8B84A" />
        <path d="M -23 -3 L 23 -3 M 0 -19 L 0 13 M -16 -14 L 16 8 M 16 -14 L -16 8" stroke="#B5563A" strokeWidth="1.6" />
      </g>
      <circle cx="100" cy="100" r="3" fill="#F8F1E4" />
    </svg>
  );
}

/* A thin strip of original half-square-triangle quilt blocks that "stitches" itself in. */
export function QuiltBorder({ className = '', dark = false }: { className?: string; dark?: boolean }) {
  const reduced = useReducedMotion();
  const cols = ['#B5563A', '#2B4C6F', '#E8B84A', '#2F5D3A', '#D9642B', '#B8282E'];
  const n = 40;
  return (
    <svg className={className} viewBox={`0 0 ${n * 20} 20`} preserveAspectRatio="none" aria-hidden="true" width="100%" height="14">
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <rect x={i * 20} y="0" width="20" height="20" fill={dark ? '#2a2420' : '#F8F1E4'} />
          <path d={i % 2 ? `M${i * 20} 0 h20 L${i * 20} 20z` : `M${i * 20 + 20} 0 v20 H${i * 20}z`} fill={cols[(i * 7) % cols.length]} />
        </g>
      ))}
      <motion.line
        x1="0"
        x2={n * 20}
        y1="10"
        y2="10"
        stroke={dark ? '#F8F1E4' : '#1F1B18'}
        strokeOpacity=".45"
        strokeWidth="1.2"
        strokeDasharray="5 5"
        initial={reduced ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
      />
    </svg>
  );
}

export function SweetTea({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 40 50" aria-hidden="true">
      <rect x="9" y="2" width="22" height="6" rx="1.5" fill="#c9ccce" stroke="#1F1B18" strokeWidth="1.5" />
      <path d="M8 9 h24 l1 4 v31 a4 4 0 0 1 -4 4 h-18 a4 4 0 0 1 -4 -4 v-31z" fill="#f8f1e4" fillOpacity=".5" stroke="#1F1B18" strokeWidth="1.5" />
      <path d="M8.5 18 h23 v26 a3.5 3.5 0 0 1 -3.5 3.5 h-16 a3.5 3.5 0 0 1 -3.5 -3.5z" fill="#a5481c" />
      <rect x="13" y="20" width="6" height="6" rx="1" fill="#fff" opacity=".6" transform="rotate(12 16 23)" />
      <rect x="21" y="24" width="6" height="6" rx="1" fill="#fff" opacity=".5" transform="rotate(-10 24 27)" />
      <path d="M28 11 a7 7 0 0 1 9 6 z" fill="#E8B84A" stroke="#1F1B18" strokeWidth="1.2" />
    </svg>
  );
}

export const Icon = {
  phone: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
    </svg>
  ),
  pin: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
    </svg>
  ),
  menu: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <path d="M5 5h14M5 12h14M5 19h9" strokeLinecap="round" />
    </svg>
  ),
  copy: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h8" />
    </svg>
  ),
  arrow: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  check: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true" width="14" height="14">
      <path d="M5 12l5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
};
