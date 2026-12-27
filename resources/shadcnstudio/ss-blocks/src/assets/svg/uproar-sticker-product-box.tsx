// React Imports
import type { SVGAttributes } from 'react'

const BADGE = Array.from({ length: 32 }, (_, index) => {
  const angle = (index / 32) * Math.PI * 2
  const radius = index % 2 === 0 ? 32 : 25

  return `${(150 + Math.cos(angle) * radius).toFixed(1)},${(36 + Math.sin(angle) * radius).toFixed(1)}`
}).join(' ')

const UproarStickerProductBox = (props: SVGAttributes<SVGElement>) => {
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
      <path d='M30 54 92 32l70 22-62 24Z' fill='#fff' />
      <path d='M30 54v58l70 24V78Z' fill='#fff' />
      <path d='M100 78v58l62-24V54Z' className='fill-primary' />
      <path d='m61 43 70 23' className='stroke-current' strokeWidth={9} />
      <path d='M44 96l14 5M44 106l24 8' strokeWidth={3} />
      <polygon points={BADGE} className='fill-current' strokeWidth={3} />
      <text
        x='150'
        y='43'
        textAnchor='middle'
        stroke='none'
        fill='#fff'
        fontFamily='Archivo, sans-serif'
        fontWeight={900}
        fontSize={19}
        transform='rotate(12 150 36)'
      >
        NEW!
      </text>
    </svg>
  )
}

export default UproarStickerProductBox
