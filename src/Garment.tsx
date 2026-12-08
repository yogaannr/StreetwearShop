export type GarmentKind = 'hoodie' | 'zip' | 'tee' | 'crew' | 'trouser' | 'jacket'

type Props = { kind: GarmentKind; color: string; back?: boolean; graphic?: boolean; className?: string }

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16)
  const c = (v: number) => Math.max(0, Math.min(255, v + amt))
  const r = c(n >> 16), g = c((n >> 8) & 255), b = c(n & 255)
  return `rgb(${r},${g},${b})`
}

export default function Garment({ kind, color, back, graphic, className }: Props) {
  const dark = shade(color, -28)
  const light = shade(color, 18)
  const line = shade(color, -45)
  const id = `g-${kind}-${color.slice(1)}-${back ? 'b' : 'f'}`
  return (
    <svg viewBox="0 0 200 320" className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0" stopColor={dark} />
          <stop offset="0.35" stopColor={light} />
          <stop offset="0.7" stopColor={color} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      {/* hanger */}
      <path d="M100 2 v14 q0 6 -6 8" stroke="#8a8a88" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M100 26 L42 52 q-4 3 0 4 h116 q4 -1 0 -4 Z" fill="#9b6b43" stroke="#7a5233" strokeWidth="1" />
      {kind === 'trouser' ? (
        <g>
          <rect x="52" y="52" width="96" height="6" fill="#8a8a88" />
          <path d={`M56 58 h88 l8 250 h-40 l-12 -200 l-12 200 h-40 Z`} fill={`url(#${id})`} />
          <path d="M56 70 h88" stroke={line} strokeWidth="1.5" />
          <path d="M100 74 v40" stroke={line} strokeWidth="1" opacity="0.6" />
          {!back && <path d="M66 78 q10 20 4 40 M134 78 q-10 20 -4 40" stroke={line} fill="none" opacity="0.5" />}
        </g>
      ) : (
        <g>
          {(kind === 'hoodie' || kind === 'zip') && (
            <path d="M72 50 q28 -30 56 0 q-6 20 -28 22 q-22 -2 -28 -22Z" fill={dark} />
          )}
          <path
            d={
              kind === 'tee'
                ? 'M70 50 q30 14 60 0 l44 22 l-16 44 l-20 -8 v150 h-96 v-150 l-20 8 l-16 -44 Z'
                : 'M70 50 q30 14 60 0 l34 18 q14 70 18 170 l-24 4 l-12 -120 v142 h-112 v-142 l-12 120 l-24 -4 q4 -100 18 -170 Z'
            }
            fill={`url(#${id})`}
          />
          {kind !== 'tee' && <path d="M44 288 h112" stroke={line} strokeWidth="5" opacity="0.5" />}
          {kind === 'tee' ? (
            <path d="M82 54 q18 10 36 0" stroke={line} strokeWidth="3" fill="none" />
          ) : (
            <path d="M80 54 q20 12 40 0" stroke={line} strokeWidth="3" fill="none" />
          )}
          {!back && kind === 'hoodie' && (
            <g>
              <path d="M90 62 v34 M110 62 v34" stroke={shade(color, 40)} strokeWidth="2" strokeLinecap="round" />
              <path d="M66 210 h68 l8 46 h-84 Z" fill="none" stroke={line} opacity="0.6" />
            </g>
          )}
          {!back && (kind === 'zip' || kind === 'jacket') && (
            <g>
              <path d="M100 58 v232" stroke="#c9c9c7" strokeWidth="2.5" />
              <path d="M68 200 l10 40 M132 200 l-10 40" stroke={line} opacity="0.6" />
            </g>
          )}
          {kind === 'jacket' && <path d="M70 50 l30 24 l30 -24" stroke={line} fill="none" strokeWidth="2" />}
          {!back && graphic && (
            <g fill="#1d1d1d" fontFamily="Inter, sans-serif" fontWeight="700" textAnchor="middle">
              <text x="100" y="130" fontSize="15">NO</text>
              <text x="100" y="148" fontSize="15">SEASON</text>
              <text x="100" y="166" fontSize="15">STUDIO</text>
            </g>
          )}
        </g>
      )}
    </svg>
  )
}
