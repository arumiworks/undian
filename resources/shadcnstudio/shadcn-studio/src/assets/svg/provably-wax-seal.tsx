'use client'

// React Imports
import { useId } from 'react'
import type { Ref, SVGAttributes } from 'react'

// Third-party Imports
import { motion } from 'motion/react'

type ProvablyWaxSealProps = Omit<
  SVGAttributes<SVGElement>,
  'onAnimationStart' | 'onDrag' | 'onDragEnd' | 'onDragStart'
> & {
  top: string
  bottom: string

  lightRef?: Ref<SVGFEPointLightElement>

  glowRef?: Ref<SVGRadialGradientElement>

  active?: boolean
}

const C = 80

const buildBlob = () => {
  const drips = [
    { at: 0.7, size: 4.5, width: 0.22 },
    { at: 2.75, size: 3.4, width: 0.18 },
    { at: 4.95, size: 5.2, width: 0.26 }
  ]

  const points = Array.from({ length: 240 }, (_, i) => {
    const angle = (i / 240) * Math.PI * 2

    const drip = drips.reduce((sum, { at, size, width }) => {
      const distance = Math.atan2(Math.sin(angle - at), Math.cos(angle - at))

      return sum + size * Math.exp(-(distance * distance) / (2 * width * width))
    }, 0)

    const r = 67 + 1.6 * Math.sin(5 * angle + 1) + 1.1 * Math.sin(9 * angle + 2.4) + 0.7 * Math.sin(14 * angle) + drip

    return `${(C + r * Math.cos(angle)).toFixed(2)} ${(C + r * Math.sin(angle)).toFixed(2)}`
  })

  return `M${points.join('L')}Z`
}

const BLOB = buildBlob()

const arc = (radius: number, from: number, to: number, sweep: 0 | 1) => {
  const point = (deg: number) => {
    const rad = (deg * Math.PI) / 180

    return `${(C + radius * Math.cos(rad)).toFixed(2)} ${(C + radius * Math.sin(rad)).toFixed(2)}`
  }

  return `M${point(from)}A${radius} ${radius} 0 0 ${sweep} ${point(to)}`
}

const TOP_ARC = arc(36, 194, 346, 1)
const BOTTOM_ARC = arc(44.5, 166, 14, 0)

const TOP_LENGTH = ((36 * 152 * Math.PI) / 180) * 0.97
const BOTTOM_LENGTH = ((44.5 * 152 * Math.PI) / 180) * 0.97

const star = (cx: number, cy: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5
    const radius = i % 2 ? r * 0.45 : r

    return `${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`
  }).join(' ')

