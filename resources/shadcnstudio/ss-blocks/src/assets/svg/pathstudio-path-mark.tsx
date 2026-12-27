// React Imports
import type { SVGAttributes } from 'react'

const PathstudioPathMark = (props: SVGAttributes<SVGElement>) => {
  return (
    <svg viewBox='0 0 28 28' fill='none' aria-hidden {...props}>
      <path
        d='M6.5 21.5c0-6.5 4.5-6 7.2-8.4 2.4-2.1 1.8-6.6 7.8-6.6'
        stroke='currentColor'
        strokeWidth='1.7'
        strokeLinecap='round'
      />
      <circle cx='6.5' cy='21.5' r='2.6' fill='currentColor' />
      <circle cx='21.5' cy='6.5' r='2.6' stroke='currentColor' strokeWidth='1.7' />
    </svg>
  )
}

export default PathstudioPathMark
