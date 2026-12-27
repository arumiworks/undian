// React Imports
import type { SVGAttributes } from 'react'

const UproarStickerIdeaBoard = (props: SVGAttributes<SVGElement>) => {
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
      <g transform='rotate(-5 84 72)'>
        <rect x='18' y='18' width='132' height='100' rx='6' fill='#fff' />
        <rect x='32' y='32' width='58' height='10' rx='2' className='fill-current' />
        <rect x='32' y='52' width='42' height='40' rx='3' className='fill-primary' />
        <path d='M86 56h48M86 70h38M86 84h44' strokeWidth={3.5} />
        <path d='M34 106q16-10 32 0t32 0' className='stroke-primary' strokeWidth={4.5} />
        <circle cx='84' cy='14' r='5' className='fill-primary' />
      </g>
      <g transform='rotate(32 166 74)'>
        <rect x='156' y='22' width='22' height='70' rx='5' className='fill-current' />
        <rect x='156' y='22' width='22' height='20' rx='5' className='fill-primary' />
        <path d='m159 92 8 18 8-18Z' fill='#fff' />
      </g>
      <path d='M176 14l4-8M188 22l8-4' strokeWidth={3} />
    </svg>
  )
}

export default UproarStickerIdeaBoard
