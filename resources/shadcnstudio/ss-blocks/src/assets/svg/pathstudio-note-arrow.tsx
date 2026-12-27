// React Imports
import type { SVGAttributes } from 'react'

const PathstudioNoteArrow = (props: SVGAttributes<SVGElement>) => {
  return (
    <svg
      viewBox='0 0 28 22'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.1'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden
      {...props}
    >
      <path d='M1.5 5.5c6.2-3.6 14.6-4.1 19.4.4 3 2.8 3.2 7.3 1.6 12.6' />
      <path d='m19.2 15.6 3.1 3.6 3.2-3.4' />
    </svg>
  )
}

export default PathstudioNoteArrow
