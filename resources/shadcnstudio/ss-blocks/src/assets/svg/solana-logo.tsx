import { useId } from 'react'
import type { SVGAttributes } from 'react'

// From Iconify’s Web3 token icons (MIT)
const SolanaLogo = (props: SVGAttributes<SVGElement>) => {
  const uid = useId().replace(/[^\w-]/g, '')

  return (
    <svg viewBox='0 0 24 24' aria-hidden {...props}>
      <g fill='none'>
        <path
          fill={`url(#${uid}g0)`}
          d='M18.413 7.902a.62.62 0 0 1-.411.163H3.58c-.512 0-.77-.585-.416-.928l2.369-2.284a.6.6 0 0 1 .41-.169H20.42c.517 0 .77.59.41.935z'
        />
        <path
          fill={`url(#${uid}g1)`}
          d='M18.413 19.158a.62.62 0 0 1-.411.158H3.58c-.512 0-.77-.58-.416-.923l2.369-2.29a.6.6 0 0 1 .41-.163H20.42c.517 0 .77.586.41.928z'
        />
        <path
          fill={`url(#${uid}g2)`}
          d='M18.413 10.473a.62.62 0 0 0-.411-.158H3.58c-.512 0-.77.58-.416.923l2.369 2.29c.111.103.257.16.41.163H20.42c.517 0 .77-.586.41-.928z'
        />
        <defs>
          <linearGradient id={`${uid}g0`} x1='3.001' x2='21.459' y1='55.041' y2='54.871' gradientUnits='userSpaceOnUse'>
            <stop stopColor='#599db0' />
            <stop offset='1' stopColor='#47f8c3' />
          </linearGradient>
          <linearGradient id={`${uid}g1`} x1='3.001' x2='21.341' y1='9.168' y2='9.027' gradientUnits='userSpaceOnUse'>
            <stop stopColor='#c44fe2' />
            <stop offset='1' stopColor='#73b0d0' />
          </linearGradient>
          <linearGradient id={`${uid}g2`} x1='4.036' x2='20.303' y1='12.003' y2='12.003' gradientUnits='userSpaceOnUse'>
            <stop stopColor='#778cbf' />
            <stop offset='1' stopColor='#5dcdc9' />
          </linearGradient>
        </defs>
      </g>
    </svg>
  )
}

export default SolanaLogo
