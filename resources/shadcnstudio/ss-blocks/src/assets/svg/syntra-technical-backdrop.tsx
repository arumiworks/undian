import type { SVGProps } from 'react'

import { CX, CY, RING_FLATTEN, round } from '@/assets/svg/syntra-geometry'

const DOTS = Array.from({ length: 26 }, (_, i) => {
  const a = (i * 137.5 * Math.PI) / 180
  const r = 160 + ((i * 53) % 340)

  return [
    round(CX + r * Math.cos(a) * 1.02),
    round(CY + r * Math.sin(a) * RING_FLATTEN * 1.6),
    0.8 + (i % 3) * 0.5
  ] as const
})

const SyntraTechnicalBackdrop = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 1000 1000' aria-hidden {...props}>
      <defs>
        <linearGradient id='sy-axis-v' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0' stopColor='var(--sy-s6)' stopOpacity='0' />
          <stop offset='0.5' stopColor='var(--sy-s6)' stopOpacity='0.45' />
          <stop offset='1' stopColor='var(--sy-s6)' stopOpacity='0' />
        </linearGradient>
        <linearGradient id='sy-axis-h' x1='0' y1='0' x2='1' y2='0'>
          <stop offset='0' stopColor='var(--sy-s6)' stopOpacity='0' />
          <stop offset='0.5' stopColor='var(--sy-s6)' stopOpacity='0.7' />
          <stop offset='1' stopColor='var(--sy-s6)' stopOpacity='0' />
        </linearGradient>
      </defs>

      <rect x={CX - 0.5} y='110' width='1' height='780' fill='url(#sy-axis-v)' />
      <rect x='70' y={CY - 0.5} width='860' height='1' fill='url(#sy-axis-h)' />

      <g fill='var(--sy-s6)'>
        {DOTS.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} opacity={0.35 + (i % 4) * 0.12} />
        ))}
      </g>

      <g stroke='var(--sy-s6)' strokeWidth='1' opacity='0.5'>
        {(
          [
            [212, 292],
            [790, 690],
            [860, 430],
            [150, 560]
          ] as const
        ).map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M${x - 5} ${y}h10M${x} ${y - 5}v10`} />
        ))}
      </g>
    </svg>
  )
}

export default SyntraTechnicalBackdrop
