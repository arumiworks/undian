// React Imports
import type { SVGAttributes } from 'react'

const UproarStickerPhone = (props: SVGAttributes<SVGElement>) => {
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
      <path d='M30 34v-16M30 60v16M22 26l8-8 8 8M22 68l8 8 8-8' strokeWidth={3.5} />
      <rect x='56' y='6' width='78' height='130' rx='14' className='fill-current' />
      <rect x='64' y='20' width='62' height='100' rx='4' fill='#fff' stroke='none' />
      <rect x='70' y='28' width='50' height='42' rx='3' className='fill-primary' />
      <circle cx='80' cy='38' r='4' fill='#fff' stroke='none' />
      <path d='m72 66 16-16 10 10 8-8 12 14' stroke='#fff' strokeWidth={3} />
      <path d='M70 80h36M70 92h26M70 104h32' strokeWidth={3} />
      <path d='M160 66c-20-12-24-28-14-34 6-4 14 0 14 6 0-6 8-10 14-6 10 6 6 22-14 34Z' className='fill-primary' />
      <path d='M184 22l6-6M190 40h8M170 14l2-8' strokeWidth={3} />
    </svg>
  )
}

export default UproarStickerPhone
