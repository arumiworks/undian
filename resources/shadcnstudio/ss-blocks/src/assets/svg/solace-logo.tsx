import type { SVGProps } from 'react'

// Centre petal first: the intro and the navbar draw it before the two sides
export const LOTUS_PETALS = [
  'M16 6c3 3.2 4.4 6.6 4.4 10S19 22.6 16 25c-3-2.4-4.4-5.6-4.4-9S13 9.2 16 6Z',
  'M11.8 12.6C8.6 12 5.6 12.6 3.5 14c.8 5.6 5.4 10.4 12.5 11',
  'M20.2 12.6c3.2-.6 6.2 0 8.3 1.4-.8 5.6-5.4 10.4-12.5 11'
]

const SolaceLogo = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg
      viewBox='0 0 32 32'
      fill='none'
      stroke='currentColor'
      strokeWidth={1.6}
      strokeLinejoin='round'
      aria-hidden
      {...props}
    >
      {LOTUS_PETALS.map(d => (
        <path key={d} d={d} />
      ))}
    </svg>
  )
}

export default SolaceLogo
