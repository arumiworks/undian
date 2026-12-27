'use client'

// React Imports
import type { SVGAttributes } from 'react'

// Third-party Imports
import { motion } from 'motion/react'

type ProvablyArcProps = Omit<SVGAttributes<SVGElement>, 'onAnimationStart' | 'onDrag' | 'onDragEnd' | 'onDragStart'> & {
  side: 'left' | 'right'
  delay: number
}

const PATHS = {
  left: { d: 'M2 2C30 4 56 26 58 58', dot: [58, 58] },
  right: { d: 'M58 2C57 30 36 56 4 60', dot: [4, 60] }
} as const

const ProvablyArc = ({ side, delay, ...props }: ProvablyArcProps) => {
  const { d, dot } = PATHS[side]

  return (
    <svg viewBox='0 0 62 64' fill='none' aria-hidden {...props}>
      <motion.path
        d={d}
        stroke='currentColor'
        strokeWidth='1.4'
        strokeLinecap='round'
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.7, delay, ease: [0.65, 0, 0.35, 1] }}
      />
      <motion.circle
        cx={dot[0]}
        cy={dot[1]}
        r='3.2'
        className='fill-primary'
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 18, delay: delay + 0.55 }}
      />
    </svg>
  )
}

export default ProvablyArc
