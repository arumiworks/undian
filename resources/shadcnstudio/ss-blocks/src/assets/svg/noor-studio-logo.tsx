import type { SVGProps } from 'react'

const NoorStudioLogo = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 32 32' aria-hidden {...props}>
      <rect x='1' y='1' width='30' height='30' rx='9' fill='currentColor' />
      <path
        d='M10 24v-8.5a6 6 0 0 1 12 0V24'
        fill='none'
        stroke='var(--background, #fbfbf8)'
        strokeWidth='3.6'
        strokeLinecap='round'
      />
      <circle cx='24.6' cy='7.6' r='2.6' fill='var(--primary, #ff6b00)' />
    </svg>
  )
}

export default NoorStudioLogo
