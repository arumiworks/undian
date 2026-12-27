/**
 * The procedural motherboard: routing out of the processor and every part placed around it.
 * Everything comes from one seed, so the board is identical on every load. Coordinates are
 * board space (x right, z toward the viewer), in world units. The chip's socket is 3.2 wide.
 */

export type Vec2 = [number, number]

type TraceType = {
  points: Vec2[]

  cum: number[]
  length: number

  origin: number

  group: number

  // traces laid side by side share one: light hops between buses, never within one
  bus: number
  width: number
  optimized: boolean
}

export type RouteGroupType = {
  id: number

  side: number

  angle: number
  traces: number[]

  main: number

  probe: Vec2[]

  reach: number

  optimized: boolean

  far: boolean

  uplink: boolean

  endNode: number
}

type SignalNodeType = { x: number; z: number; height: number; rest: number }

export type PartType = { x: number; z: number; w: number; d: number; h: number; y?: number }

type TraceIndexType = {
  samples: Float32Array

  cells: Map<number, number[]>
}

export type BoardLayoutType = {
  traces: TraceType[]
  groups: RouteGroupType[]
  nodes: SignalNodeType[]
  index: TraceIndexType

  remote: { left: number[]; right: number[] }
  vias: PartType[]
  parts: {
    ics: PartType[]
    memory: PartType[]
    chokes: PartType[]
    modules: PartType[]
    slots: PartType[]
    smd: PartType[]

    metal: PartType[]

    caps: PartType[]
  }
}

const SOCKET_HALF = 1.6
const TRACE_START = 1.68
const SEED = 20260928

const mulberry32 = (seed: number) => {
  let a = seed >>> 0

  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a

    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Rng = () => number

const range = (rng: Rng, a: number, b: number) => a + (b - a) * rng()
const S = Math.SQRT1_2

const DIRS: Vec2[] = [
  [1, 0],
  [S, S],
  [0, 1],
  [-S, S],
  [-1, 0],
  [-S, -S],
  [0, -1],
  [S, -S]
]

const dir = (k: number) => DIRS[((k % 8) + 8) % 8]

const density = (x: number, z: number) => {
  const r = Math.hypot(x * 0.85, z * 1.2)

  return 0.1 + 0.9 * Math.exp(-(r * r) / 30)
}

const normalOf = (a: Vec2, b: Vec2): Vec2 => {
  const dx = b[0] - a[0]
  const dz = b[1] - a[1]
  const l = Math.hypot(dx, dz) || 1

  return [-dz / l, dx / l]
}

export const offsetPolyline = (pts: Vec2[], d: number): Vec2[] => {
  if (d === 0) return pts.map(p => [p[0], p[1]])

  return pts.map((p, i) => {
    let n: Vec2

    if (i === 0) n = normalOf(pts[0], pts[1])
    else if (i === pts.length - 1) n = normalOf(pts[i - 1], pts[i])
    else {
      const na = normalOf(pts[i - 1], pts[i])
      const nb = normalOf(pts[i], pts[i + 1])
      let mx = na[0] + nb[0]
      let mz = na[1] + nb[1]
      const ml = Math.hypot(mx, mz) || 1

      mx /= ml
      mz /= ml
      const k = 1 / Math.max(0.3, mx * na[0] + mz * na[1])

      n = [mx * k, mz * k]
    }

    return [p[0] + n[0] * d, p[1] + n[1] * d]
  })
}

const dedupe = (pts: Vec2[]) =>
  pts.filter((p, i) => i === 0 || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 1e-4)

const cumulative = (pts: Vec2[]) => {
  const cum = [0]

  for (let i = 1; i < pts.length; i++)
    cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))

  return cum
}

const polyLength = (pts: Vec2[]) => {
  const cum = cumulative(pts)

  return cum[cum.length - 1]
}

const trimEnd = (pts: Vec2[], amount: number): Vec2[] => {
  const cum = cumulative(pts)
  const target = cum[cum.length - 1] - amount

  if (target <= 0.05) return pts.slice(0, 2)
  const out: Vec2[] = [pts[0]]

  for (let i = 1; i < pts.length; i++) {
    if (cum[i] >= target) {
      const f = (target - cum[i - 1]) / (cum[i] - cum[i - 1] || 1)

      out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f])

      return out
    }

    out.push(pts[i])
  }

  return out
}

