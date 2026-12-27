// React Imports
import type { SVGProps } from 'react'

const OrreryLogoFramer = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 256 384' aria-hidden {...props}>
      <path d='M0 0h256v128H128zm0 128h128l128 128H128v128L0 256z' />
    </svg>
  )
}

export default OrreryLogoFramer
