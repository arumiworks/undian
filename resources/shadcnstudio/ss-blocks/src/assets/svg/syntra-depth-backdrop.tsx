import type { SVGProps } from 'react'

const NODES: [number, number][] = [
  [118, 132],
  [318, 82],
  [690, 96],
  [884, 188],
  [936, 470],
  [70, 512],
  [150, 858],
  [850, 846]
]

const SyntraDepthBackdrop = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 1000 1000' aria-hidden {...props}>
      <defs>
        <linearGradient id='sy-glass' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0' stopColor='var(--sy-glass)' stopOpacity='0.7' />
          <stop offset='1' stopColor='var(--sy-glass)' stopOpacity='0.12' />
        </linearGradient>
      </defs>

      <g fill='url(#sy-glass)' stroke='var(--sy-s8)' strokeWidth='1' opacity='0.35'>
        <rect width='290' height='250' rx='22' transform='matrix(0.866 -0.5 0 1 232 300)' />
        <rect width='290' height='250' rx='22' transform='matrix(0.866 0.5 0 1 520 150)' />
      </g>

      <g fill='var(--sy-white)' stroke='var(--sy-s4)' strokeWidth='1'>
        {NODES.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 4 : 3} opacity='0.85' />
        ))}
      </g>
    </svg>
  )
}

export default SyntraDepthBackdrop
