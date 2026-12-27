import type { SVGProps } from 'react'

const HOUSING = 'M3.5 1h17a3.5 3.5 0 0 1 0 7h-17a3.5 3.5 0 0 1 0-7Z'
const PAPER = 'M6 9.5h12v11l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4Z'

// A hovered `group` ancestor feeds the paper out a little further
const BillforgeLogo = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 24 23' fill='currentColor' aria-hidden {...props}>
      <path d={HOUSING} />
      <path
        d={PAPER}
        className='transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-[2px] motion-reduce:transition-none'
      />
    </svg>
  )
}

export default BillforgeLogo
