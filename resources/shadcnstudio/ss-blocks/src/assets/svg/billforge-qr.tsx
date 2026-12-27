import type { SVGProps } from 'react'

// The document's pay link; each link draws its own pattern
type BillforgeQrProps = SVGProps<SVGSVGElement> & {
  code: string
}

// A version-1 sized grid: 21 × 21 modules
export const QR_SIZE = 21

// A small seeded generator, so the same link always draws the same pattern on the server and in the browser
const seeded = (text: string) => {
  let state = 2166136261

  for (let index = 0; index < text.length; index++) state = Math.imul(state ^ text.charCodeAt(index), 16777619)

  return () => {
    state = Math.imul(state ^ (state >>> 15), 2246822507)
    state = Math.imul(state ^ (state >>> 13), 3266489909)
    state ^= state >>> 16

    return (state >>> 0) / 4294967296
  }
}

// Whether a module sits in one of the three corner finder squares (with their white margin)
const finder = (x: number, y: number) => {
  for (const [left, top] of [
    [0, 0],
    [QR_SIZE - 7, 0],
    [0, QR_SIZE - 7]
  ]) {
    const dx = x - left
    const dy = y - top

    if (dx >= -1 && dx <= 7 && dy >= -1 && dy <= 7) {
      if (dx < 0 || dy < 0 || dx > 6 || dy > 6) return 'gap'

      const ring = Math.min(dx, dy, 6 - dx, 6 - dy)

      return ring === 1 ? 'gap' : 'dark'
    }
  }

  return null
}

// Also drawn onto the 3D paper's texture, so both renderings print the same code
export const qrModules = (code: string) => {
  const random = seeded(code)
  const modules: [number, number][] = []

  for (let y = 0; y < QR_SIZE; y++) {
    for (let x = 0; x < QR_SIZE; x++) {
      const zone = finder(x, y)
      const isTiming = (x === 6 || y === 6) && zone === null
      const isDark = zone ? zone === 'dark' : isTiming ? (x + y) % 2 === 0 : random() > 0.52

      if (isDark) modules.push([x, y])
    }
  }

  return modules
}

const BillforgeQr = ({ code, ...props }: BillforgeQrProps) => {
  return (
    <svg viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`} shapeRendering='crispEdges' fill='currentColor' aria-hidden {...props}>
      {qrModules(code).map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />
      ))}
    </svg>
  )
}

export default BillforgeQr
