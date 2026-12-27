// React Imports
import type { SVGAttributes } from 'react'

const UproarStickerReceipt = (props: SVGAttributes<SVGElement>) => {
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
      <path d='M44 6h88v116l-9-8-9 8-9-8-9 8-9-8-9 8-9-8-9 8-9-8-8 8Z' fill='#fff' transform='rotate(-4 88 64)' />
      <g transform='rotate(-4 88 64)' strokeWidth={3}>
        <path d='M58 24h60M58 38h40M106 38h12M58 50h34M106 50h12M58 72h30M100 72h18' />
      </g>
      <g transform='rotate(-14 90 62)'>
        <rect x='54' y='52' width='72' height='30' rx='5' className='stroke-primary' strokeWidth={4.5} />
        <text
          x='90'
          y='75'
          textAnchor='middle'
          stroke='none'
          className='fill-primary'
          fontFamily='Archivo, sans-serif'
          fontWeight={900}
          fontSize={24}
        >
          SOLD
        </text>
      </g>
      <path d='M124 92h12l8 28h40l6-22h-50' fill='#fff' />
      <path d='M144 120h40' />
      <circle cx='150' cy='132' r='5' className='fill-current' />
      <circle cx='176' cy='132' r='5' className='fill-current' />
      <rect x='150' y='84' width='16' height='14' rx='2' className='fill-primary' />
      <rect x='166' y='90' width='14' height='8' rx='2' className='fill-current' />
    </svg>
  )
}

export default UproarStickerReceipt
