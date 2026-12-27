// React Imports
import type { SVGAttributes } from 'react'

const UproarStickerGrowth = (props: SVGAttributes<SVGElement>) => {
  return (
    <svg
      viewBox='0 0 200 140'
      fill='none'
      stroke='currentColor'
      strokeWidth={4}
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden
      {...props}
    >
      <rect x='28' y='98' width='26' height='34' rx='3' fill='#fff' />
      <rect x='64' y='80' width='26' height='52' rx='3' fill='#fff' />
      <rect x='100' y='58' width='26' height='74' rx='3' className='fill-current' />
      <rect x='136' y='36' width='26' height='96' rx='3' className='fill-primary' />
      <path d='M16 132h172' />
      <path d='M22 84 56 58l22 12 66-52' strokeWidth={12} />
      <path d='M22 84 56 58l22 12 66-52' className='stroke-primary' strokeWidth={5} />
      <path d='m132 12 26-6-6 26Z' className='fill-primary' />
      <path d='M176 52l10-6M178 66h12' strokeWidth={3} />
    </svg>
  )
}

export default UproarStickerGrowth
