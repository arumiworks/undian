// React Imports
import type { SVGAttributes } from 'react'

const UproarStickerEnvelope = (props: SVGAttributes<SVGElement>) => {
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
      <path d='M100 62C80 50 74 34 84 26c7-5 16-1 16 6 0-7 9-11 16-6 10 8 4 24-16 36Z' className='fill-primary' />
      <path d='M38 60h124v66H38Z' fill='#fff' />
      <path d='m38 60 62 40 62-40' />
      <path d='m38 126 46-34M162 126l-46-34' strokeWidth={3} />
      <path d='M66 18l-6-8M134 18l6-8M100 10V2' strokeWidth={3} />
      <circle cx='160' cy='60' r='13' className='fill-current' />
      <text
        x='160'
        y='66'
        textAnchor='middle'
        stroke='none'
        fill='#fff'
        fontFamily='Archivo, sans-serif'
        fontWeight={900}
        fontSize={16}
      >
        1
      </text>
    </svg>
  )
}

export default UproarStickerEnvelope
