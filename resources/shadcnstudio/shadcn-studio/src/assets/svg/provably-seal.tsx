// React Imports
import type { SVGAttributes } from 'react'

const buildRosette = (radius: number, amplitude: number, bumps: number) => {
  const steps = bumps * 8

  const points = Array.from({ length: steps }, (_, i) => {
    const angle = (i / steps) * Math.PI * 2
    const r = radius + amplitude * Math.cos(bumps * angle)

    return `${(24 + r * Math.cos(angle)).toFixed(2)} ${(24 + r * Math.sin(angle)).toFixed(2)}`
  })

  return `M${points.join('L')}Z`
}

const ROSETTE = buildRosette(20.5, 1.6, 12)

const ProvablySeal = (props: SVGAttributes<SVGElement>) => {
  return (
    <svg viewBox='0 0 48 48' fill='currentColor' aria-hidden {...props}>
      <path d={ROSETTE} />
    </svg>
  )
}

export default ProvablySeal
