import type { SVGProps } from 'react'

const RelayLogo = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 28 28' fill='none' aria-hidden {...props}>
      <rect width='28' height='28' rx='8' className='fill-foreground' />
      <path
        d='m8 9.5 4.5 4.5L8 18.5'
        className='stroke-background'
        strokeWidth='2.2'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      <rect x='14.5' y='16.4' width='6' height='2.2' rx='1.1' className='fill-primary' />
    </svg>
  )
}

export default RelayLogo
