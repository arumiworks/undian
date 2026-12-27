// React Imports
import type { SVGAttributes } from 'react'

const POINTS = Array.from({ length: 28 }, (_, index) => {
  const angle = (index / 28) * Math.PI * 2 - Math.PI / 2
  const radius = index % 2 === 0 ? 16 : 12.8

  return `${(16 + Math.cos(angle) * radius).toFixed(2)},${(16 + Math.sin(angle) * radius).toFixed(2)}`
}).join(' ')

const UproarBurst = (props: SVGAttributes<SVGElement>) => {
  return (
    <svg viewBox='0 0 32 32' aria-hidden {...props}>
      <polygon points={POINTS} fill='currentColor' />
    </svg>
  )
}

export default UproarBurst
