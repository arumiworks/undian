// React Imports
import type { SVGAttributes } from 'react'

const BURST = Array.from({ length: 28 }, (_, index) => {
  const angle = (index / 28) * Math.PI * 2 - Math.PI / 2
  const radius = index % 2 === 0 ? 14 : 11.2

  return `${(17 + Math.cos(angle) * radius).toFixed(2)},${(14 + Math.sin(angle) * radius).toFixed(2)}`
}).join(' ')

const UproarMark = (props: SVGAttributes<SVGElement>) => {
  return (
    <svg viewBox='0 0 34 32' aria-hidden {...props}>
      <polygon points={BURST} fill='currentColor' />
      {/* The tail's base sits well inside the burst, so no sliver of background shows where the two meet */}
      <path d='M9 18 2 31l13-8Z' fill='currentColor' />
      <path d='M15 6.5h4l-.7 9.5h-2.6Z' fill='#fff' />
      <circle cx='17' cy='19.6' r='2.1' fill='#fff' />
    </svg>
  )
}

export default UproarMark
