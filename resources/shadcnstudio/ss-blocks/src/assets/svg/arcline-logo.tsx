import type { SVGAttributes } from 'react'

const ArclineLogo = (props: SVGAttributes<SVGElement>) => {
  return (
    <svg viewBox='0 0 28 28' fill='none' aria-hidden {...props}>
      <rect x='0.5' y='0.5' width='27' height='27' rx='7' fill='currentColor' fillOpacity='0.12' />
      <rect x='0.5' y='0.5' width='27' height='27' rx='7' stroke='currentColor' strokeOpacity='0.45' />
      <path d='M6 8.5 15.5 14M6 19.5 15.5 14M6 14h9.5' stroke='currentColor' strokeWidth='1.6' strokeLinecap='round' />
      <rect x='17.4' y='11.4' width='5.2' height='5.2' rx='1' transform='rotate(45 20 14)' fill='currentColor' />
    </svg>
  )
}

export default ArclineLogo
