'use client'

// React Imports
import type { SVGAttributes } from 'react'

// Third-party Imports
import { motion } from 'motion/react'

type ProvablyChartBarsProps = Omit<
  SVGAttributes<SVGElement>,
  'onAnimationStart' | 'onDrag' | 'onDragEnd' | 'onDragStart'
> & {
  active: boolean
}

const BARS = [
  { x: 4.5, rest: 4.5, active: 7 },
  { x: 10.5, rest: 7.5, active: 11 },
  { x: 16.5, rest: 10.5, active: 15 }
]

const BASE = 19.5

const ProvablyChartBars = ({ active, ...props }: ProvablyChartBarsProps) => {
  return (
    <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden {...props}>
      {BARS.map((bar, index) => {
        const height = active ? bar.active : bar.rest

        return (
          <motion.rect
            key={bar.x}
            x={bar.x}
            width='3.2'
            rx='1.6'
            initial={false}
            animate={{ y: BASE - height, height }}
            transition={{
              type: 'spring',
              stiffness: 260,
              damping: 18,
              delay: active ? 0.12 + index * 0.09 : (BARS.length - 1 - index) * 0.05
            }}
          />
        )
      })}
    </svg>
  )
}

export default ProvablyChartBars
