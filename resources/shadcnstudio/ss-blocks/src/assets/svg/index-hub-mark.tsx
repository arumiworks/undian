import { useId } from 'react'
import type { SVGAttributes } from 'react'

type Point = [number, number]

const OUTER: Point[] = [
  [50, 2],
  [89.8, 25],
  [89.8, 71],
  [50, 94],
  [10.2, 71],
  [10.2, 25]
]

const INNER: Point[] = [
  [50, 9.4],
  [83.4, 28.7],
  [83.4, 67.3],
  [50, 86.6],
  [16.6, 67.3],
  [16.6, 28.7]
]

const FACETS: [string, string][] = [
  ['#d3d7dc', '#f4f6f8'],
  ['#8a9098', '#6c7179'],
  ['#5d626a', '#7a8089'],
  ['#9aa0a8', '#7c828a'],
  ['#e6e9ed', '#b9bec5'],
  ['#ffffff', '#dfe3e8']
]

const SLASH = 'M52.3 30.8H58.8L37.4 67.6H30.9Z'
const FOOT = 'M59.3 59H64L68.3 67.6H63.6Z'

const DEPTH = 4

const polygon = (points: Point[], dy = 0) => `M${points.map(([x, y]) => `${x} ${y + dy}`).join('L')}Z`

const IndexHubMark = (props: SVGAttributes<SVGElement>) => {
  const uid = useId().replace(/[^\w-]/g, '')

  const id = (name: string) => `${uid}${name}`
  const url = (name: string) => `url(#${uid}${name})`

  return (
    <svg viewBox='0 0 100 100' fill='none' aria-hidden {...props}>
      <defs>
        <linearGradient id={id('side')} x1='0' x2='0' y1='0' y2='1'>
          <stop offset='0.5' stopColor='#5a5f67' />
          <stop offset='1' stopColor='#2b2e33' />
        </linearGradient>
        {FACETS.map(([from, to], index) => {
          const [x1, y1] = OUTER[index]
          const [x2, y2] = OUTER[(index + 1) % OUTER.length]

          return (
            <linearGradient
              key={from + to}
              id={id(`facet${index}`)}
              gradientUnits='userSpaceOnUse'
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
            >
              <stop offset='0' stopColor={from} />
              <stop offset='1' stopColor={to} />
            </linearGradient>
          )
        })}
        <linearGradient id={id('face')} x1='0' x2='1' y1='0' y2='0'>
          <stop offset='0' stopColor='#aeb3ba' />
          <stop offset='0.18' stopColor='#dde1e6' />
          <stop offset='0.36' stopColor='#c3c8ce' />
          <stop offset='0.52' stopColor='#eef0f3' />
          <stop offset='0.7' stopColor='#bcc1c8' />
          <stop offset='0.86' stopColor='#d9dde2' />
          <stop offset='1' stopColor='#a9aeb5' />
        </linearGradient>
        <linearGradient id={id('shade')} x1='0' x2='0' y1='0' y2='1'>
          <stop offset='0' stopColor='#ffffff' stopOpacity='0.35' />
          <stop offset='0.45' stopColor='#ffffff' stopOpacity='0' />
          <stop offset='1' stopColor='#1d2026' stopOpacity='0.18' />
        </linearGradient>
        <radialGradient id={id('shine')} cx='0.34' cy='0.26' r='0.5'>
          <stop offset='0' stopColor='#ffffff' stopOpacity='0.55' />
          <stop offset='1' stopColor='#ffffff' stopOpacity='0' />
        </radialGradient>
        <linearGradient id={id('crease')} gradientUnits='userSpaceOnUse' x1='17' y1='10' x2='83' y2='86'>
          <stop offset='0' stopColor='#4b5058' stopOpacity='0.7' />
          <stop offset='1' stopColor='#ffffff' stopOpacity='0.9' />
        </linearGradient>
        <linearGradient id={id('edge')} gradientUnits='userSpaceOnUse' x1='10' y1='2' x2='90' y2='94'>
          <stop offset='0' stopColor='#ffffff' stopOpacity='0.9' />
          <stop offset='1' stopColor='#30343a' stopOpacity='0.8' />
        </linearGradient>
        <linearGradient id={id('wall')} gradientUnits='userSpaceOnUse' x1='30' y1='30' x2='70' y2='70'>
          <stop offset='0' stopColor='#40454c' />
          <stop offset='0.55' stopColor='#9ca1a9' />
          <stop offset='1' stopColor='#f3f5f7' />
        </linearGradient>
        <linearGradient id={id('hole')} x1='0' x2='0' y1='0' y2='1'>
          <stop offset='0' stopColor='#050506' />
          <stop offset='1' stopColor='#1c1d21' />
        </linearGradient>
        <filter id={id('brush')} x='0' y='0' width='1' height='1'>
          <feTurbulence type='fractalNoise' baseFrequency='0.004 0.32' numOctaves='2' seed='7' result='noise' />
          <feColorMatrix
            in='noise'
            type='matrix'
            values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.4 0 0 0 -0.19'
            result='dark'
          />
          <feColorMatrix
            in='noise'
            type='matrix'
            values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -0.4 0 0 0 0.24'
            result='light'
          />
          <feComposite in='dark' in2='SourceGraphic' operator='in' result='darkStreaks' />
          <feComposite in='light' in2='SourceGraphic' operator='in' result='lightStreaks' />
          <feMerge>
            <feMergeNode in='SourceGraphic' />
            <feMergeNode in='darkStreaks' />
            <feMergeNode in='lightStreaks' />
          </feMerge>
        </filter>
      </defs>

      <path d={polygon(OUTER, DEPTH)} fill={url('side')} stroke={url('side')} strokeWidth='2' strokeLinejoin='round' />

      {OUTER.map((point, index) => {
        const next = OUTER[(index + 1) % OUTER.length]

        return (
          <path
            key={point.join()}
            d={polygon([point, next, INNER[(index + 1) % INNER.length], INNER[index]])}
            fill={url(`facet${index}`)}
            stroke={url(`facet${index}`)}
            strokeWidth='0.3'
            strokeLinejoin='round'
          />
        )
      })}
      <path d={polygon(OUTER)} stroke={url('edge')} strokeWidth='0.7' strokeLinejoin='round' />

      <path d={polygon(INNER)} fill={url('face')} filter={url('brush')} />
      <path d={polygon(INNER)} fill={url('shade')} />
      <path d={polygon(INNER)} fill={url('shine')} />
      <path d={polygon(INNER)} stroke={url('crease')} strokeWidth='0.8' strokeLinejoin='round' />

      <g transform='translate(50 47.5) scale(1.12) translate(-49.6 -49.2)'>
        {[SLASH, FOOT].map(d => (
          <g key={d}>
            <path d={d} fill={url('wall')} stroke={url('wall')} strokeWidth='8' strokeLinejoin='round' />
            <path d={d} fill={url('hole')} stroke={url('hole')} strokeWidth='2.4' strokeLinejoin='round' />
          </g>
        ))}
      </g>
    </svg>
  )
}

export default IndexHubMark
