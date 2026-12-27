import type { SVGAttributes } from 'react'

const CereonLogo = (props: SVGAttributes<SVGElement>) => {
  return (
    <svg viewBox='0 0 24 24' fill='none' aria-hidden {...props}>
      <path
        d='M8 2.6v1.9M12 2.6v1.9M16 2.6v1.9M8 19.5v1.9M12 19.5v1.9M16 19.5v1.9M2.6 8h1.9M2.6 12h1.9M2.6 16h1.9M19.5 12h1.9'
        stroke='currentColor'
        strokeWidth='1.2'
        strokeLinecap='round'
        opacity='0.5'
      />
      <path
        d='M18.6 10.3V6.9L17.1 5.4H6.9L5.4 6.9v10.2l1.5 1.5h10.2l1.5-1.5v-3.4'
        stroke='currentColor'
        strokeWidth='1.6'
        strokeLinejoin='round'
      />
      <path d='M12 9 15 12 12 15 9 12Z' fill='var(--crn-champagne,#d9c29b)' />
    </svg>
  )
}

export default CereonLogo
