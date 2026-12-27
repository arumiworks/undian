import type { SVGAttributes } from 'react'

const IndexLogo = (props: SVGAttributes<SVGElement>) => {
  return (
    <svg viewBox='0 0 100 100' aria-hidden {...props}>
      <circle cx='50' cy='50' r='50' fill='#ffffff' />
      <g
        transform='translate(50 50) scale(0.7) translate(-50.25 -49)'
        fill='#1c1b19'
        stroke='#1c1b19'
        strokeWidth='3'
        strokeLinejoin='round'
      >
        <path d='M51 28H61L38.5 70H28.5Z' />
        <path d='M57.5 56.5H65.5L72.25 70H64.25Z' />
      </g>
    </svg>
  )
}

export default IndexLogo
