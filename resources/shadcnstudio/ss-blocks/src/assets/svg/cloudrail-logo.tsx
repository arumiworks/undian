import type { SVGProps } from 'react'

const CloudrailLogo = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='288 212 454 290' fill='none' aria-hidden {...props}>
      <defs>
        <linearGradient id='cr-mark-blue' x1='300' y1='220' x2='690' y2='495' gradientUnits='userSpaceOnUse'>
          <stop offset='0' stopColor='#0b7cff' />
          <stop offset='0.55' stopColor='#0b55f2' />
          <stop offset='1' stopColor='#0a3be0' />
        </linearGradient>
      </defs>
      <path
        d='M717 383C705 350 680 328 622 325C612 262 572 236 520 236C468 236 428 270 421 325H398C350 325 313 362 313 410C313 448 340 477 375 477H566'
        stroke='url(#cr-mark-blue)'
        strokeWidth='44'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      <path
        d='M375 434C390 414 406 400 434 398H580C585 398 587 401 585 405L571 430C569 434 566 436 562 436H377C374 436 373 435 375 434Z'
        fill='url(#cr-mark-blue)'
      />
      <path
        d='M621 383H670C675 383 678 387 676 391L660 434C658 440 653 443 647 443H607C601 443 597 438 600 433L612 389C614 385 617 383 621 383Z'
        fill='url(#cr-mark-blue)'
      />
    </svg>
  )
}

export default CloudrailLogo
