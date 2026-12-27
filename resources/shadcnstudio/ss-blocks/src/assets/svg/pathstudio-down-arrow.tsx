'use client'

// React Imports
import type { SVGAttributes } from 'react'

// Third-party Imports
import { motion, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'

export type JourneyType = 'straight' | 'steps' | 'wander'

const LINES: Record<JourneyType, { line: string; marks: string[] }> = {
  straight: { line: 'M12 1v61', marks: [] },
  steps: { line: 'M12 1v61', marks: ['M8.5 15h7', 'M8.5 28h7', 'M8.5 41h7'] },
  wander: { line: 'M12 1C4.5 6 4.5 12 12 17s7.5 11 0 16v29', marks: [] }
}

const HEAD = 'M6.5 56 12 62l5.5-6'

type SegmentProps = { d: string; progress: MotionValue<number>; from: number; to: number }

const Segment = ({ d, progress, from, to }: SegmentProps) => {
  const pathLength = useTransform(progress, [from, to], [0, 1])

  // Hidden until it has real length, or the round cap would leave a dot behind when the line slips back
  const opacity = useTransform(progress, [from + 0.02, from + 0.06], [0, 1])

  return <motion.path d={d} vectorEffect='non-scaling-stroke' style={{ pathLength, opacity }} />
}

type PathstudioDownArrowProps = Omit<
  SVGAttributes<SVGElement>,
  'onAnimationStart' | 'onDrag' | 'onDragEnd' | 'onDragStart'
> & { journey: JourneyType; progress: MotionValue<number> }

const PathstudioDownArrow = ({ journey, progress, ...props }: PathstudioDownArrowProps) => {
  const { line, marks } = LINES[journey]

  return (
    <svg
      viewBox='0 0 24 64'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.25'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden
      {...props}
    >
      <path d={line} vectorEffect='non-scaling-stroke' strokeOpacity={0.16} />
      <path d={HEAD} vectorEffect='non-scaling-stroke' strokeOpacity={0.16} />
      <Segment d={line} progress={progress} from={0} to={0.85} />
      {marks.map((mark, index) => (
        <Segment key={mark} d={mark} progress={progress} from={0.2 + index * 0.2} to={0.35 + index * 0.2} />
      ))}
      <Segment d={HEAD} progress={progress} from={0.82} to={1} />
    </svg>
  )
}

export default PathstudioDownArrow