const march = (start: Vec2, moves: [number, number][]): Vec2[] => {
  const pts: Vec2[] = [start]
  let [x, z] = start

  for (const [k, len] of moves) {
    if (len <= 0.001) continue
    const d = dir(k)

    x += d[0] * len
    z += d[1] * len
    pts.push([x, z])
  }

  return pts
}

export const pointAt = (trace: TraceType, s: number, out: Vec2) => {
  const { points, cum } = trace
  let i = 1

  while (i < cum.length - 1 && cum[i] < s) i++
  const f = Math.min(1, Math.max(0, (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1)))

  out[0] = points[i - 1][0] + (points[i][0] - points[i - 1][0]) * f
  out[1] = points[i - 1][1] + (points[i][1] - points[i - 1][1]) * f

  return out
}

const INDEX_CELL = 1
const INDEX_STEP = 0.25
const cellKey = (cx: number, cz: number) => (cx + 512) * 4096 + (cz + 512)

const buildIndex = (traces: TraceType[]): TraceIndexType => {
  const out: number[] = []
  const cells = new Map<number, number[]>()
  const p: Vec2 = [0, 0]

  traces.forEach((tr, ti) => {
    for (let s = 0; s <= tr.length; s += INDEX_STEP) {
      pointAt(tr, s, p)
      const i = out.length / 4
      const key = cellKey(Math.floor(p[0] / INDEX_CELL), Math.floor(p[1] / INDEX_CELL))

      out.push(p[0], p[1], ti, s)

      const bucket = cells.get(key)

      if (bucket) bucket.push(i)
      else cells.set(key, [i])
    }
  })

  return { samples: new Float32Array(out), cells }
}

export const tracesNear = (index: TraceIndexType, x: number, z: number, r: number) => {
  const best = new Map<number, { trace: number; s: number; d: number }>()
  const c0 = Math.floor((x - r) / INDEX_CELL)
  const c1 = Math.floor((x + r) / INDEX_CELL)
  const r0 = Math.floor((z - r) / INDEX_CELL)
  const r1 = Math.floor((z + r) / INDEX_CELL)

  for (let cx = c0; cx <= c1; cx++)
    for (let cz = r0; cz <= r1; cz++) {
      const bucket = index.cells.get(cellKey(cx, cz))

      if (!bucket) continue

      for (const i of bucket) {
        const sx = index.samples[i * 4]
        const sz = index.samples[i * 4 + 1]
        const d = Math.hypot(sx - x, sz - z)

        if (d > r) continue
        const trace = index.samples[i * 4 + 2]
        const prev = best.get(trace)

        if (!prev || d < prev.d) best.set(trace, { trace, s: index.samples[i * 4 + 3], d })
      }
    }

  return [...best.values()].sort((a, b) => a.d - b.d)
}

const BOUNDS = { minX: -16, maxX: 16, minZ: -18, maxZ: 10 }
const CELL = 0.05
const PART_ID = 30000

class Occupancy {
  cols = Math.ceil((BOUNDS.maxX - BOUNDS.minX) / CELL)
  rows = Math.ceil((BOUNDS.maxZ - BOUNDS.minZ) / CELL)
  cells = new Int16Array(this.cols * this.rows)

  private span(x: number, z: number, hw: number, hd: number) {
    return [
      Math.floor((x - hw - BOUNDS.minX) / CELL),
      Math.floor((x + hw - BOUNDS.minX) / CELL),
      Math.floor((z - hd - BOUNDS.minZ) / CELL),
      Math.floor((z + hd - BOUNDS.minZ) / CELL)
    ]
  }

  rectFree(x: number, z: number, hw: number, hd: number) {
    const [c0, c1, r0, r1] = this.span(x, z, hw, hd)

    if (c0 < 0 || r0 < 0 || c1 >= this.cols || r1 >= this.rows) return false

    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (this.cells[r * this.cols + c] !== 0) return false

    return true
  }

  fillRect(x: number, z: number, hw: number, hd: number, id: number) {
    const [c0, c1, r0, r1] = this.span(x, z, hw, hd)

    for (let r = Math.max(0, r0); r <= Math.min(this.rows - 1, r1); r++)
      for (let c = Math.max(0, c0); c <= Math.min(this.cols - 1, c1); c++) this.cells[r * this.cols + c] = id
  }

