import { useId } from 'react'
import type { SVGProps } from 'react'

import { BODY, DISPLAY } from '@/components/shadcn-studio/blocks/hero-section-62/data'
import type { PacketColorsType } from '@/components/shadcn-studio/blocks/hero-section-62/data'

export const CruncheryLogo = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 32 32' aria-hidden {...props}>
      <path d='M5 6 L7.5 3 L10 6 L12.5 3 L15 6 L17.5 3 L20 6 L22.5 3 L25 6 L27 4 V28 H5 Z' className='fill-primary' />
      <path d='M5 8 H27' className='stroke-primary-foreground' strokeOpacity='0.7' strokeWidth='1.6' />
      <circle cx='12' cy='15' r='1.9' className='fill-primary-foreground' />
      <circle cx='20' cy='15' r='1.9' className='fill-primary-foreground' />
      <path
        d='M11 20 Q16 25 21 20'
        fill='none'
        className='stroke-primary-foreground'
        strokeWidth='2.2'
        strokeLinecap='round'
      />
    </svg>
  )
}

export const CruncheryTagCurl = (props: SVGProps<SVGSVGElement>) => {
  const id = useId()

  return (
    <svg viewBox='0 0 56 56' aria-hidden {...props}>
      <defs>
        <linearGradient id={`${id}-flap`} x1='0' y1='0' x2='0.5' y2='0.5'>
          <stop offset='0' stopColor='#ffffff' />
          <stop offset='0.7' stopColor='#f3e7cb' />
          <stop offset='1' stopColor='#d6c296' />
        </linearGradient>
      </defs>
      <polygon points='0,56 56,0 0,0' fill={`url(#${id}-flap)`} />
    </svg>
  )
}

export const CruncheryRibbon = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 300 60' preserveAspectRatio='none' aria-hidden {...props}>
      <polygon points='0,6 300,6 286,30 300,54 0,54 14,30' className='fill-primary' />
      <path
        d='M18 13 H282 M18 47 H282'
        className='stroke-primary-foreground'
        strokeOpacity='0.7'
        strokeWidth='1.5'
        strokeDasharray='5 4'
        vectorEffect='non-scaling-stroke'
      />
    </svg>
  )
}

export const CruncheryScribble = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 200 20' preserveAspectRatio='none' fill='none' aria-hidden {...props}>
      <path
        d='M3 12 C30 4 52 17 80 10 S130 3 158 11 S188 13 197 7'
        stroke='currentColor'
        strokeWidth='5'
        strokeLinecap='round'
        vectorEffect='non-scaling-stroke'
      />
    </svg>
  )
}

export const CruncheryMarkerArrow = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 60 50' fill='none' aria-hidden {...props}>
      <path
        d='M52 4 C46 22 32 34 10 40 M10 40 L20 31 M10 40 L22 45'
        stroke='currentColor'
        strokeWidth='2.6'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  )
}

const EDGE = Array.from({ length: 72 }, (_, i) => {
  const a = (i / 72) * Math.PI * 2
  const r = 88 + Math.sin(a * 5) * 2.2 + Math.sin(a * 11 + 1) * 1.4

  return `${(100 + Math.cos(a) * r).toFixed(1)},${(100 + Math.sin(a) * r).toFixed(1)}`
}).join(' ')

const PATCHES: [number, number, number, number, number][] = [
  [70, 62, 22, 12, -20],
  [128, 74, 18, 10, 30],
  [96, 118, 26, 14, 10],
  [146, 128, 16, 9, -35],
  [58, 128, 14, 9, 40],
  [110, 156, 20, 9, -10]
]

const CHIPS: [number, number, number, number][] = [
  [64, 80, 9, 10],
  [104, 60, 8, -20],
  [140, 92, 10, 35],
  [86, 104, 7, 60],
  [120, 124, 9, -15],
  [70, 146, 8, 25],
  [148, 150, 7, -40],
  [104, 168, 8, 15],
  [44, 108, 6, -10],
  [160, 116, 6, 50],
  [124, 40, 6, 20],
  [84, 36, 5, -30]
]

