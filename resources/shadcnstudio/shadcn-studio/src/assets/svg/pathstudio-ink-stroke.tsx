// React Imports
import type { SVGAttributes } from 'react'

export type StrokePointType = { x: number; y: number; speed: number }

export type StrokeGestureType = { rise: number; bow: number }

const SPACING = 3

const smoothstep = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))

  return t * t * (3 - 2 * t)
}

const round = (value: number) => Math.round(value * 10) / 10

type SampleType = { x: number; y: number; s: number; speed: number }

// Walks the drawn points at an even spacing, so the outline stays smooth however the pointer events arrived
const resample = (points: StrokePointType[]) => {
  const out: SampleType[] = []
  let s = 0
  let carry = 0

  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]
    const b = points[i]
    const length = Math.hypot(b.x - a.x, b.y - a.y)

    if (length === 0) continue

    let at = carry

    while (at <= length) {
      const t = at / length

      out.push({
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        s: s + at,
        speed: a.speed + (b.speed - a.speed) * t
      })
      at += SPACING
    }

    carry = at - length
    s += length
  }

  return out
}

// Joins outline points with curves through their midpoints, so the edge reads as one drawn line, not facets
const smoothPath = (points: { x: number; y: number }[]) =>
  points.reduce((d, point, index) => {
    if (index === 0) return `M${round(point.x)} ${round(point.y)}`

    const previous = points[index - 1]

    return `${d}Q${round(previous.x)} ${round(previous.y)} ${round((previous.x + point.x) / 2)} ${round((previous.y + point.y) / 2)}`
  }, '')

type PathstudioInkStrokeProps = Omit<SVGAttributes<SVGElement>, 'points'> & {
  points: StrokePointType[]

  // The pen's full weight in px, before pressure and tapering
  weight: number

  // The length the stroke will end at, once known, so its last stretch can thin to a point
  finalLength?: number

  // Where along the stroke, in px, that last thinning begins
  taperFrom?: number

  // The drawing box's size in px, so one unit is one pixel and the line keeps its weight
  box: { width: number; height: number }
}

const PathstudioInkStroke = ({ points, weight, finalLength, taperFrom, box, ...props }: PathstudioInkStrokeProps) => {
  // Vars
  const samples = resample(points)
  let d = ''

  if (samples.length > 1) {
    const length = samples[samples.length - 1].s
    const lead = Math.min(weight * 2.2, length * 0.3)

    const halfWidth = (sample: SampleType) => {
      const start = 0.25 + 0.75 * smoothstep(0, lead, sample.s)
      const pressure = Math.min(1.12, Math.max(0.78, 1.18 - sample.speed * 0.2))
      const end = finalLength ? 1 - 0.85 * smoothstep(taperFrom ?? finalLength * 0.6, finalLength, sample.s) : 1

      return (weight / 2) * start * pressure * end
    }

    const left: { x: number; y: number }[] = []
    const right: { x: number; y: number }[] = []

    samples.forEach((sample, index) => {
      const before = samples[Math.max(0, index - 2)]
      const after = samples[Math.min(samples.length - 1, index + 2)]
      const dx = after.x - before.x
      const dy = after.y - before.y
      const span = Math.hypot(dx, dy) || 1
      const half = halfWidth(sample)

      left.push({ x: sample.x - (dy / span) * half, y: sample.y + (dx / span) * half })
      right.push({ x: sample.x + (dy / span) * half, y: sample.y - (dx / span) * half })
    })

    // Each end closes with a round cap the width of the line there
    const capEnd = halfWidth(samples[samples.length - 1])
    const capStart = halfWidth(samples[0])
    const lastRight = right[right.length - 1]
    const firstLeft = left[0]

    d =
      `${smoothPath(left)}A${round(capEnd)} ${round(capEnd)} 0 0 0 ${round(lastRight.x)} ${round(lastRight.y)}` +
      `${smoothPath([...right].reverse()).replace(/^M/, 'L')}` +
      `A${round(capStart)} ${round(capStart)} 0 0 0 ${round(firstLeft.x)} ${round(firstLeft.y)}Z`
  }

  return (
    <svg viewBox={`0 0 ${box.width} ${box.height}`} overflow='visible' aria-hidden {...props}>
      {d && <path d={d} fill='currentColor' />}
    </svg>
  )
}

export default PathstudioInkStroke
