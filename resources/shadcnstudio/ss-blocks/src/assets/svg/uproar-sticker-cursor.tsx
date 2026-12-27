// React Imports
import type { SVGAttributes } from 'react'

const UproarStickerCursor = (props: SVGAttributes<SVGElement>) => {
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
      <rect x='92' y='14' width='92' height='62' rx='8' className='fill-primary' />
      <path d='m128 32 24 13-24 13Z' fill='#fff' />
      <path d='M100 66h40' stroke='#fff' strokeWidth={3} />
      <path d='M64 40v88l22-22 16 32 15-8-16-31h32Z' fill='#fff' />
      <path d='m50 26-10-10M64 20V6M78 26l10-10M46 40H32' className='stroke-primary' strokeWidth={4.5} />
    </svg>
  )
}

export default UproarStickerCursor
