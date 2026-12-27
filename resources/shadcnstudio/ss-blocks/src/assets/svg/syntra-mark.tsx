import type { SVGProps } from 'react'

import SyntraLeaves from '@/assets/svg/syntra-leaves'

const SyntraMark = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='-27 -27 54 54' aria-hidden {...props}>
      <defs>
        <linearGradient id='sy-mark' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0' stopColor='#FF9A5C' />
          <stop offset='1' stopColor='#FF7A2F' />
        </linearGradient>
      </defs>
      <SyntraLeaves fill='url(#sy-mark)' fades />
    </svg>
  )
}

export default SyntraMark
