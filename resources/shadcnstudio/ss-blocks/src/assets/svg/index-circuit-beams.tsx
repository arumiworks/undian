'use client'

import type { SVGProps } from 'react'

import { motion, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'

type BeamType = {
  id: string
  d: string
  length: number
  head: MotionValue<number>
  lit: MotionValue<number>
}

type BeamsProps = SVGProps<SVGSVGElement> & {
  viewWidth: number
  viewHeight: number
  beams: BeamType[]
  tail: number
  channel: number
  trail: number

  weight: number
}

const LAYERS = [
  { share: 0.4, width: 18, opacity: 0.16, className: 'stroke-(--dfl-beam-halo)' },
  { share: 1, width: 4.5, opacity: 0.28, className: 'stroke-primary' },
  { share: 0.5, width: 4.5, opacity: 0.6, className: 'stroke-primary' },
  { share: 0.16, width: 3.2, opacity: 1, className: 'stroke-(--dfl-beam-core)' }
]

type LayerProps = {
  d: string
  length: number
  head: MotionValue<number>
  size: number
  width: number
  opacity: number
  className: string
}

const BeamLayer = ({ d, length, head, size, width, opacity, className }: LayerProps) => {
  const offset = useTransform(head, value => size - value)

  return (
    <motion.path
      d={d}
      strokeWidth={width}
      strokeOpacity={opacity}
      strokeLinecap='round'
      strokeDasharray={`${size} ${length * 2 + size}`}
      style={{ strokeDashoffset: offset }}
      className={className}
    />
  )
}

type BeamProps = Omit<BeamType, 'id'> & { tail: number; channel: number; trail: number; weight: number }

const Beam = ({ d, length, head, lit, tail, channel, trail, weight }: BeamProps) => {
  const travelled = useTransform(head, value => length - Math.min(value, length))

  return (
    <motion.g style={{ opacity: lit }}>
      <motion.path
        d={d}
        strokeWidth={channel * weight}
        strokeOpacity={trail}
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeDasharray={`${length} ${length + 2}`}
        style={{ strokeDashoffset: travelled }}
        className='stroke-primary dark:[stroke-opacity:0.6]'
      />
      {LAYERS.map(layer => (
        <BeamLayer
          key={`${layer.className}-${layer.share}`}
          d={d}
          length={length}
          head={head}
          size={tail * layer.share}
          width={layer.width * weight}
          opacity={layer.opacity}
          className={layer.className}
        />
      ))}
    </motion.g>
  )
}

const IndexCircuitBeams = ({ viewWidth, viewHeight, beams, tail, channel, trail, weight, ...props }: BeamsProps) => {
  return (
    <svg viewBox={`0 0 ${viewWidth} ${viewHeight}`} fill='none' overflow='visible' aria-hidden {...props}>
      {beams.map(({ id, ...beam }) => (
        <Beam key={id} {...beam} tail={tail} channel={channel} trail={trail} weight={weight} />
      ))}
    </svg>
  )
}

export default IndexCircuitBeams