const ProvablyWaxSeal = ({ top, bottom, lightRef, glowRef, active = true, ...props }: ProvablyWaxSealProps) => {
  const id = useId()

  const ref = (name: string) => `url(#${id}-${name})`

  return (
    <svg viewBox='0 0 160 160' fill='none' aria-hidden {...props}>
      <defs>
        <radialGradient ref={glowRef} id={`${id}-wax`} cx='31.6%' cy='26.8%' r='75%'>
          <stop offset='0' stopColor='#8a82ff' />
          <stop offset='0.45' stopColor='#5a4ff0' />
          <stop offset='1' stopColor='#3127b0' />
        </radialGradient>
        <radialGradient id={`${id}-pool`} cx='60%' cy='62%' r='70%'>
          <stop offset='0' stopColor='#5f55f2' />
          <stop offset='1' stopColor='#4237d4' />
        </radialGradient>
        <filter id={`${id}-soft`} x='-60%' y='-10%' width='220%' height='120%'>
          <feGaussianBlur stdDeviation='3.5' />
        </filter>
        <clipPath id={`${id}-blob`}>
          <path d={BLOB} />
        </clipPath>
        <path id={`${id}-top`} d={TOP_ARC} />
        <path id={`${id}-bottom`} d={BOTTOM_ARC} />

        {/* Cast shadow on the page plus a glossy dome lit from the top left */}
        <filter id={`${id}-dome`} x='-15%' y='-15%' width='130%' height='130%'>
          <feGaussianBlur in='SourceAlpha' stdDeviation='4' result='height' />
          <feSpecularLighting
            in='height'
            surfaceScale='5'
            specularConstant='0.85'
            specularExponent='20'
            lightingColor='#ffffff'
            result='gloss'
          >
            <fePointLight ref={lightRef} x='34' y='22' z='110' />
          </feSpecularLighting>
          <feComposite in='gloss' in2='SourceAlpha' operator='in' result='glossIn' />
          <feComposite in='SourceGraphic' in2='glossIn' operator='arithmetic' k2='1' k3='0.6' result='lit' />
          <feDropShadow in='lit' dx='1.5' dy='3' stdDeviation='2.6' floodColor='#1d1670' floodOpacity='0.38' />
        </filter>

        {/* Pressed in: dark along the inner top-left edge, a catch-light along the inner bottom-right */}
        <filter id={`${id}-press`} x='-10%' y='-10%' width='120%' height='120%'>
          <feOffset in='SourceAlpha' dx='1.6' dy='1.8' result='down' />
          <feComposite in='SourceAlpha' in2='down' operator='out' result='topEdge' />
          <feGaussianBlur in='topEdge' stdDeviation='1.2' result='topSoft' />
          <feFlood floodColor='#1d1670' floodOpacity={active ? 0.75 : 0.4} />
          <feComposite in2='topSoft' operator='in' result='shade' />
          <feOffset in='SourceAlpha' dx='-1.2' dy='-1.3' result='up' />
          <feComposite in='SourceAlpha' in2='up' operator='out' result='bottomEdge' />
          <feGaussianBlur in='bottomEdge' stdDeviation='0.8' result='bottomSoft' />
          <feFlood floodColor='#c9c4ff' floodOpacity={active ? 0.7 : 0.35} />
          <feComposite in2='bottomSoft' operator='in' result='catch' />
          <feMerge>
            <feMergeNode in='SourceGraphic' />
            <feMergeNode in='shade' />
            <feMergeNode in='catch' />
          </feMerge>
          <feComposite in2='SourceAlpha' operator='in' />
        </filter>

        {/* Raised: lit top-left edge on the relief, small shadow cast down-right */}
        <filter id={`${id}-raise`} x='-10%' y='-10%' width='120%' height='120%'>
          <feOffset in='SourceAlpha' dx='0.7' dy='0.8' result='down' />
          <feComposite in='SourceAlpha' in2='down' operator='out' result='rim' />
          <feFlood floodColor='#d6d2ff' floodOpacity={active ? 0.9 : 0.4} />
          <feComposite in2='rim' operator='in' result='light' />
          <feGaussianBlur in='SourceAlpha' stdDeviation='0.5' result='blur' />
          <feOffset in='blur' dx='0.9' dy='1.1' result='drop' />
          <feFlood floodColor='#1d1670' floodOpacity={active ? 0.65 : 0.25} />
          <feComposite in2='drop' operator='in' result='cast' />
          <feMerge>
            <feMergeNode in='cast' />
            <feMergeNode in='SourceGraphic' />
            <feMergeNode in='light' />
          </feMerge>
        </filter>
      </defs>

      <path d={BLOB} fill={ref('wax')} filter={ref('dome')} />
      <circle cx={C} cy={C} r='54' fill={ref('pool')} filter={ref('press')} />

      <g fill='#6158f4' filter={ref('raise')}>
        <circle cx={C} cy={C} r='51' stroke='#6158f4' strokeWidth='2.4' fill='none' />
        <circle cx={C} cy={C} r='26.5' stroke='#6158f4' strokeWidth='2.2' fill='none' />
        <text fontSize='10.5' fontWeight='700'>
          <textPath href={`#${id}-top`} startOffset='1.5%' textLength={TOP_LENGTH} lengthAdjust='spacingAndGlyphs'>
            {top}
          </textPath>
        </text>
        <text fontSize='10.5' fontWeight='700'>
          <textPath
            href={`#${id}-bottom`}
            startOffset='1.5%'
            textLength={BOTTOM_LENGTH}
            lengthAdjust='spacingAndGlyphs'
          >
            {bottom}
          </textPath>
        </text>
        <polygon points={star(C - 39.5, C, 3.4)} />
        <polygon points={star(C + 39.5, C, 3.4)} />
        {/* The Provably mark struck into the centre: a raised tile with its P cut in */}
        <rect x='65' y='65' width='30' height='30' rx='9' />
        <path
          d='M75.5 88V72.5h5.5a4.6 4.6 0 0 1 0 9.2h-5.5'
          stroke='#4237d4'
          strokeWidth='2.8'
          strokeLinecap='round'
          strokeLinejoin='round'
          fill='none'
        />
      </g>
      {/* Light catching the wax: a soft band that sweeps across the seal every few seconds */}
      <g clipPath={ref('blob')}>
        <g transform='rotate(24 80 80)'>
          <motion.rect
            y='-40'
            width='22'
            height='240'
            fill='#fff'
            opacity='0.42'
            filter={ref('soft')}
            initial={{ x: -120 }}
            animate={{ x: 200 }}
            transition={{ duration: 1.5, ease: [0.45, 0, 0.25, 1], delay: 0.9, repeat: Infinity, repeatDelay: 3.8 }}
          />
        </g>
      </g>
    </svg>
  )
}

export default ProvablyWaxSeal
