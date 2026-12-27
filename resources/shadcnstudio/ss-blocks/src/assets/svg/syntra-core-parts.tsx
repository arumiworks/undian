import type { SlabType } from '@/assets/svg/syntra-geometry'

import SyntraLeaves from '@/assets/svg/syntra-leaves'
import { CX, FACE_MATRIX, bodyPath, facePoint, project, topPath } from '@/assets/svg/syntra-geometry'

const ORANGE = '#FF7A2F'

type FaceProps = { slab: SlabType; side: 'left' | 'right'; u: number; v: number }

export const FaceMark = ({
  slab,
  side,
  u,
  v,
  w,
  h,
  fill,
  glow
}: FaceProps & { w: number; h: number; fill: string; glow?: boolean }) => {
  const [x, y] = facePoint(slab, side, u, v)

  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) matrix(${FACE_MATRIX[side]} 0 0)`}>
      {glow && (
        <rect
          x={-w / 2 - 2}
          y={-h / 2 - 3}
          width={w + 4}
          height={h + 6}
          rx={h}
          fill={fill}
          filter='url(#sy-blur-sm)'
          opacity='0.75'
        />
      )}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={fill} />
    </g>
  )
}

type PanelLineProps = {
  slab: SlabType
  side: 'left' | 'right'
  v: number
  from?: number
  to?: number
}

export const PanelLine = ({ slab, side, v, from = 0.14, to = 0.86 }: PanelLineProps) => {
  const [x1, y1] = facePoint(slab, side, from, v)
  const [x2, y2] = facePoint(slab, side, to, v)

  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke='var(--sy-s7)' strokeWidth='0.9' opacity='0.55' />
}

type FastenerProps = { slab: SlabType; x: number; y: number }

export const Fastener = ({ slab, x, y }: FastenerProps) => {
  const [px, py] = project(x, y, CX, slab.top)

  return (
    <g transform={`translate(${px.toFixed(2)} ${py.toFixed(2)}) matrix(${FACE_MATRIX.top} 0 0)`}>
      <circle r='6.5' fill='url(#sy-hole)' stroke='var(--sy-s5)' strokeWidth='1' />
    </g>
  )
}

export const SlabBody = ({ slab }: { slab: SlabType }) => {
  return (
    <g>
      <path d={bodyPath(slab)} fill='url(#sy-side)' />
      <path d={bodyPath(slab)} fill='url(#sy-side-shade)' />
      <path d={bodyPath(slab)} fill='none' stroke='var(--sy-s4)' strokeWidth='1' opacity='0.85' />
    </g>
  )
}

export const SlabTop = ({ slab, groove }: { slab: SlabType; groove?: number }) => {
  return (
    <g>
      <path d={topPath(slab)} fill='url(#sy-bevel)' stroke='var(--sy-s3)' strokeWidth='1' />
      <path d={topPath(slab, 4.5)} fill='url(#sy-top)' stroke='var(--sy-white)' strokeWidth='1' opacity='1' />
      {groove !== undefined && <path d={topPath(slab, groove)} fill='none' stroke='var(--sy-s2)' strokeWidth='1.2' />}
    </g>
  )
}

const LOGO_SIDE = ['#B24C19', '#C3531C', '#D15A1F', '#DC6022', '#E46525', '#EA6A28']
const LOGO_SCALE = 1.42

export const CoreLogo = ({ x, y }: { x: number; y: number }) => {
  const plane = (lift: number) => `translate(${x} ${y - lift}) matrix(${FACE_MATRIX.top} 0 0) scale(${LOGO_SCALE})`
  const top = LOGO_SIDE.length

  return (
    <g>
      <g transform={`${plane(0)} translate(2.4 2.4)`} opacity='0.22' filter='url(#sy-blur-sm)'>
        <SyntraLeaves fill='var(--sy-sh1)' />
      </g>
      {LOGO_SIDE.map((fill, k) => (
        <g key={fill} transform={plane(k)}>
          <SyntraLeaves fill={fill} />
        </g>
      ))}
      <g transform={plane(top)}>
        <rect x='-27' y='-27' width='54' height='54' fill='url(#sy-logo-top)' clipPath='url(#sy-mark-clip)' />
        <SyntraLeaves fill='none' stroke='#FFD3B4' />
      </g>
    </g>
  )
}

export const CoreDefs = () => {
  return (
    <defs>
      <linearGradient id='sy-side' x1='0' y1='0' x2='1' y2='0'>
        <stop offset='0' stopColor='var(--sy-c1)' />
        <stop offset='0.46' stopColor='var(--sy-c4)' />
        <stop offset='0.5' stopColor='var(--sy-c7)' />
        <stop offset='1' stopColor='var(--sy-c6)' />
      </linearGradient>
      <linearGradient id='sy-side-shade' x1='0' y1='0' x2='0' y2='1'>
        <stop offset='0.45' stopColor='var(--sy-sh2)' stopOpacity='0' />
        <stop offset='1' stopColor='var(--sy-sh2)' stopOpacity='0.16' />
      </linearGradient>
      <linearGradient id='sy-bevel' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0' stopColor='var(--sy-white)' />
        <stop offset='1' stopColor='var(--sy-c5)' />
      </linearGradient>
      <linearGradient id='sy-top' x1='0.1' y1='0' x2='0.9' y2='1'>
        <stop offset='0' stopColor='var(--sy-white)' />
        <stop offset='1' stopColor='var(--sy-c2)' />
      </linearGradient>
      <linearGradient id='sy-inlay' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0' stopColor='var(--sy-c3)' />
        <stop offset='1' stopColor='var(--sy-white)' />
      </linearGradient>
      <linearGradient id='sy-seam' x1='0' y1='0' x2='1' y2='0'>
        <stop offset='0' stopColor='#FFC59F' />
        <stop offset='0.5' stopColor={ORANGE} />
        <stop offset='1' stopColor='#FFA470' />
      </linearGradient>
      <linearGradient id='sy-slot' x1='0' y1='0' x2='0' y2='1'>
        <stop offset='0' stopColor='var(--sy-slot-a)' />
        <stop offset='1' stopColor='var(--sy-slot-b)' />
      </linearGradient>
      <linearGradient id='sy-logo-top' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0' stopColor='#FFB07C' />
        <stop offset='0.55' stopColor='#FF8442' />
        <stop offset='1' stopColor='#FF6E24' />
      </linearGradient>
      <clipPath id='sy-mark-clip'>
        <SyntraLeaves fill='#000' />
      </clipPath>
      <radialGradient id='sy-hole' cx='0.5' cy='0.4' r='0.7'>
        <stop offset='0' stopColor='var(--sy-c8)' />
        <stop offset='1' stopColor='var(--sy-c1)' />
      </radialGradient>
      <filter id='sy-blur-sm' x='-40%' y='-40%' width='180%' height='180%'>
        <feGaussianBlur stdDeviation='3.5' />
      </filter>
      <filter id='sy-blur-glow' x='-40%' y='-40%' width='180%' height='180%'>
        <feGaussianBlur stdDeviation='9' />
      </filter>
      <filter id='sy-blur-spill' x='-40%' y='-40%' width='180%' height='180%'>
        <feGaussianBlur stdDeviation='18' />
      </filter>
    </defs>
  )
}
