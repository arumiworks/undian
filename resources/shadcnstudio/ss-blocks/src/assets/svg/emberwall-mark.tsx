// React Imports
import type { SVGProps } from 'react'

const EmberwallMark = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 32 32' fill='none' aria-hidden {...props}>
      <path
        d='M4 11V4h7M21 4h7v7M28 21v7h-7M11 28H4v-7'
        stroke='currentColor'
        strokeWidth='2.6'
        strokeLinecap='square'
      />
      <circle cx='16' cy='16' r='7.2' stroke='var(--ew-amber)' strokeWidth='1.2' opacity='0.7' />
      <circle cx='16' cy='16' r='4' fill='var(--primary)' />
    </svg>
  )
}

export default EmberwallMark
