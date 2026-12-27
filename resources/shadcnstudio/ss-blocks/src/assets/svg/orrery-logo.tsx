// React Imports
import type { SVGProps } from 'react'

const OrreryLogo = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 32 32' fill='none' aria-hidden {...props}>
      <circle cx='16' cy='16' r='13.5' stroke='currentColor' strokeWidth='1.6' />
      <ellipse cx='16' cy='16' rx='8.5' ry='8.5' stroke='currentColor' strokeWidth='1.2' strokeDasharray='1.6 2.4' />
      <circle cx='16' cy='16' r='4' fill='currentColor' />
      <circle cx='25.6' cy='6.4' r='3' fill='var(--primary)' />
    </svg>
  )
}

export default OrreryLogo
