// React Imports
import type { SVGAttributes } from 'react'

const UproarScribbleUnderline = (props: SVGAttributes<SVGElement>) => {
  return (
    <svg
      viewBox='0 0 120 14'
      fill='none'
      stroke='currentColor'
      strokeWidth={4}
      strokeLinecap='round'
      preserveAspectRatio='none'
      aria-hidden
      {...props}
    >
      <path d='M3 9c20-6 46-7 70-5s32 3 44-1' />
    </svg>
  )
}

export default UproarScribbleUnderline