  discFree(x: number, z: number, rad: number, self: number) {
    const [c0, c1, r0, r1] = this.span(x, z, rad, rad)

    if (c0 < 0 || r0 < 0 || c1 >= this.cols || r1 >= this.rows) return false

    for (let r = r0; r <= r1; r++)
      for (let c = c0; c <= c1; c++) {
        const v = this.cells[r * this.cols + c]

        if (v === 0 || v === self) continue
        const cx = BOUNDS.minX + (c + 0.5) * CELL
        const cz = BOUNDS.minZ + (r + 0.5) * CELL

        if ((cx - x) ** 2 + (cz - z) ** 2 <= rad * rad) return false
      }

    return true
  }

  fillPath(pts: Vec2[], rad: number, id: number) {
    for (let i = 1; i < pts.length; i++) {
      const [ax, az] = pts[i - 1]
      const len = Math.hypot(pts[i][0] - ax, pts[i][1] - az)
      const steps = Math.max(1, Math.ceil(len / CELL))

      for (let s = 0; s <= steps; s++) {
        const f = s / steps
        const px = ax + (pts[i][0] - ax) * f
        const pz = az + (pts[i][1] - az) * f
        const [c0, c1, r0, r1] = this.span(px, pz, rad, rad)

        for (let r = Math.max(0, r0); r <= Math.min(this.rows - 1, r1); r++)
          for (let c = Math.max(0, c0); c <= Math.min(this.cols - 1, c1); c++) {
            const cx = BOUNDS.minX + (c + 0.5) * CELL
            const cz = BOUNDS.minZ + (r + 0.5) * CELL

            if ((cx - px) ** 2 + (cz - pz) ** 2 <= rad * rad && this.cells[r * this.cols + c] === 0)
              this.cells[r * this.cols + c] = id
          }
      }
    }
  }

  clip(pts: Vec2[], rad: number, self: number, skip = 0): Vec2[] {
    const out: Vec2[] = [pts[0]]
    let travelled = 0

    for (let i = 1; i < pts.length; i++) {
      const [ax, az] = pts[i - 1]
      const dx = pts[i][0] - ax
      const dz = pts[i][1] - az
      const len = Math.hypot(dx, dz)

      for (let s = CELL; s <= len; s += CELL) {
        if (travelled + s < skip) continue

        if (!this.discFree(ax + (dx / len) * s, az + (dz / len) * s, rad, self)) {
          const back = Math.max(0, s - 0.1)

          if (back > 0.02) out.push([ax + (dx / len) * back, az + (dz / len) * back])

          return out
        }
      }

      travelled += len
      out.push(pts[i])
    }

    return out
  }
}

