// React Imports
import type { SVGAttributes } from 'react'

const UproarStickerBell = (props: SVGAttributes<SVGElement>) => {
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
      <g transform='rotate(-12 100 70)'>
        <circle cx='100' cy='18' r='6' className='fill-current' />
        <path d='M100 24c-26 0-40 22-40 46v24l-12 14h104l-12-14V70c0-24-14-46-40-46Z' fill='#fff' />
        <circle cx='100' cy='116' r='9' className='fill-current' />
      </g>
      <path d='M42 40q-12 16-6 36M28 34q-16 24-8 48M160 40q12 16 6 36M174 34q16 24 8 48' strokeWidth={3.5} />
      <circle cx='140' cy='32' r='18' className='fill-primary' />
      <text
        x='140'
        y='38'
        textAnchor='middle'
        stroke='none'
        fill='#fff'
        fontFamily='Archivo, sans-serif'
        fontWeight={900}
        fontSize={17}
      >
        9+
      </text>
    </svg>
  )
}

export default UproarStickerBell
