// React Imports
import type { SVGAttributes } from 'react'

const UproarStickerGauge = (props: SVGAttributes<SVGElement>) => {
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
      <path d='M28 112a72 72 0 0 1 144 0Z' fill='#fff' />
      <path d='M131 63a56 56 0 0 1 25 49' className='stroke-primary' strokeWidth={13} strokeLinecap='butt' />
      <path d='M44 112h-8M53 76l-7-4M81 54l-3-7M119 54l3-7' strokeWidth={3.5} />
      <path d='m100 112 50-44' strokeWidth={7} />
      <circle cx='100' cy='112' r='10' className='fill-current' />
      <path d='M20 112h160' />
      <path d='M170 34l8-8M180 52h10M158 22l2-10' strokeWidth={3} />
    </svg>
  )
}

export default UproarStickerGauge
