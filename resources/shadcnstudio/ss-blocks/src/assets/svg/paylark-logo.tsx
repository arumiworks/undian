import type { SVGProps } from 'react'

const PaylarkLogo = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 32 32' fill='none' aria-hidden {...props}>
      <path d='M4 13.5V25a4 4 0 0 0 4 4h16a4 4 0 0 0 4-4V13.5l-9.6 7a4 4 0 0 1-4.8 0L4 13.5Z' fill='currentColor' />
      <path d='M8 3h16a2 2 0 0 1 2 2v7l-9 6.4a2 2 0 0 1-2 0L6 12V5a2 2 0 0 1 2-2Z' fill='currentColor' opacity='0.55' />
    </svg>
  )
}

export default PaylarkLogo
