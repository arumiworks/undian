import type { SVGAttributes } from 'react'

const WeftLogo = (props: SVGAttributes<SVGElement>) => {
  return (
    <svg viewBox='0 0 28 28' fill='none' aria-hidden {...props}>
      <path
        d='M5 21.5 14 6.5l9 15M5 21.5h18M14 6.5V15'
        stroke='currentColor'
        strokeOpacity='0.35'
        strokeWidth='1.6'
        strokeLinejoin='round'
        strokeLinecap='round'
      />
      <circle cx='14' cy='6.5' r='2.4' fill='currentColor' />
      <circle cx='23' cy='21.5' r='2.4' fill='currentColor' />
      <circle cx='5' cy='21.5' r='3.4' fill='#ff6a2b' />
      <circle cx='14' cy='15' r='1.8' fill='currentColor' />
    </svg>
  )
}

export default WeftLogo
