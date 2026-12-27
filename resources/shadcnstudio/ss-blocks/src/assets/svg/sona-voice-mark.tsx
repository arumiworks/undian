import { useId } from 'react'
import type { SVGProps } from 'react'

const SonaVoiceMark = (props: SVGProps<SVGSVGElement>) => {
  const id = useId()
  const gradient = `${id}-brand`

  return (
    <svg viewBox='0 0 32 32' aria-hidden {...props}>
      <defs>
        <linearGradient id={gradient} x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stopColor='#1f4ef0' />
          <stop offset='55%' stopColor='#2b5cf2' />
          <stop offset='100%' stopColor='#9cc3fd' />
        </linearGradient>
      </defs>
      <rect width='32' height='32' rx='10' fill={`url(#${gradient})`} />
      <rect x='8.5' y='12' width='3.5' height='8' rx='1.75' fill='#fff' />
      <rect x='14.25' y='7.5' width='3.5' height='17' rx='1.75' fill='#fff' />
      <rect x='20' y='10.5' width='3.5' height='11' rx='1.75' fill='#fff' opacity='0.85' />
    </svg>
  )
}

export default SonaVoiceMark
