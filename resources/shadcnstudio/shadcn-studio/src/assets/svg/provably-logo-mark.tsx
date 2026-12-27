// React Imports
import { useId } from 'react'
import type { SVGAttributes } from 'react'

const ProvablyLogoMark = (props: SVGAttributes<SVGElement>) => {
  const id = useId()

  return (
    <svg viewBox='0 0 40 40' fill='none' aria-hidden {...props}>
      <defs>
        <linearGradient id={`${id}-tile`} x1='5' y1='5' x2='35' y2='35' gradientUnits='userSpaceOnUse'>
          <stop stopColor='#7a8bff' />
          <stop offset='0.55' stopColor='#5a4ff0' />
          <stop offset='1' stopColor='#8a4ff0' />
        </linearGradient>
        <linearGradient id={`${id}-dot`} x1='24' y1='25' x2='30' y2='31' gradientUnits='userSpaceOnUse'>
          <stop stopColor='#e2dfff' />
          <stop offset='1' stopColor='#c3bdfc' />
        </linearGradient>
      </defs>
      <rect x='5' y='5' width='30' height='30' rx='10' fill={`url(#${id}-tile)`} />
      <path
        d='M15 29V11h6.5a5.5 5.5 0 0 1 0 11H15'
        stroke='#fff'
        strokeWidth='3.4'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      <circle cx='27' cy='28' r='2.6' fill={`url(#${id}-dot)`} />
    </svg>
  )
}

export default ProvablyLogoMark
