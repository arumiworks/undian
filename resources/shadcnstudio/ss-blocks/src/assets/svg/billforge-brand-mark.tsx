import { useId } from 'react'
import type { SVGProps } from 'react'

export type ProductId = 'aeron' | 'stakup' | 'lumetra' | 'aura'

export type AddOnIconId = 'updates' | 'support' | 'client'

export type BrandId = ProductId | 'motionuikit' | AddOnIconId

// A gradient's stops, as [offset, colour]
type StopsType = [number, string][]

export type MarkGradientType =
  | { id: string; type: 'linear'; from: [number, number]; to: [number, number]; stops: StopsType }
  | { id: string; type: 'radial'; center: [number, number]; radius: number; stops: StopsType }

// One part of a mark: a path that is filled, stroked or both; a paint of `@<id>` uses that gradient
export type MarkShapeType = {
  d: string
  fill?: string
  stroke?: string
  width?: number
  opacity?: number
}

export type BrandMarkType = {
  tile: string
  edge?: string

  // The mark's own box, [x, y, width, height]
  viewBox: [number, number, number, number]

  // Space around the mark, as a share of the tile
  inset: number
  gradients?: MarkGradientType[]
  shapes: MarkShapeType[]
}

// A tile's corner radius, as a share of its size
export const MARK_RADIUS = 0.28

const ADD_ON = { tile: '#ebe8df', edge: '#d6d2c6', ink: '#1b1c18', width: 1.9 }

// Plain path data, so the paper's canvas draws the same marks as this SVG
export const BRAND_MARKS: Record<BrandId, BrandMarkType> = {
  motionuikit: {
    tile: '#141414',
    viewBox: [-8, -17.5, 304, 304],
    inset: 0.1,
    gradients: [
      {
        id: 'wave',
        type: 'linear',
        from: [32.0061, 214.88],
        to: [181.799, -2.0275],
        stops: [
          [0, '#ff9a2e'],
          [0.5, '#ffb414'],
          [1, '#ffe94d']
        ]
      },
      {
        id: 'core',
        type: 'linear',
        from: [32.9314, 63.7512],
        to: [160.871, 271.069],
        stops: [
          [0, '#ff3b30'],
          [0.45, '#ff7a1a'],
          [1, '#ffa31f']
        ]
      },
      {
        id: 'glow',
        type: 'radial',
        center: [246.938, 131.462],
        radius: 59,
        stops: [
          [0, '#ffe94d'],
          [0.5, '#ffa31f'],
          [1, '#ff3b30']
        ]
      }
    ],
    shapes: [
      {
        d: 'M32.0061 214.88C43.3204 158.08 65.949 54.704 98.1947 54.704C129.875 54.704 135.532 162.624 147.978 162.624C160.423 162.624 166.08 54.704 197.76 54.704C230.006 54.704 236.229 99.576 247.543 156.376',
        stroke: '@wave',
        width: 64
      },
      {
        d: 'M32.9314 206.887C44.2457 154.631 66.8743 58.0711 99.12 58.0711C126.274 58.0711 134.76 165.991 148.903 165.991C163.046 165.991 171.531 54.6631 198.686 54.6631C230.931 54.6631 236.589 94.9911 247.903 147.247',
        stroke: '@core',
        width: 37,
        opacity: 0.92
      },
      {
        d: 'M246.938 186.183C264.056 186.183 277.933 172.263 277.933 155.092C277.933 137.92 264.056 124 246.938 124C229.82 124 215.943 137.92 215.943 155.092C215.943 172.263 229.82 186.183 246.938 186.183Z',
        fill: '@glow'
      },
      {
        d: 'M251.639 130.072C268.492 130.072 282.186 143.781 282.186 160.732C282.186 177.683 268.492 191.392 251.639 191.392C234.786 191.392 221.092 177.683 221.092 160.732C221.092 143.781 234.786 130.072 251.639 130.072Z',
        fill: '#f6a117',
        stroke: '#ffffff',
        width: 12
      }
    ]
  },
  aeron: {
    tile: '#141414',
    viewBox: [0, 0, 40, 32],
    inset: 0.22,
    shapes: [
      { d: 'M17.2 2h5.6L39 30h-6.4L20 8.3 7.4 30H1L17.2 2Z', fill: '#f3f3f1' },
      { d: 'M18.6 30l4.3-7.4h6.3L24.9 30h-6.3Z', fill: '#f3f3f1' }
    ]
  },
  stakup: {
    tile: '#4675ff',
    viewBox: [0, 0, 24, 24],
    inset: 0.2,
    shapes: [
      {
        d: 'M10.2 2.5h10.1c1 0 1.6 1.1 1.1 1.9l-3.6 6.2c-.4.7-1.1 1.1-1.9 1.1H8.4l3.1-5.4H9.1c-.8 0-1.3-.9-.9-1.6l.6-1.1c.3-.7.9-1.1 1.4-1.1Z',
        fill: '#ffffff'
      },
      {
        d: 'M13.8 21.5H3.7c-1 0-1.6-1.1-1.1-1.9l3.6-6.2c.4-.7 1.1-1.1 1.9-1.1h7.5l-3.1 5.4h2.4c.8 0 1.3.9.9 1.6l-.6 1.1c-.3.7-.9 1.1-1.4 1.1Z',
        fill: '#ffffff'
      }
    ]
  },
  lumetra: {
    tile: '#0c1514',
    viewBox: [0, -1.3, 32, 32],
    inset: 0.2,
    gradients: [
      {
        id: 'teal',
        type: 'linear',
        from: [6, 2],
        to: [26, 30],
        stops: [
          [0, '#14b8a6'],
          [0.5, '#10b981'],
          [1, '#3b82f6']
        ]
      }
    ],
    shapes: [
      { d: 'M17.3 7.2 6.9 21.4', stroke: '@teal', width: 5.2 },
      { d: 'M11.4 7.2a5.9 5.9 0 1 0 11.8 0a5.9 5.9 0 1 0-11.8 0Z', fill: '@teal' },
      { d: 'M1 21.4a5.9 5.9 0 1 0 11.8 0a5.9 5.9 0 1 0-11.8 0Z', fill: '@teal' },
      { d: 'M20.7 22.6a5.4 5.4 0 1 0 10.8 0a5.4 5.4 0 1 0-10.8 0Z', fill: '@teal' }
    ]
  },
  aura: {
    tile: '#a589d1',
    viewBox: [8, 8, 24, 24],
    inset: 0.12,
    shapes: [
      { d: 'M12.5 29 19 11.6c.35-.95 1.65-.95 2 0L27.5 29', stroke: '#ffffff', width: 3.4 },
      { d: 'M17.2 23.4h7.4', stroke: '#ffffff', width: 2.4, opacity: 0.55 }
    ]
  },
  updates: {
    tile: ADD_ON.tile,
    edge: ADD_ON.edge,
    viewBox: [0, 0, 24, 24],
    inset: 0.24,
    shapes: [
      { d: 'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8', stroke: ADD_ON.ink, width: ADD_ON.width },
      { d: 'M21 3v5h-5', stroke: ADD_ON.ink, width: ADD_ON.width },
      { d: 'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16', stroke: ADD_ON.ink, width: ADD_ON.width },
      { d: 'M8 16H3v5', stroke: ADD_ON.ink, width: ADD_ON.width }
    ]
  },
  support: {
    tile: ADD_ON.tile,
    edge: ADD_ON.edge,
    viewBox: [0, 0, 24, 24],
    inset: 0.24,
    shapes: [
      {
        d: 'M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z',
        stroke: ADD_ON.ink,
        width: ADD_ON.width
      },
      { d: 'M21 16v2a4 4 0 0 1-4 4h-5', stroke: ADD_ON.ink, width: ADD_ON.width }
    ]
  },
  client: {
    tile: ADD_ON.tile,
    edge: ADD_ON.edge,
    viewBox: [0, 0, 24, 24],
    inset: 0.24,
    shapes: [
      { d: 'M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16', stroke: ADD_ON.ink, width: ADD_ON.width },
      {
        d: 'M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z',
        stroke: ADD_ON.ink,
        width: ADD_ON.width
      }
    ]
  }
}