const chipPath = (cx: number, cy: number, s: number) =>
  `M${cx - s} ${cy + s * 0.5} Q${cx - s * 0.9} ${cy - s * 0.9} ${cx} ${cy - s} Q${cx + s * 1.1} ${cy - s * 0.6} ${cx + s} ${cy + s * 0.4} Q${cx + s * 0.2} ${cy + s * 1.1} ${cx - s} ${cy + s * 0.5} Z`

export const CruncheryCookie = (props: SVGProps<SVGSVGElement>) => {
  const id = useId()

  return (
    <svg viewBox='0 0 200 200' aria-hidden {...props}>
      <defs>
        <radialGradient id={`${id}-dough`} cx='0.42' cy='0.38' r='0.7'>
          <stop offset='0' stopColor='#f3c784' />
          <stop offset='0.55' stopColor='#dca15a' />
          <stop offset='0.88' stopColor='#c3853c' />
          <stop offset='1' stopColor='#9e6427' />
        </radialGradient>
        <radialGradient id={`${id}-chip`} cx='0.35' cy='0.3' r='0.8'>
          <stop offset='0' stopColor='#7a4a2b' />
          <stop offset='0.6' stopColor='#4a2716' />
          <stop offset='1' stopColor='#2b150b' />
        </radialGradient>
      </defs>

      <g>
        <polygon points={EDGE} fill={`url(#${id}-dough)`} />
        {PATCHES.map(([cx, cy, rx, ry, rot]) => (
          <ellipse
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            rx={rx}
            ry={ry}
            fill='#a8682b'
            fillOpacity='0.22'
            transform={`rotate(${rot} ${cx} ${cy})`}
          />
        ))}
        {CHIPS.map(([cx, cy, s, rot]) => (
          <path
            key={`${cx}-${cy}`}
            d={chipPath(cx, cy, s)}
            fill={`url(#${id}-chip)`}
            transform={`rotate(${rot} ${cx} ${cy})`}
          />
        ))}
        <polygon points={EDGE} fill='none' stroke='#8a541f' strokeOpacity='0.35' strokeWidth='2' />
      </g>
    </svg>
  )
}

type PacketProps = SVGProps<SVGSVGElement> & { colors: PacketColorsType; word: string; flavor: string; weight: string }

const LEFT = 4
const RIGHT = 116
const TEETH = 18

const crimp = (y: number, dir: 1 | -1) => {
  const step = (RIGHT - LEFT) / TEETH
  let d = `M${LEFT} ${y}`

  for (let i = 0; i < TEETH; i++) {
    d += ` L${LEFT + step * (i + 0.5)} ${y - dir * 5} L${LEFT + step * (i + 1)} ${y}`
  }

  return d
}

const TOP_SEAL = `${crimp(6, 1)} L${RIGHT} 20 L${LEFT} 20 Z`
const BOTTOM_SEAL = `${crimp(206, -1)} L${RIGHT} 192 L${LEFT} 192 Z`

const NUTS: [number, number, number][] = [
  [40, 150, 4],
  [58, 146, 3.5],
  [76, 151, 4],
  [48, 162, 3],
  [68, 163, 3.5],
  [86, 160, 3]
]

