// React Imports
import type { SVGAttributes } from 'react'

const UproarStickerBee = (props: SVGAttributes<SVGElement>) => {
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
      <path d='M14 66h22M8 82h26M16 98h18' strokeWidth={3.5} />
      <path d='m156 86 20 0-18 10' className='fill-current' />
      <ellipse cx='104' cy='86' rx='54' ry='34' className='fill-primary' />
      <path d='M94 54q-12 32 0 64M118 54q-12 32 0 64' className='stroke-current' strokeWidth={9} />
      <ellipse cx='96' cy='40' rx='15' ry='24' fill='#fff' transform='rotate(-22 96 40)' />
      <ellipse cx='122' cy='42' rx='15' ry='24' fill='#fff' transform='rotate(20 122 42)' />
      <circle cx='66' cy='78' r='9' fill='#fff' />
      <circle cx='64' cy='77' r='4' className='fill-current' stroke='none' />
      <path d='M58 96q8 6 16 0' />
      <path d='M62 56q-6-18-18-22M74 54q2-18 12-26' strokeWidth={3} />
      <circle cx='42' cy='32' r='4' className='fill-current' />
      <circle cx='88' cy='26' r='4' className='fill-current' />
    </svg>
  )
}

export default UproarStickerBee
