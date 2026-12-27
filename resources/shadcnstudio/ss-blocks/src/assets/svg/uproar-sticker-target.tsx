// React Imports
import type { SVGAttributes } from 'react'

const UproarStickerTarget = (props: SVGAttributes<SVGElement>) => {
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
      <circle cx='86' cy='78' r='56' fill='#fff' />
      <circle cx='86' cy='78' r='40' className='fill-primary' />
      <circle cx='86' cy='78' r='24' fill='#fff' />
      <circle cx='86' cy='78' r='9' className='fill-current' />
      <path d='M88 76 172 16' strokeWidth={6} />
      <path d='m160 12 16-8-4 18M150 18l14-2 2 14' className='fill-primary' strokeWidth={3} />
      <path d='M64 48l-8-8M52 74H40M66 104l-8 8' className='stroke-primary' strokeWidth={4} />
    </svg>
  )
}

export default UproarStickerTarget
