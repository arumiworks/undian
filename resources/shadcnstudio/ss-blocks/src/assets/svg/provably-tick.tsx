'use client'

// React Imports
import type { SVGAttributes } from 'react'

// Third-party Imports
import { motion } from 'motion/react'

type ProvablyTickProps = Omit<
  SVGAttributes<SVGElement>,
  'onAnimationStart' | 'onDrag' | 'onDragEnd' | 'onDragStart'
> & {
  drawn: boolean
  delay?: number
}

const ProvablyTick = ({ drawn, delay = 0, ...props }: ProvablyTickProps) => {
  return (
    <svg viewBox='0 0 48 48' fill='none' aria-hidden {...props}>
      <motion.path
        d='M15.5 24.5l5.8 5.8L33 18.5'
        stroke='currentColor'
        strokeWidth='4.2'
        strokeLinecap='round'
        strokeLinejoin='round'
        initial={false}
        animate={{ pathLength: drawn ? 1 : 0, opacity: drawn ? 1 : 0 }}
        transition={{
          pathLength: { duration: drawn ? 0.42 : 0.2, delay: drawn ? delay : 0, ease: [0.65, 0, 0.35, 1] },
          opacity: { duration: 0.12, delay: drawn ? delay : 0.12 }
        }}
      />
    </svg>
  )
}

export default ProvablyTick
