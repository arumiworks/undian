import type { SVGAttributes } from 'react'

const CampaignflowLogo = (props: SVGAttributes<SVGElement>) => {
  return (
    <svg viewBox='0 0 28 28' fill='currentColor' aria-hidden {...props}>
      <rect x='2' y='4' width='14' height='20' rx='4' />
      <rect x='18' y='4' width='8' height='8' rx='2.5' fillOpacity='0.55' />
      <rect x='18' y='14' width='8' height='10' rx='2.5' fillOpacity='0.3' />
    </svg>
  )
}

export default CampaignflowLogo