export const generateBoardLayout = (): BoardLayoutType => {
  const rng = mulberry32(SEED)
  const grid = new Occupancy()
  const traces: TraceType[] = []
  const groups: RouteGroupType[] = []
  const vias: PartType[] = []

  const parts: BoardLayoutType['parts'] = {
    ics: [],
    memory: [],
    chokes: [],
    modules: [],
    slots: [],
    smd: [],
    metal: [],
    caps: []
  }

  const place = (list: PartType[], p: PartType, margin = 0.05) => {
    list.push(p)
    grid.fillRect(p.x, p.z, p.w / 2 + margin, p.d / 2 + margin, PART_ID)
  }

  const addLeads = (p: PartType, sides: 'x' | 'z' | 'all') => {
    const pitch = 0.09
    const len = 0.07

    if (sides !== 'z') {
      const n = Math.floor((p.d - 0.12) / pitch)

      for (let i = 0; i < n; i++) {
        const z = p.z - ((n - 1) * pitch) / 2 + i * pitch

        parts.metal.push({ x: p.x - p.w / 2 - len / 2, z, w: len, d: 0.028, h: 0.014 })
        parts.metal.push({ x: p.x + p.w / 2 + len / 2, z, w: len, d: 0.028, h: 0.014 })
      }
    }

    if (sides !== 'x') {
      const n = Math.floor((p.w - 0.12) / pitch)

      for (let i = 0; i < n; i++) {
        const x = p.x - ((n - 1) * pitch) / 2 + i * pitch

        parts.metal.push({ x, z: p.z - p.d / 2 - len / 2, w: 0.028, d: len, h: 0.014 })
        parts.metal.push({ x, z: p.z + p.d / 2 + len / 2, w: 0.028, d: len, h: 0.014 })
      }
    }
  }

  grid.fillRect(0, 0, SOCKET_HALF, SOCKET_HALF, PART_ID)

  for (const sx of [-1, 1])
    for (const z of [-0.98, 0.98]) place(parts.memory, { x: sx * 3.4, z, w: 0.52, d: 0.76, h: 0.09 })
  for (const x of [-1.38, 1.38]) place(parts.memory, { x, z: 3.35, w: 0.76, d: 0.52, h: 0.09 })

  for (let i = 0; i < 8; i++) {
    const x = -2.45 + i * 0.7

    place(parts.chokes, { x, z: -3.15, w: 0.5, d: 0.5, h: 0.13 })
    place(parts.smd, { x: x - 0.14, z: -2.62, w: 0.07, d: 0.13, h: 0.03 }, 0.02)
    place(parts.smd, { x: x + 0.14, z: -2.62, w: 0.07, d: 0.13, h: 0.03 }, 0.02)
  }

  for (const sx of [-1, 1]) {
    place(parts.modules, { x: sx * 6.4, z: -3.3, w: 1.8, d: 1.2, h: 0.13 })
    place(parts.modules, { x: sx * 5.9, z: 3.5, w: 1.3, d: 0.9, h: 0.11 })

    const ic: PartType = { x: sx * 5.25, z: sx * 1.35, w: 1.05, d: 1.05, h: 0.11 }

    place(parts.ics, ic, 0.12)
    addLeads(ic, 'all')
  }

  for (const sx of [-1, 1])
    for (const x of [10, 10.8]) {
      const slot: PartType = { x: sx * x, z: 0, w: 0.36, d: 9, h: 0.13 }

      place(parts.slots, slot)

      for (let i = 0; i < 44; i++) parts.metal.push({ x: slot.x, z: -4.3 + i * 0.2, w: 0.08, d: 0.05, h: 0.132 })
    }

  const pitch = 0.062
  const margin = 0.06

  const addBus = (opts: {
    start: Vec2
    moves: [number, number][]
    count: number
    side: number

    fan: number
    optimized: boolean
    far?: boolean
  }) => {
    const { count, fan } = opts
    const half = ((count - 1) * pitch) / 2
    const id = groups.length + 1
    const center = dedupe(grid.clip(march(opts.start, opts.moves), half + margin, id, 0.3))

    if (center.length < 2 || polyLength(center) < 0.6) return
    grid.fillPath(center, half + margin, id)

    const group: RouteGroupType = {
      id: groups.length,
      side: opts.side,
      angle: Math.atan2(opts.start[1], opts.start[0]),
      traces: [],
      main: 0,
      probe: [],
      reach: 0,
      optimized: opts.optimized,
      far: opts.far ?? false,
      uplink: false,
      endNode: -1
    }

    for (let i = 0; i < count; i++) {
      const offset = (i - (count - 1) / 2) * pitch

      const step = fan >= 0 ? count - 1 - i : i
      const pts = dedupe(trimEnd(offsetPolyline(center, offset), step * 0.07 + rng() * 0.04))
      const cum = cumulative(pts)

      group.traces.push(traces.length)
      traces.push({
        points: pts,
        cum,
        length: cum[cum.length - 1],
        origin: 0,
        group: group.id,
        bus: group.id,
        width: 0.021,
        optimized: opts.optimized
      })
      group.reach = Math.max(group.reach, cum[cum.length - 1])
      const end = pts[pts.length - 1]

      vias.push({ x: end[0], z: end[1], w: 0.032, d: 0.032, h: 0.006 })
    }

    group.main = group.traces[Math.floor(count / 2)]
    const main = traces[group.main]

    for (let s = 0.3; s < main.length; s += 0.4) group.probe.push(pointAt(main, s, [0, 0]))

    const outer = traces[group.traces[fan >= 0 ? count - 1 : 0]]

    for (let s = 0; s < 2; s++) {
      if (outer.length < 2.4 || rng() < 0.3) continue
      const at = range(rng, 0.3, 0.75) * outer.length
      const p = pointAt(outer, at, [0, 0])
      let seg = 1

      while (seg < outer.cum.length - 1 && outer.cum[seg] < at) seg++
      const a = outer.points[seg - 1]
      const b = outer.points[seg]
      const heading = Math.round((Math.atan2(b[1] - a[1], b[0] - a[0]) / Math.PI) * 4)
      const side1 = normalOf(a, b)

      const outward = fan >= 0 ? 1 : -1
      const kA = heading + 1
      const kB = heading - 1
      const dA = dir(kA)
      const kSpur = (dA[0] * side1[0] + dA[1] * side1[1]) * outward > 0 ? kA : kB

      const spurPts = dedupe(
        grid.clip(
          march(p, [
            [kSpur, range(rng, 0.35, 0.9)],
            [heading, range(rng, 0.3, 1.2)]
          ]),
          0.05,
          id,
          0.12
        )
      )

      if (spurPts.length < 2) continue
      grid.fillPath(spurPts, 0.05, id)
      const cum = cumulative(spurPts)

      group.traces.push(traces.length)
      traces.push({
        points: spurPts,
        cum,
        length: cum[cum.length - 1],
        origin: at,
        group: group.id,
        bus: group.id,
        width: 0.017,
        optimized: false
      })
      group.reach = Math.max(group.reach, at + cum[cum.length - 1])
      const end = spurPts[spurPts.length - 1]

      vias.push({ x: end[0], z: end[1], w: 0.038, d: 0.038, h: 0.006 })
    }

    groups.push(group)
  }

  const SIDES = [0, 2, 4, 6]
  const LANES = [-1.35, -0.9, -0.45, 0, 0.45, 0.9, 1.35]

  const SPREAD: [number, number][] = [
    [0, 0],
    [0.3, 0.5],
    [0.75, 1.05],
    [1.25, 1.6]
  ]

  SIDES.forEach((k0, side) => {
    const n = dir(k0)
    const tan = dir(k0 + 2)
    const back = side === 3

    LANES.forEach(t => {
      const sign = Math.sign(t)
      const rank = Math.round(Math.abs(t) / 0.45)
      const spread = range(rng, SPREAD[rank][0], SPREAD[rank][1])
      const roll = rng()

      const target = back
        ? range(rng, 1.8, 4)
        : t === 0
          ? range(rng, 12, 16)
          : roll < 0.35
            ? range(rng, 2, 4)
            : roll < 0.7
              ? range(rng, 4.5, 8)
              : range(rng, 9, 15)

      const moves: [number, number][] = [[k0, 0.18]]

      if (spread) moves.push([k0 + sign, spread])
      moves.push([k0, range(rng, 1, 2.4)])

      if (target > 6) moves.push([k0 + (sign || (rng() < 0.5 ? -1 : 1)), range(rng, 0.4, 1.3)])
      moves.push([k0, Math.max(0.5, target)])

      addBus({
        start: [n[0] * TRACE_START + tan[0] * t, n[1] * TRACE_START + tan[1] * t],
        moves,
        count: t === 0 ? 4 : 3 + Math.floor(rng() * 2),
        side,
        fan: sign,
        optimized: t === 0
      })
    })
  })

  for (const k of [1, 3, 5, 7]) {
    const d = dir(k)
    const back = d[1] < 0
    const settle = back ? (d[0] < 0 ? 4 : 0) : rng() < 0.5 ? k - 1 : k + 1

    addBus({
      start: [d[0] * 1.62 * Math.SQRT2, d[1] * 1.62 * Math.SQRT2],
      moves: back
        ? [
            [k, range(rng, 2.2, 2.8)],
            [settle, range(rng, 2.5, 3.5)],
            [k, range(rng, 0.8, 1.4)],
            [settle, range(rng, 2, 4)]
          ]
        : [
            [k, range(rng, 2, 3.6)],
            [settle, range(rng, 2.5, 7)]
          ],
      count: 3,
      side: Math.abs(d[0]) >= Math.abs(d[1]) ? (d[0] > 0 ? 0 : 2) : d[1] > 0 ? 1 : 3,
      fan: 0,
      optimized: false,
      far: back
    })
  }

  /**
   * Uplinks: the power stage walls in the back of the chip, so an uplink picks up where a side
   * route ends and climbs into the dark upper board. Laid before the fill below, which routes
   * around it; it has its own seed, so the rest of the board is generated unchanged.
   */
  const up = mulberry32(SEED ^ 0x0b1e)

  for (const sx of [-1, 1]) {
    const out = sx > 0 ? 7 : 5
    const inward = sx > 0 ? 5 : 7
    let placed = 0

    const starts = groups
      .filter(g => g.side === (sx > 0 ? 0 : 2) && !g.far)
      .map(g => ({ g, end: traces[g.main].points[traces[g.main].points.length - 1] }))
      .sort((a, b) => a.end[1] - b.end[1])

    for (const { g, end } of starts) {
      if (placed >= 2) break
      const id = 60000 + g.id
      let best: Vec2[] | null = null

      for (let attempt = 0; attempt < 40; attempt++) {
        const pick = (ks: number[]) => ks[Math.floor(up() * ks.length)]

        const moves: [number, number][] = [
          [pick([6, out]), range(up, 1, 2.4)],
          [6, range(up, 1.2, 3)],
          [pick([out, inward, 6]), range(up, 0.8, 2.2)],
          [6, range(up, 1.5, 3.5)],
          [pick([out, inward]), range(up, 0.6, 1.8)],
          [6, range(up, 1.5, 4)]
        ]

        const pts = dedupe(grid.clip(march([end[0], end[1]], moves), 0.1, id, 0.4))

        if (
          pts.length > 2 &&
          pts[pts.length - 1][1] < -10 &&
          (!best || pts[pts.length - 1][1] < best[best.length - 1][1])
        )
          best = pts
      }

      if (!best) continue
      grid.fillPath(best, 0.1, id)

      for (const offset of [-0.031, 0.031]) {
        const pts = dedupe(offsetPolyline(best, offset))
        const cum = cumulative(pts)

        traces.push({
          points: pts,
          cum,
          length: cum[cum.length - 1],
          origin: 0,
          group: -1,
          bus: id,
          width: 0.019,
          optimized: false
        })
        vias.push({ x: pts[pts.length - 1][0], z: pts[pts.length - 1][1], w: 0.034, d: 0.034, h: 0.006 })
      }

      g.uplink = true
      placed++
    }
  }

  for (let attempt = 0; attempt < 420; attempt++) {
    const x = range(rng, -14, 14)
    const z = range(rng, -10, 8.5)

    if (Math.hypot(x, z) < 2.3 || rng() > density(x, z)) continue
    const count = 2 + Math.floor(rng() * 3)
    const p = 0.06
    const half = ((count - 1) * p) / 2
    const k = Math.floor(rng() * 8)
    const turn = rng() < 0.5 ? -1 : 1
    const moves: [number, number][] = [[k, range(rng, 0.4, 1.6)]]

    if (rng() < 0.75) moves.push([k + turn, range(rng, 0.3, 1.1)])
    if (rng() < 0.5) moves.push([k, range(rng, 0.4, 1.8)])
    const id = 20000 + attempt

    if (!grid.discFree(x, z, half + 0.06, id)) continue
    const center = dedupe(grid.clip(march([x, z], moves), half + 0.06, id))

    if (center.length < 2 || polyLength(center) < 0.5) continue
    grid.fillPath(center, half + 0.06, id)

    for (let i = 0; i < count; i++) {
      const pts = dedupe(offsetPolyline(center, (i - (count - 1) / 2) * p))
      const cum = cumulative(pts)

      traces.push({
        points: pts,
        cum,
        length: cum[cum.length - 1],
        origin: 0,
        group: -1,
        bus: id,
        width: 0.016,
        optimized: false
      })

      for (const end of [pts[0], pts[pts.length - 1]]) vias.push({ x: end[0], z: end[1], w: 0.028, d: 0.028, h: 0.006 })
    }
  }

  const inRemote = (x: number, z: number) => Math.abs(x) > 3.6 && Math.abs(x) < 13.5 && z < -1.2 && z > -10.5
  const inFar = (x: number, z: number) => Math.abs(x) < 15.5 && z <= -9.2 && z > -17.5

  for (let attempt = 0; attempt < 520; attempt++) {
    const x = (rng() < 0.5 ? -1 : 1) * range(rng, 3.8, 13)
    const z = range(rng, -10, -1.4)
    const count = 2 + Math.floor(rng() * 3)
    const p = 0.058
    const half = ((count - 1) * p) / 2
    const k = [0, 4, 1, 3, 5, 7, 2, 6][Math.floor(rng() * 8)]
    const turn = rng() < 0.5 ? -1 : 1
    const moves: [number, number][] = [[k, range(rng, 0.6, 2)]]

    moves.push([k + turn, range(rng, 0.3, 1)])
    if (rng() < 0.7) moves.push([k, range(rng, 0.6, 2.4)])
    const id = 24000 + attempt

    if (!grid.discFree(x, z, half + 0.055, id)) continue
    const center = dedupe(grid.clip(march([x, z], moves), half + 0.055, id))

    if (center.length < 2 || polyLength(center) < 0.8) continue
    grid.fillPath(center, half + 0.055, id)

    for (let i = 0; i < count; i++) {
      const pts = dedupe(offsetPolyline(center, (i - (count - 1) / 2) * p))
      const cum = cumulative(pts)

      traces.push({
        points: pts,
        cum,
        length: cum[cum.length - 1],
        origin: 0,
        group: -1,
        bus: id,
        width: 0.016,
        optimized: false
      })

      for (const end of [pts[0], pts[pts.length - 1]]) vias.push({ x: end[0], z: end[1], w: 0.03, d: 0.03, h: 0.006 })
    }
  }

  for (let i = 0; i < 700; i++) {
    const x = (rng() < 0.5 ? -1 : 1) * range(rng, 3.8, 13)
    const z = range(rng, -10, -1.4)
    const small = rng() < 0.8
    const w = small ? range(rng, 0.08, 0.16) : range(rng, 0.3, 0.55)

    const p: PartType = small
      ? { x, z, w, d: w * 0.5, h: 0.026 }
      : { x, z, w, d: w * range(rng, 0.6, 1), h: range(rng, 0.04, 0.06) }

    if (!inRemote(x, z) || !grid.rectFree(p.x, p.z, p.w / 2 + 0.05, p.d / 2 + 0.05)) continue
    place(small ? parts.smd : parts.ics, p, 0.05)
    if (!small) addLeads(p, p.w > p.d ? 'z' : 'x')
  }

  const scatter = (
    attempts: number,
    list: PartType[],
    make: (x: number, z: number) => PartType,
    margin: number,
    after?: (p: PartType) => void
  ) => {
    for (let i = 0; i < attempts; i++) {
      const x = range(rng, -14.5, 14.5)
      const z = range(rng, -10.5, 9)

      if (Math.hypot(x, z) < 1.9 || rng() > density(x, z)) continue
      const p = make(x, z)

      if (!grid.rectFree(p.x, p.z, p.w / 2 + margin, p.d / 2 + margin)) continue
      place(list, p, margin)
      after?.(p)
    }
  }

  scatter(
    260,
    parts.ics,
    (x, z) => {
      const w = range(rng, 0.32, 0.7)

      return { x, z, w, d: w * range(rng, 0.6, 1.1), h: range(rng, 0.045, 0.075) }
    },
    0.1,
    p => addLeads(p, p.w > p.d ? 'z' : 'x')
  )

  scatter(
    90,
    parts.caps,
    (x, z) => {
      const r = range(rng, 0.09, 0.15)

      return { x, z, w: r, d: r, h: range(rng, 0.09, 0.16) }
    },
    0.06
  )

  scatter(
    2600,
    parts.smd,
    (x, z) => {
      const long = range(rng, 0.1, 0.17)
      const along = rng() < 0.5

      return { x, z, w: along ? long : long * 0.5, d: along ? long * 0.5 : long, h: 0.028 }
    },
    0.03,
    p => {
      const alongX = p.w > p.d
      const cap = alongX ? p.w * 0.2 : p.d * 0.2

      for (const s of [-1, 1])
        parts.metal.push(
          alongX
            ? { x: p.x + s * (p.w / 2 - cap / 2), z: p.z, w: cap, d: p.d * 1.02, h: 0.03 }
            : { x: p.x, z: p.z + s * (p.d / 2 - cap / 2), w: p.w * 1.02, d: cap, h: 0.03 }
        )
    }
  )

  for (let i = 0; i < 900; i++) {
    const x = range(rng, -13, 13)
    const z = range(rng, -9.5, 8)

    if (Math.hypot(x, z) < 1.9 || rng() > density(x, z) || !grid.rectFree(x, z, 0.04, 0.04)) continue
    grid.fillRect(x, z, 0.04, 0.04, PART_ID)
    vias.push({ x, z, w: 0.026, d: 0.026, h: 0.006 })
  }

  /**
   * The far board behind the headline: past the horizon the traces are invisible at rest. Light moving through them,
   * and the cursor, reveal them. A separate seed leaves everything generated above unchanged.
   */
  const far = mulberry32(SEED ^ 0x5eed)

  for (let attempt = 0; attempt < 760; attempt++) {
    const x = range(far, -15, 15)
    const z = range(far, -17.2, -9.4)
    const count = 2 + Math.floor(far() * 2)
    const p = 0.07
    const half = ((count - 1) * p) / 2
    const k = [0, 4, 0, 4, 1, 3, 5, 7, 2, 6][Math.floor(far() * 10)]
    const turn = far() < 0.5 ? -1 : 1
    const moves: [number, number][] = [[k, range(far, 0.8, 2.6)]]

    moves.push([k + turn, range(far, 0.3, 1.2)])
    if (far() < 0.7) moves.push([k, range(far, 0.8, 3)])
    const id = 40000 + attempt

    if (!inFar(x, z) || !grid.discFree(x, z, half + 0.07, id)) continue
    const center = dedupe(grid.clip(march([x, z], moves), half + 0.07, id))

    if (center.length < 2 || polyLength(center) < 1) continue
    grid.fillPath(center, half + 0.07, id)

    for (let i = 0; i < count; i++) {
      const pts = dedupe(offsetPolyline(center, (i - (count - 1) / 2) * p))
      const cum = cumulative(pts)

      traces.push({
        points: pts,
        cum,
        length: cum[cum.length - 1],
        origin: 0,
        group: -1,
        bus: id,
        width: 0.02,
        optimized: false
      })

      for (const end of [pts[0], pts[pts.length - 1]]) vias.push({ x: end[0], z: end[1], w: 0.034, d: 0.034, h: 0.006 })
    }
  }

  for (let i = 0; i < 520; i++) {
    const x = range(far, -15, 15)
    const z = range(far, -17.2, -9.4)
    const small = far() < 0.72
    const w = small ? range(far, 0.1, 0.2) : range(far, 0.35, 0.7)

    const p: PartType = small
      ? { x, z, w, d: w * 0.5, h: 0.026 }
      : { x, z, w, d: w * range(far, 0.6, 1), h: range(far, 0.04, 0.06) }

    if (!inFar(x, z) || !grid.rectFree(p.x, p.z, p.w / 2 + 0.06, p.d / 2 + 0.06)) continue
    place(small ? parts.smd : parts.ics, p, 0.06)
    if (!small) addLeads(p, p.w > p.d ? 'z' : 'x')
  }

  for (let i = 0; i < 260; i++) {
    const x = range(far, -15, 15)
    const z = range(far, -17.2, -9.4)

    if (!inFar(x, z) || !grid.rectFree(x, z, 0.05, 0.05)) continue
    grid.fillRect(x, z, 0.05, 0.05, PART_ID)
    vias.push({ x, z, w: 0.032, d: 0.032, h: 0.006 })
  }

  const NODE_SPOTS: [number, number, number, number][] = [
    [-8.5, -4.2, 1.5, 0.9],
    [-5.6, -6.5, 2.1, 0.55],
    [-3.1, -8.6, 2.4, 0.3],
    [-1.4, -5.4, 1.4, 0.35],
    [1.9, -7.2, 2.2, 0.3],
    [4.2, -5.1, 1.7, 0.5],
    [6.8, -7.8, 2.4, 0.6],
    [9.2, -3.6, 1.3, 0.85],
    [-11.2, -1.2, 1.2, 0.7],
    [11.6, 0.8, 1.1, 0.7],
    [-6.9, -9.9, 2.6, 0.45],
    [8.3, -10.4, 2.6, 0.45],
    [-9.8, -6.3, 1.9, 0.6],
    [-7.1, -2.9, 1.2, 0.75],
    [-11.9, -8.6, 2.3, 0.5],
    [9.9, -6.1, 1.9, 0.6],
    [7.3, -2.8, 1.2, 0.75],
    [11.6, -8.4, 2.3, 0.5],

    [-13.2, -12.4, 2.6, 0.4],
    [-9.4, -14.6, 3, 0.3],
    [-4.8, -12.8, 2.6, 0.2],
    [4.4, -14.2, 3, 0.2],
    [9.8, -12.2, 2.6, 0.3],
    [13.4, -15.2, 3, 0.4]
  ]

  const nodes: SignalNodeType[] = NODE_SPOTS.map(([x, z, height, rest]) => {
    let best = vias[0]
    let bestD = Infinity

    for (const v of vias) {
      const d = (v.x - x) ** 2 + (v.z - z) ** 2

      if (d < bestD) {
        bestD = d
        best = v
      }
    }

    return bestD < 1 ? { x: best.x, z: best.z, height, rest } : { x, z, height, rest }
  })

  for (const g of groups) {
    const main = traces[g.main]
    const end = main.points[main.points.length - 1]
    let best = -1
    let bestD = 3.2

    nodes.forEach((n, i) => {
      const d = Math.hypot(n.x - end[0], n.z - end[1])

      if (d < bestD) {
        bestD = d
        best = i
      }
    })

    g.endNode = best
  }

  const remote = { left: [] as number[], right: [] as number[] }

  traces.forEach((tr, i) => {
    const mid = tr.points[Math.floor(tr.points.length / 2)]

    if (tr.length > 1 && (inRemote(mid[0], mid[1]) || inFar(mid[0], mid[1])))
      (mid[0] < 0 ? remote.left : remote.right).push(i)
  })

  return { traces, groups, nodes, index: buildIndex(traces), remote, vias, parts }
}
