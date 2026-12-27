// React Imports
import type { SVGAttributes } from 'react'

const UproarStickerNewspaper = (props: SVGAttributes<SVGElement>) => {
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
      <g transform='rotate(-5 100 72)'>
        <path d='M30 18h140v108H44l-14-14Z' fill='#fff' />
        <path d='M30 112h14v14' fill='#fff' />
        <rect x='42' y='28' width='116' height='14' rx='2' className='fill-current' />
        <path d='M44 54h112M44 64h80' strokeWidth={6} />
        <rect x='44' y='74' width='50' height='38' rx='2' className='fill-primary' />
        <path d='M104 78h52M104 88h52M104 98h40M104 108h48' strokeWidth={3} />
      </g>
      <path d='M176 26l10-6M180 44h12' strokeWidth={3} />
    </svg>
  )
}

export default UproarStickerNewspaper
