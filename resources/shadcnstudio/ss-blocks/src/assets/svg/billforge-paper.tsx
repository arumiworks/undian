import { useId } from 'react'
import type { SVGProps } from 'react'

// Stage size in design px; the paper is centred in it
type BillforgePaperProps = SVGProps<SVGSVGElement> & {
  stageWidth: number
  stageHeight: number

  // Where the paper leaves the slot, and its width there
  top: number
  topWidth: number

  // Width where the strip starts to curl toward the viewer, and the curl's height and spread at the bottom edge
  curlStartWidth: number
  curlHeight: number
  curlWidth: number

  // A sheet torn off the machine: no shadow or lime light from the slot on it
  isLoose?: boolean
}

// The printed content is HTML on top, so it stays crisp
const BillforgePaper = ({
  stageWidth,
  stageHeight,
  top,
  topWidth,
  curlStartWidth,
  curlHeight,
  curlWidth,
  isLoose = false,
  ...props
}: BillforgePaperProps) => {
  const id = useId().replace(/:/g, '')

  const cx = stageWidth / 2
  const bottom = stageHeight
  const curlTop = bottom - curlHeight
  const hw0 = topWidth / 2
  const hw1 = curlStartWidth / 2
  const hw2 = curlWidth / 2
  const spread = hw2 - hw1
  const end = bottom + 16

  const outline = [
    `M${cx - hw0} ${top}`,
    `L${cx + hw0} ${top}`,
    `L${cx + hw1} ${curlTop}`,
    `C${cx + hw1 + 4} ${curlTop + curlHeight * 0.45} ${cx + hw1 + spread * 0.32} ${bottom - curlHeight * 0.1} ${cx + hw2} ${end}`,
    `L${cx - hw2} ${end}`,
    `C${cx - hw1 - spread * 0.32} ${bottom - curlHeight * 0.1} ${cx - hw1 - 4} ${curlTop + curlHeight * 0.45} ${cx - hw1} ${curlTop}`,
    'Z'
  ].join(' ')

  const span = bottom - top
  const at = (y: number) => Math.min(1, Math.max(0, (y - top) / span))
  const guideInset = 13

  return (
    <svg
      viewBox={`0 0 ${stageWidth} ${stageHeight}`}
      width={stageWidth}
      height={stageHeight}
      fill='none'
      aria-hidden
      {...props}
    >
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={outline} />
        </clipPath>

        <linearGradient id={`${id}-body`} x1='0' y1={top} x2='0' y2={bottom} gradientUnits='userSpaceOnUse'>
          <stop offset='0' stopColor='#e6e4dc' />
          <stop offset={at(top + 120)} stopColor='#f3f1eb' />
          <stop offset={at(curlTop - 80)} stopColor='#f1efe9' />
          <stop offset={at(curlTop + curlHeight * 0.3)} stopColor='#e7e5de' />
          <stop offset='1' stopColor='#f6f5f1' />
        </linearGradient>

        <linearGradient
          id={`${id}-edges`}
          x1={cx - hw1 - 4}
          y1='0'
          x2={cx + hw1 + 4}
          y2='0'
          gradientUnits='userSpaceOnUse'
        >
          <stop offset='0' stopColor='#3c3a32' stopOpacity='0.2' />
          <stop offset='0.07' stopColor='#3c3a32' stopOpacity='0' />
          <stop offset='0.93' stopColor='#3c3a32' stopOpacity='0' />
          <stop offset='1' stopColor='#3c3a32' stopOpacity='0.24' />
        </linearGradient>

        <linearGradient id={`${id}-edges-fade`} x1='0' y1={top} x2='0' y2={curlTop + 60} gradientUnits='userSpaceOnUse'>
          <stop offset='0.8' stopColor='#fff' />
          <stop offset='1' stopColor='#000' />
        </linearGradient>

        <mask id={`${id}-edges-mask`} maskUnits='userSpaceOnUse' x='0' y='0' width={stageWidth} height={stageHeight}>
          <rect x='0' y={top} width={stageWidth} height={curlTop + 60 - top} fill={`url(#${id}-edges-fade)`} />
        </mask>

        <linearGradient id={`${id}-slot`} x1='0' y1={top} x2='0' y2={top + 140} gradientUnits='userSpaceOnUse'>
          <stop offset='0' stopColor='#050704' stopOpacity='0.86' />
          <stop offset='0.07' stopColor='#11160c' stopOpacity='0.5' />
          <stop offset='0.3' stopColor='#1a2112' stopOpacity='0.16' />
          <stop offset='1' stopColor='#1a2112' stopOpacity='0' />
        </linearGradient>

        <linearGradient id={`${id}-lime`} x1='0' y1={top} x2='0' y2={top + 46} gradientUnits='userSpaceOnUse'>
          <stop offset='0' stopColor='#c4f07e' stopOpacity='0.32' />
          <stop offset='1' stopColor='#c4f07e' stopOpacity='0' />
        </linearGradient>

        <linearGradient
          id={`${id}-curl-sides`}
          x1={cx - hw2}
          y1='0'
          x2={cx + hw2}
          y2='0'
          gradientUnits='userSpaceOnUse'
        >
          <stop offset='0' stopColor='#26261f' stopOpacity='0.24' />
          <stop offset='0.24' stopColor='#26261f' stopOpacity='0.04' />
          <stop offset='0.5' stopColor='#26261f' stopOpacity='0' />
          <stop offset='0.76' stopColor='#26261f' stopOpacity='0.04' />
          <stop offset='1' stopColor='#26261f' stopOpacity='0.24' />
        </linearGradient>

        <linearGradient id={`${id}-curl-fade`} x1='0' y1={curlTop} x2='0' y2={bottom} gradientUnits='userSpaceOnUse'>
          <stop offset='0' stopColor='#000' />
          <stop offset='0.7' stopColor='#fff' />
        </linearGradient>

        <mask
          id={`${id}-curl-mask`}
          maskUnits='userSpaceOnUse'
          x='0'
          y='0'
          width={stageWidth}
          height={stageHeight + 40}
        >
          <rect x='0' y={curlTop} width={stageWidth} height={curlHeight + 40} fill={`url(#${id}-curl-fade)`} />
        </mask>

        <radialGradient
          id={`${id}-curl-light`}
          cx={cx}
          cy={bottom}
          r={hw2}
          gradientUnits='userSpaceOnUse'
          gradientTransform={`translate(${cx} ${bottom}) scale(0.8 0.36) translate(${-cx} ${-bottom})`}
        >
          <stop offset='0' stopColor='#ffffff' stopOpacity='0.7' />
          <stop offset='1' stopColor='#ffffff' stopOpacity='0' />
        </radialGradient>

        <linearGradient id={`${id}-sharp-fade`} x1='0' y1={curlTop} x2='0' y2={bottom} gradientUnits='userSpaceOnUse'>
          <stop offset='0.25' stopColor='#fff' />
          <stop offset='1' stopColor='#000' />
        </linearGradient>

        <mask id={`${id}-sharp`} maskUnits='userSpaceOnUse' x='0' y='0' width={stageWidth} height={stageHeight + 40}>
          <rect x='0' y='0' width={stageWidth} height={curlTop} fill='#fff' />
          <rect x='0' y={curlTop} width={stageWidth} height={curlHeight + 40} fill={`url(#${id}-sharp-fade)`} />
        </mask>

        <filter id={`${id}-soft`} x='-10%' y='-10%' width='120%' height='130%'>
          <feGaussianBlur stdDeviation='3.2' />
        </filter>

        <filter id={`${id}-grain`} x='0' y='0' width='100%' height='100%'>
          <feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' seed='7' />
          <feColorMatrix values='0 0 0 0 0.16  0 0 0 0 0.15  0 0 0 0 0.12  0 0 0 0.55 -0.2' />
        </filter>

        <linearGradient id={`${id}-light`} x1={cx - hw1} y1='0' x2={cx + hw1} y2='0' gradientUnits='userSpaceOnUse'>
          <stop offset='0.04' stopColor='#ffffff' stopOpacity='0' />
          <stop offset='0.22' stopColor='#ffffff' stopOpacity='0.22' />
          <stop offset='0.45' stopColor='#ffffff' stopOpacity='0.05' />
          <stop offset='0.8' stopColor='#2e2c24' stopOpacity='0' />
          <stop offset='0.96' stopColor='#2e2c24' stopOpacity='0.07' />
        </linearGradient>

        <linearGradient id={`${id}-bend`} x1='0' y1={curlTop - 20} x2='0' y2={bottom} gradientUnits='userSpaceOnUse'>
          <stop offset='0' stopColor='#2a281f' stopOpacity='0' />
          <stop offset='0.32' stopColor='#2a281f' stopOpacity='0.1' />
          <stop offset='0.62' stopColor='#2a281f' stopOpacity='0' />
        </linearGradient>
      </defs>

      <g mask={`url(#${id}-sharp)`}>
        <path d={outline} fill='#8f8b7e' transform='translate(3.2 1.5)' />
        <path d={outline} fill='#b4b0a3' transform='translate(1.8 0.6)' />
        <path d={outline} fill='#dcd9cf' transform='translate(-1.4 0)' />
      </g>

      <g filter={`url(#${id}-soft)`}>
        <g clipPath={`url(#${id}-clip)`}>
          <rect x='0' y={curlTop} width={stageWidth} height={curlHeight + 40} fill={`url(#${id}-body)`} />
          <rect
            x='0'
            y={curlTop}
            width={stageWidth}
            height={curlHeight + 40}
            fill={`url(#${id}-curl-sides)`}
            mask={`url(#${id}-curl-mask)`}
          />
          <rect x='0' y={curlTop} width={stageWidth} height={curlHeight + 40} fill={`url(#${id}-curl-light)`} />
        </g>
      </g>

      <g mask={`url(#${id}-sharp)`}>
        <g clipPath={`url(#${id}-clip)`}>
          <rect x='0' y={top} width={stageWidth} height={span + 20} fill={`url(#${id}-body)`} />
          <rect
            x={cx - hw1 - 4}
            y={top}
            width={hw1 * 2 + 8}
            height={curlTop + 60 - top}
            fill={`url(#${id}-edges)`}
            mask={`url(#${id}-edges-mask)`}
          />
          <rect
            x='0'
            y={curlTop}
            width={stageWidth}
            height={curlHeight + 40}
            fill={`url(#${id}-curl-sides)`}
            mask={`url(#${id}-curl-mask)`}
          />
          <rect x='0' y={curlTop} width={stageWidth} height={curlHeight + 40} fill={`url(#${id}-curl-light)`} />
          <rect
            x={cx - hw1}
            y={top}
            width={hw1 * 2}
            height={curlTop + 60 - top}
            fill={`url(#${id}-light)`}
            mask={`url(#${id}-edges-mask)`}
          />
          <rect x='0' y={curlTop - 20} width={stageWidth} height={curlHeight + 60} fill={`url(#${id}-bend)`} />
          <rect x='0' y={top} width={stageWidth} height={span + 20} filter={`url(#${id}-grain)`} opacity='0.2' />
          {!isLoose && <rect x='0' y={top} width={stageWidth} height='140' fill={`url(#${id}-slot)`} />}
          {!isLoose && <rect x='0' y={top} width={stageWidth} height='46' fill={`url(#${id}-lime)`} />}
        </g>
        <path d={outline} stroke='#1f1e18' strokeOpacity='0.3' strokeWidth='1' />
        <g stroke='#2b2a22' strokeOpacity='0.24' strokeWidth='1' strokeDasharray='1.4 4.6' strokeLinecap='round'>
          <path d={`M${cx - hw0 + guideInset} ${top + 34} L${cx - hw1 + guideInset} ${curlTop - 4}`} />
          <path d={`M${cx + hw0 - guideInset} ${top + 34} L${cx + hw1 - guideInset} ${curlTop - 4}`} />
        </g>
      </g>
    </svg>
  )
}

export default BillforgePaper
