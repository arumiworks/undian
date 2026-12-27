import type { SVGProps } from 'react'

const BlockmintLogoMark = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 32 32' fill='none' aria-hidden {...props}>
      <path d='M16 2.5 28 9.25 16 16 4 9.25Z' fill='#a457ff' />
      <path d='M4 9.25 16 16v13.5L4 22.75Z' fill='#830fff' />
      <path d='M16 16 28 9.25v13.5L16 29.5Z' fill='#5c0ab8' />
      <path d='M16 16 28 9.25M16 16 4 9.25M16 16v13.5' stroke='#c9a3ff' strokeOpacity='0.35' strokeWidth='0.6' />
      <path
        d='m17.4 25.7 3.4-5 2.4.15 3.4-7.8'
        stroke='#fff'
        strokeWidth='1.7'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      <circle cx='26.6' cy='13.05' r='1.5' fill='#fff' />
    </svg>
  )
}

export default BlockmintLogoMark
