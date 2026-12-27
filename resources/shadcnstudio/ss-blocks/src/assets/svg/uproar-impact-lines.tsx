// React Imports
import type { SVGAttributes } from 'react'

const UproarImpactLines = (props: SVGAttributes<SVGElement>) => {
  return (
    <svg
      viewBox='0 0 100 100'
      fill='none'
      stroke='currentColor'
      strokeWidth={3.5}
      strokeLinecap='round'
      aria-hidden
      {...props}
    >
      <path d='M22 20 14 10M50 9V-2M78 20l8-10' />
    </svg>
  )
}

export default UproarImpactLines
