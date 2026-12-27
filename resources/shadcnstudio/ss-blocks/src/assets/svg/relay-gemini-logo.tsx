import { useId } from 'react'
import type { SVGProps } from 'react'

// The logo repeats on the page, so each copy needs its own gradient id
const RelayGeminiLogo = (props: SVGProps<SVGSVGElement>) => {
  const id = useId()

  return (
    <svg viewBox='0 0 16 16' aria-hidden {...props}>
      <defs>
        <linearGradient id={id} x1='0' y1='1' x2='1' y2='0'>
          <stop offset='0' stopColor='#1c7dff' />
          <stop offset='.55' stopColor='#6f7bff' />
          <stop offset='1' stopColor='#b36bf3' />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${id})`}
        d='M15 8.014A7.457 7.457 0 0 0 8.014 15h-.028A7.456 7.456 0 0 0 1 8.014v-.028A7.456 7.456 0 0 0 7.986 1h.028A7.457 7.457 0 0 0 15 7.986z'
      />
    </svg>
  )
}

export default RelayGeminiLogo
