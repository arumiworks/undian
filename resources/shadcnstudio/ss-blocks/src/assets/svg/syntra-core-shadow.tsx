import type { SVGProps } from 'react'

import { BASE, topPath } from '@/assets/svg/syntra-geometry'

const SyntraCoreShadow = (props: SVGProps<SVGSVGElement>) => {
  const floor = { ...BASE, top: BASE.top + BASE.depth + 30 }

  return (
    <svg viewBox='0 0 1000 1000' aria-hidden {...props}>
      <defs>
        <filter id='sy-blur-lg' x='-30%' y='-30%' width='160%' height='160%'>
          <feGaussianBlur stdDeviation='26' />
        </filter>
        <filter id='sy-blur-md' x='-30%' y='-30%' width='160%' height='160%'>
          <feGaussianBlur stdDeviation='9' />
        </filter>
      </defs>
      <path d={topPath(floor, -14)} fill='var(--sy-sh3)' opacity='0.2' filter='url(#sy-blur-lg)' />
      <path d={topPath(floor, 6)} fill='var(--sy-sh4)' opacity='0.22' filter='url(#sy-blur-md)' />
    </svg>
  )
}

export default SyntraCoreShadow