type BillforgeBrandMarkProps = SVGProps<SVGSVGElement> & { brand: BrandId }

const BillforgeBrandMark = ({ brand, ...props }: BillforgeBrandMarkProps) => {
  const uid = useId()

  const mark = BRAND_MARKS[brand]
  const paint = (value?: string) => (value?.startsWith('@') ? `url(#${uid}-${value.slice(1)})` : (value ?? 'none'))

  return (
    <svg viewBox='0 0 100 100' aria-hidden {...props}>
      <rect width='100' height='100' rx={MARK_RADIUS * 100} fill={mark.tile} />
      {mark.edge && (
        <rect
          x='1'
          y='1'
          width='98'
          height='98'
          rx={MARK_RADIUS * 100 - 1}
          fill='none'
          stroke={mark.edge}
          strokeWidth='1'
          vectorEffect='non-scaling-stroke'
        />
      )}
      <svg
        x={mark.inset * 100}
        y={mark.inset * 100}
        width={100 - mark.inset * 200}
        height={100 - mark.inset * 200}
        viewBox={mark.viewBox.join(' ')}
      >
        {mark.gradients && (
          <defs>
            {mark.gradients.map(gradient => {
              const stops = gradient.stops.map(([offset, color]) => (
                <stop key={offset} offset={offset} stopColor={color} />
              ))

              return gradient.type === 'linear' ? (
                <linearGradient
                  key={gradient.id}
                  id={`${uid}-${gradient.id}`}
                  x1={gradient.from[0]}
                  y1={gradient.from[1]}
                  x2={gradient.to[0]}
                  y2={gradient.to[1]}
                  gradientUnits='userSpaceOnUse'
                >
                  {stops}
                </linearGradient>
              ) : (
                <radialGradient
                  key={gradient.id}
                  id={`${uid}-${gradient.id}`}
                  cx={gradient.center[0]}
                  cy={gradient.center[1]}
                  r={gradient.radius}
                  gradientUnits='userSpaceOnUse'
                >
                  {stops}
                </radialGradient>
              )
            })}
          </defs>
        )}
        {mark.shapes.map(shape => (
          <path
            key={shape.d}
            d={shape.d}
            fill={paint(shape.fill)}
            stroke={paint(shape.stroke)}
            strokeWidth={shape.width}
            strokeLinecap='round'
            strokeLinejoin='round'
            opacity={shape.opacity}
          />
        ))}
      </svg>
    </svg>
  )
}

export default BillforgeBrandMark