export const CruncheryPouch = ({ colors, word, flavor, weight, ...props }: PacketProps) => {
  const id = useId()

  return (
    <svg viewBox='0 0 120 212' aria-hidden {...props}>
      <defs>
        <linearGradient id={`${id}-pillow`} x1='0' x2='1' y1='0' y2='0'>
          <stop offset='0' stopColor='#000' stopOpacity='0.22' />
          <stop offset='0.14' stopColor='#fff' stopOpacity='0.32' />
          <stop offset='0.3' stopColor='#fff' stopOpacity='0.06' />
          <stop offset='0.7' stopColor='#fff' stopOpacity='0' />
          <stop offset='0.9' stopColor='#000' stopOpacity='0.08' />
          <stop offset='1' stopColor='#000' stopOpacity='0.26' />
        </linearGradient>
        <linearGradient id={`${id}-bar`} x1='0' x2='0' y1='0' y2='1'>
          <stop offset='0' stopColor='#e0a462' />
          <stop offset='1' stopColor={colors.accent} />
        </linearGradient>
      </defs>

      <rect x={LEFT} y='18' width={RIGHT - LEFT} height='176' fill={colors.base} />
      <path d={TOP_SEAL} fill={colors.base} />
      <path d={BOTTOM_SEAL} fill={colors.base} />
      <path d={TOP_SEAL} fill='#000' fillOpacity='0.08' />
      <path d={BOTTOM_SEAL} fill='#000' fillOpacity='0.08' />

      <path d={`M${LEFT} 128 C40 120 80 126 ${RIGHT} 116 V192 H${LEFT} Z`} fill={colors.band} fillOpacity='0.92' />

      <text
        x='60'
        y='38'
        textAnchor='middle'
        fontSize='6.5'
        fontWeight='700'
        letterSpacing='1.8'
        fill={colors.ink}
        className={BODY}
      >
        CRUNCHERY
      </text>
      <text x='60' y='66' textAnchor='middle' fontSize='21' fill={colors.ink} className={DISPLAY}>
        {word}
      </text>
      <text
        x='60'
        y='80'
        textAnchor='middle'
        fontSize='7'
        fontWeight='700'
        letterSpacing='1.2'
        fill={colors.ink}
        fillOpacity='0.85'
        className={`${BODY} uppercase`}
      >
        {flavor}
      </text>

      <g transform='rotate(-8 62 155)'>
        <rect x='26' y='142' width='74' height='28' rx='6' fill='#000' fillOpacity='0.2' transform='translate(2 3)' />
        <rect x='26' y='142' width='74' height='28' rx='6' fill={`url(#${id}-bar)`} />
        <rect x='26' y='142' width='74' height='8' rx='4' fill='#fff' fillOpacity='0.18' />
        {NUTS.map(([x, y, r]) => (
          <ellipse
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            rx={r}
            ry={r * 0.75}
            fill='#f3d6a1'
            stroke='#7a4519'
            strokeOpacity='0.35'
          />
        ))}
      </g>

      <circle cx='92' cy='106' r='11' fill='#2fa38f' />
      <circle cx='92' cy='106' r='8.5' fill='none' stroke='#fbf3e3' strokeWidth='0.8' strokeDasharray='2 1.5' />
      <text x='92' y='108.5' textAnchor='middle' fontSize='6.5' fill='#fbf3e3' className={DISPLAY}>
        REAL
      </text>

      <text x='16' y='186' fontSize='6.5' fontWeight='700' fill={colors.ink} fillOpacity='0.7' className={BODY}>
        {weight}
      </text>

      <rect x={LEFT} y='0' width={RIGHT - LEFT} height='212' fill={`url(#${id}-pillow)`} />
    </svg>
  )
}

const BAG_BODY = 'M10 16 H150 C156 72 158 140 151 196 C104 202 56 202 9 196 C2 140 4 72 10 16 Z'

const PIECES: [number, number, number, number, number][] = [
  [44, 160, 13, 9, -20],
  [68, 150, 14, 9, 15],
  [94, 158, 13, 9, -35],
  [118, 152, 12, 8, 25],
  [56, 176, 13, 8, 10],
  [82, 172, 14, 9, -10],
  [108, 178, 12, 8, 30],
  [132, 172, 10, 7, -15]
]

const RIDGES = Array.from({ length: 23 }, (_, i) => 14 + i * 6)

