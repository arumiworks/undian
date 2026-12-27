// React Imports
import type { SVGAttributes } from 'react'

const UproarStickerMegaphone = (props: SVGAttributes<SVGElement>) => {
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
      <path d='M80 88 74 118h20l6-26' className='fill-current' />
      <rect x='34' y='54' width='28' height='34' rx='7' fill='#fff' />
      <path d='M60 56 148 22q16 50 0 100L60 86Z' className='fill-primary' />
      <ellipse cx='148' cy='72' rx='13' ry='50' fill='#fff' />
      <circle cx='92' cy='58' r='4.5' className='fill-current' />
      <circle cx='116' cy='50' r='4.5' className='fill-current' />
      <path d='M88 72q14 18 34-4' />
      <path d='m176 36 16-10M180 72h18M176 108l16 10' />
      <path d='M22 30l6 8M14 46h9' strokeWidth={3} />
    </svg>
  )
}

export default UproarStickerMegaphone
