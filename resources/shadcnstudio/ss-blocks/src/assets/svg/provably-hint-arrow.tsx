'use client'

// React Imports
import type { SVGAttributes } from 'react'

// Third-party Imports
import { motion } from 'motion/react'

type ProvablyHintArrowProps = Omit<
  SVGAttributes<SVGElement>,
  'onAnimationStart' | 'onDrag' | 'onDragEnd' | 'onDragStart'
> & {
  delay: number
}

const ProvablyHintArrow = ({ delay, ...props }: ProvablyHintArrowProps) => {
  const draw = { duration: 0.55, ease: [0.65, 0, 0.35, 1] as const }

  return (
    <svg viewBox='0 0 40 26' fill='none' aria-hidden {...props}>
      <motion.path
        d='M2 5.5C13 1.5 27 3.5 34.5 17'
        stroke='currentColor'
        strokeWidth='1.6'
        strokeLinecap='round'
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ ...draw, delay }}
      />
      <motion.path
        d='M28.2 15.4l6.6 2.4 1.1-6.9'
        stroke='currentColor'
        strokeWidth='1.6'
        strokeLinecap='round'
        strokeLinejoin='round'
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.25, ease: 'easeOut', delay: delay + 0.5 }}
      />
    </svg>
  )
}

export default ProvablyHintArrow