export const CruncheryBag = ({ colors, word, flavor, weight, ...props }: PacketProps) => {
  const id = useId()

  return (
    <svg viewBox='0 0 160 204' aria-hidden {...props}>
      <defs>
        <clipPath id={`${id}-body`}>
          <path d={BAG_BODY} />
        </clipPath>
        <radialGradient id={`${id}-volume`} cx='0.34' cy='0.3' r='0.85'>
          <stop offset='0' stopColor='#fff' stopOpacity='0.38' />
          <stop offset='0.45' stopColor='#fff' stopOpacity='0' />
          <stop offset='1' stopColor='#000' stopOpacity='0.26' />
        </radialGradient>
        <linearGradient id={`${id}-edges`} x1='0' x2='1' y1='0' y2='0'>
          <stop offset='0' stopColor='#000' stopOpacity='0.22' />
          <stop offset='0.1' stopColor='#000' stopOpacity='0' />
          <stop offset='0.9' stopColor='#000' stopOpacity='0' />
          <stop offset='1' stopColor='#000' stopOpacity='0.26' />
        </linearGradient>
        <radialGradient id={`${id}-piece`} cx='0.35' cy='0.3' r='0.8'>
          <stop offset='0' stopColor='#fff2d6' />
          <stop offset='0.5' stopColor={colors.accent} />
          <stop offset='1' stopColor='#7a4519' />
        </radialGradient>
      </defs>

      <path d={BAG_BODY} fill={colors.base} />

      <g clipPath={`url(#${id}-body)`}>
        <path d='M0 132 C40 120 120 126 160 116 V204 H0 Z' fill={colors.band} fillOpacity='0.92' />
        {PIECES.map(([x, y, rx, ry, rot]) => (
          <g key={`${x}-${y}`} transform={`rotate(${rot} ${x} ${y})`}>
            <ellipse cx={x} cy={y + 2} rx={rx} ry={ry} fill='#000' fillOpacity='0.22' />
            <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${id}-piece)`} />
          </g>
        ))}
        <rect x='0' y='0' width='160' height='204' fill={`url(#${id}-volume)`} />
        <rect x='0' y='0' width='160' height='204' fill={`url(#${id}-edges)`} />
        <path d='M14 188 C60 194 100 194 146 188' fill='none' stroke='#000' strokeOpacity='0.15' strokeWidth='1.2' />
      </g>

      <rect x='7' y='4' width='146' height='18' rx='2' fill={colors.base} />
      <rect x='7' y='4' width='146' height='18' rx='2' fill='#000' fillOpacity='0.1' />
      <path d={RIDGES.map(x => `M${x} 7 V19`).join(' ')} stroke='#fff' strokeOpacity='0.22' strokeWidth='1' />
      <path d='M7 26 H153' stroke='#000' strokeOpacity='0.12' strokeWidth='1.5' strokeDasharray='3 2' />
      <polygon points='7,22 12,24.5 7,27' fill='#000' fillOpacity='0.3' />

      <text
        x='80'
        y='44'
        textAnchor='middle'
        fontSize='7.5'
        fontWeight='700'
        letterSpacing='2'
        fill={colors.ink}
        className={BODY}
      >
        CRUNCHERY
      </text>
      <text x='80' y='74' textAnchor='middle' fontSize='24' fill={colors.ink} className={DISPLAY}>
        {word}
      </text>
      <text
        x='80'
        y='89'
        textAnchor='middle'
        fontSize='7.5'
        fontWeight='700'
        letterSpacing='1.2'
        fill={colors.ink}
        fillOpacity='0.85'
        className={`${BODY} uppercase`}
      >
        {flavor}
      </text>

      <circle cx='126' cy='108' r='13' fill='#2fa38f' />
      <circle cx='126' cy='108' r='10.5' fill='none' stroke='#fbf3e3' strokeWidth='0.8' strokeDasharray='2 1.5' />
      <text x='126' y='110.5' textAnchor='middle' fontSize='7.5' fill='#fbf3e3' className={DISPLAY}>
        REAL
      </text>

      <text x='22' y='112' fontSize='6.5' fontWeight='700' fill={colors.ink} fillOpacity='0.7' className={BODY}>
        {weight}
      </text>
    </svg>
  )
}

const CRACKERS: [number, number, number][] = [
  [46, 128, 19],
  [78, 132, 17],
  [62, 116, 18]
]

const HOLES: [number, number][] = [
  [-7, -5],
  [5, -7],
  [0, 2],
  [-6, 7],
  [7, 5]
]

export const CruncheryBox = ({ colors, word, flavor, weight, ...props }: PacketProps) => {
  const id = useId()

  return (
    <svg viewBox='0 0 172 160' aria-hidden {...props}>
      <defs>
        <linearGradient id={`${id}-front`} x1='0' x2='1' y1='0' y2='1'>
          <stop offset='0' stopColor='#fff' stopOpacity='0.24' />
          <stop offset='0.45' stopColor='#fff' stopOpacity='0' />
          <stop offset='1' stopColor='#000' stopOpacity='0.14' />
        </linearGradient>
        <linearGradient id={`${id}-side`} x1='0' x2='1' y1='0' y2='0'>
          <stop offset='0' stopColor='#000' stopOpacity='0.18' />
          <stop offset='1' stopColor='#000' stopOpacity='0.34' />
        </linearGradient>
        <radialGradient id={`${id}-cracker`} cx='0.4' cy='0.35' r='0.7'>
          <stop offset='0' stopColor='#f7d59a' />
          <stop offset='0.6' stopColor={colors.accent} />
          <stop offset='1' stopColor='#b77632' />
        </radialGradient>
      </defs>

      <polygon points='8,34 44,10 164,10 128,34' fill={colors.base} />
      <polygon points='8,34 44,10 164,10 128,34' fill='#fff' fillOpacity='0.3' />
      <polygon points='128,34 164,10 164,128 128,152' fill={colors.base} />
      <polygon points='128,34 164,10 164,128 128,152' fill={`url(#${id}-side)`} />
      <path d='M136 46 L156 33 M136 54 L156 41' stroke={colors.ink} strokeOpacity='0.35' strokeWidth='2' />

      <rect x='8' y='34' width='120' height='118' fill={colors.base} />
      <rect x='8' y='104' width='120' height='48' fill={colors.band} fillOpacity='0.9' />

      <text
        x='68'
        y='50'
        textAnchor='middle'
        fontSize='7'
        fontWeight='700'
        letterSpacing='2'
        fill={colors.ink}
        className={BODY}
      >
        CRUNCHERY
      </text>
      <text x='68' y='78' textAnchor='middle' fontSize='25' fill={colors.ink} className={DISPLAY}>
        {word}
      </text>
      <text
        x='68'
        y='92'
        textAnchor='middle'
        fontSize='7'
        fontWeight='700'
        letterSpacing='1.2'
        fill={colors.ink}
        fillOpacity='0.85'
        className={`${BODY} uppercase`}
      >
        {flavor}
      </text>

      <ellipse cx='64' cy='148' rx='40' ry='4' fill='#000' fillOpacity='0.16' />
      {CRACKERS.map(([x, y, r]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y + 2} r={r} fill='#000' fillOpacity='0.18' />
          <circle cx={x} cy={y} r={r} fill={`url(#${id}-cracker)`} />
          <circle cx={x} cy={y} r={r - 2.5} fill='none' stroke='#a86a2c' strokeOpacity='0.35' />
          {HOLES.map(([hx, hy]) => (
            <circle key={`${hx}-${hy}`} cx={x + hx} cy={y + hy} r='1.2' fill='#8f5822' fillOpacity='0.55' />
          ))}
        </g>
      ))}

      <circle cx='108' cy='118' r='12' fill='#2fa38f' />
      <circle cx='108' cy='118' r='9.5' fill='none' stroke='#fbf3e3' strokeWidth='0.8' strokeDasharray='2 1.5' />
      <text x='108' y='120.5' textAnchor='middle' fontSize='7' fill='#fbf3e3' className={DISPLAY}>
        REAL
      </text>

      <text
        x='122'
        y='147'
        textAnchor='end'
        fontSize='6'
        fontWeight='700'
        fill={colors.ink}
        fillOpacity='0.7'
        className={BODY}
      >
        {weight}
      </text>

      <rect x='8' y='34' width='120' height='118' fill={`url(#${id}-front)`} />
      <path d='M8 34 H128 L164 10' fill='none' stroke='#fff' strokeOpacity='0.45' strokeWidth='1' />
    </svg>
  )
}
