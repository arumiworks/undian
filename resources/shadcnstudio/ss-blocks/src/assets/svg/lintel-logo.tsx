import type { SVGAttributes } from 'react'

const LintelLogo = (props: SVGAttributes<SVGElement>) => {
  return (
    <svg viewBox='0 0 28 28' fill='none' aria-hidden {...props}>
      <path d='M14 3H3v22h22V14' stroke='currentColor' strokeWidth='3' strokeLinecap='square' />
      <path d='M15 13V3.5M15 13.5A9.5 9.5 0 0 1 24.5 4' stroke='currentColor' strokeWidth='1.4' />
    </svg>
  )
}

export default LintelLogo
