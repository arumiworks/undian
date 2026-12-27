// React Imports
import type { SVGAttributes } from 'react'

const UproarStickerRocket = (props: SVGAttributes<SVGElement>) => {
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
      <circle cx='40' cy='120' r='14' fill='#fff' />
      <circle cx='62' cy='126' r='10' fill='#fff' />
      <circle cx='26' cy='102' r='9' fill='#fff' />
      <g transform='rotate(38 104 70)'>
        <path d='M90 104q14 36 14 36t14-36Z' className='fill-primary' />
        <path d='M84 84 64 108l22-2ZM124 84l20 24-22-2Z' className='fill-primary' />
        <path d='M104 8c24 18 30 56 22 96H82c-8-40-2-78 22-96Z' fill='#fff' />
        <path d='M86 30h36' className='stroke-current' strokeWidth={5} />
        <circle cx='104' cy='58' r='13' className='fill-current' />
        <circle cx='104' cy='58' r='6' fill='#fff' stroke='none' />
      </g>
      <path d='M170 18l8-8M176 36h12' strokeWidth={3} />
    </svg>
  )
}

export default UproarStickerRocket
