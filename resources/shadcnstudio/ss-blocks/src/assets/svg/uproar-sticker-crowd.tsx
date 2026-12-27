// React Imports
import type { SVGAttributes } from 'react'

const UproarStickerCrowd = (props: SVGAttributes<SVGElement>) => {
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
      <path d='M12 140q36-34 72 0M116 140q36-34 72 0' fill='#fff' />
      <circle cx='48' cy='84' r='28' fill='#fff' />
      <circle cx='152' cy='84' r='28' fill='#fff' />
      <circle cx='40' cy='80' r='7' fill='#fff' />
      <circle cx='58' cy='80' r='7' fill='#fff' />
      <circle cx='38' cy='77' r='3' className='fill-current' stroke='none' />
      <circle cx='56' cy='77' r='3' className='fill-current' stroke='none' />
      <path d='M42 98q6 4 12 0' />
      <circle cx='144' cy='80' r='7' fill='#fff' />
      <circle cx='162' cy='80' r='7' fill='#fff' />
      <circle cx='142' cy='77' r='3' className='fill-current' stroke='none' />
      <circle cx='160' cy='77' r='3' className='fill-current' stroke='none' />
      <path d='M146 98q6 4 12 0' />
      <path d='M60 140q40-40 80 0' className='fill-current' />
      <circle cx='100' cy='72' r='34' className='fill-primary' />
      <circle cx='88' cy='66' r='10' fill='#fff' />
      <circle cx='112' cy='66' r='10' fill='#fff' />
      <circle cx='86' cy='62' r='4.5' className='fill-current' stroke='none' />
      <circle cx='110' cy='62' r='4.5' className='fill-current' stroke='none' />
      <ellipse cx='100' cy='90' rx='6' ry='7' className='fill-current' />
      <path d='M92 18v14M108 16v14' className='stroke-primary' strokeWidth={5} />
      <circle cx='92' cy='40' r='2.5' className='fill-primary' stroke='none' />
      <circle cx='108' cy='38' r='2.5' className='fill-primary' stroke='none' />
    </svg>
  )
}

export default UproarStickerCrowd
