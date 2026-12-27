import { APPS, MILESTONES, PEOPLE, TIMELINE } from '@/components/shadcn-studio/blocks/hero-section-69/data'

export type NodeKind = 'idea' | 'member' | 'app' | 'milestone' | 'goal' | 'task'

/**
 * tree: how a node joined the web, through its nearest earlier neighbour; web: a light cross link to another nearby
 * node; goal: the links that meet at launch
 */
export type EdgeKind = 'tree' | 'web' | 'goal'

export type WebNodeType = {
  id: number
  kind: NodeKind
  x: number
  y: number

  // Distance from the idea, 0 at the idea and 1 at the farthest node: drives the launch wave
  d: number

  // When the node appears, as a share of the build (0 → 1)
  birth: number

  // Index into PEOPLE of whoever this node belongs to
  owner: number

  // Index into PEOPLE, APPS or MILESTONES, by kind
  ref: number
  edges: number[]

  // A milestone whose label sits on its left, because the right had no room
  flip: boolean
}

export type WebEdgeType = {
  a: number
  b: number
  kind: EdgeKind

  // Control point of the edge's curve; at the midpoint, so every link is a straight line
  cx: number
  cy: number

  // When the link starts drawing and how long it takes, as shares of the build
  start: number
  dur: number
  seed: number
}

export type RectType = { x: number; y: number; w: number; h: number }

export type PointType = { x: number; y: number }

export type WebGraphType = { nodes: WebNodeType[]; edges: WebEdgeType[] }

type BuildOptions = {
  left: number
  right: number
  top: number
  bottom: number
  avoid: RectType[]
  origin: PointType
  goal: PointType
  count: number

  // An open spot that should hold a teammate rather than only dots, or null
  focus: PointType | null

  // Small screens: fewer people and apps, so every node keeps its room
  compact: boolean
}

// How long a link takes to draw, as a share of the build
const GROW = 0.02

// Seeded, so the same layout always grows the same web
const createRandom = (seed: number) => {
  let state = seed

  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)

    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const inRect = (x: number, y: number, rect: RectType, pad = 0) =>
  x > rect.x - pad && x < rect.x + rect.w + pad && y > rect.y - pad && y < rect.y + rect.h + pad

const overlaps = (a: RectType, b: RectType) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y

const distance = (a: PointType, b: PointType) => Math.hypot(a.x - b.x, a.y - b.y)

// Liang–Barsky: whether the segment a → b passes through the rectangle
const crosses = (a: PointType, b: PointType, rect: RectType) => {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const p = [-dx, dx, -dy, dy]
  const q = [a.x - rect.x, rect.x + rect.w - a.x, a.y - rect.y, rect.y + rect.h - a.y]
  let t0 = 0
  let t1 = 1

  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return false
      continue
    }

    const t = q[i] / p[i]

    if (p[i] < 0) {
      if (t > t1) return false
      if (t > t0) t0 = t
    } else {
      if (t < t0) return false
      if (t < t1) t1 = t
    }
  }

  return true
}

type SpecialType = { index: number; kind: NodeKind; ref: number; box: RectType | null; flip: boolean }

/**
 * Spreads points evenly over the free space and orders them as a wavefront out from the idea. People, apps and
 * milestones take points with room around them; every point joins through its nearest earlier neighbour, a few add
 * one light cross link, and no link runs through the copy. Clearances are in CSS pixels, like the DOM nodes.
 */
export const buildWeb = ({
  left,
  right,
  top,
  bottom,
  avoid,
  origin,
  goal,
  focus,
  count,
  compact
}: BuildOptions): WebGraphType => {
  const random = createRandom(41)
  const ideaBox = { x: origin.x - 46, y: origin.y - 46, w: 92, h: 92 }

  const goalBox = compact
    ? { x: goal.x - 96, y: goal.y - 100, w: 192, h: 140 }
    : { x: goal.x - 130, y: goal.y - 118, w: 260, h: 172 }

  const fixed = [...avoid, ideaBox, goalBox]
  const isBlocked = (x: number, y: number) => fixed.some(rect => inRect(x, y, rect))
  const points: (PointType & { d: number })[] = []

  for (let i = 0; i < count; i++) {
    let best: PointType | null = null
    let bestGap = -1

    for (let c = 0; c < 14; c++) {
      let x = 0
      let y = 0
      let guard = 0

      do {
        x = left + random() * (right - left)
        y = top + random() * (bottom - top)
      } while (isBlocked(x, y) && ++guard < 60)

      if (guard >= 60) continue

      let gap = Math.min(distance({ x, y }, origin), distance({ x, y }, goal))

      for (const point of points) gap = Math.min(gap, distance({ x, y }, point))

      if (gap > bestGap) {
        bestGap = gap
        best = { x, y }
      }
    }

    if (best) points.push({ ...best, d: distance(best, origin) })
  }

  const farthest = Math.max(...points.map(point => point.d), 1)

  const ordered = points
    .map(point => ({ point, key: point.d / farthest + random() * 0.12 }))
    .sort((a, b) => a.key - b.key)
    .map(entry => entry.point)

  const total = ordered.length
  const separation = compact ? 50 : 66
  const labelWidth = compact ? 100 : 120
  const specials: SpecialType[] = []
  const taken = new Set<number>()

  const labelBox = (point: PointType, flip: boolean): RectType => ({
    x: flip ? point.x - 22 - labelWidth : point.x + 22,
    y: point.y - 24,
    w: labelWidth,
    h: 48
  })

  const fits = (box: RectType) =>
    box.x >= left - 8 &&
    box.x + box.w <= right + 8 &&
    box.y >= top - 24 &&
    box.y + box.h <= bottom + 10 &&
    !fixed.some(rect => overlaps(box, rect)) &&
    !specials.some(special => inRect(ordered[special.index].x, ordered[special.index].y, box, 22)) &&
    !specials.some(special => special.box !== null && overlaps(box, special.box))

  const hasRoom = (point: PointType, spacing: number) =>
    specials.every(special => distance(ordered[special.index], point) >= spacing) &&
    !specials.some(special => special.box !== null && inRect(point.x, point.y, special.box, 20))

  /**
   * Takes the point nearest the wanted step in the build that has room for this node (and its label); a node that
   * finds none tries once more with the nodes allowed a little closer together
   */
  const place = (share: number, kind: NodeKind, ref: number, spacing = separation): boolean => {
    const start = Math.round(share * (total - 1))

    for (let k = 0; k < total; k++) {
      for (const index of k === 0 ? [start] : [start + k, start - k]) {
        if (index < 0 || index >= total || taken.has(index)) continue

        const point = ordered[index]

        if (!hasRoom(point, spacing)) continue

        let box: RectType | null = null
        let flip = false

        if (kind === 'milestone') {
          box = labelBox(point, false)

          if (!fits(box)) {
            flip = true
            box = labelBox(point, true)
            if (!fits(box)) continue
          }
        }

        taken.add(index)
        specials.push({ index, kind, ref, box, flip })

        return true
      }
    }

    return spacing === separation ? place(share, kind, ref, separation * 0.78) : false
  }

  // People join across the build, so each one grows their own patch of the web instead of crowding the idea
  const memberShares = compact
    ? [0.03, 0.2, 0.36, 0.52, 0.68]
    : [0.012, 0.06, 0.13, 0.21, 0.3, 0.4, 0.52, 0.66].slice(0, PEOPLE.length - 1)

  const appShares = compact
    ? [0.1, 0.27, 0.44, 0.6]
    : [0.035, 0.09, 0.16, 0.25, 0.34, 0.45, 0.58, 0.72].slice(0, APPS.length)

  // Milestones claim their room first: launch's links run from them, and their labels need the most space
  ;[0.3, 0.56, 0.8].slice(0, MILESTONES.length).forEach((share, i) => place(share, 'milestone', i))

  // The focus spot gets the teammate whose step in the build lies nearest to it, placed on the closest free point
  let focusRef = -1

  if (focus) {
    const near = ordered
      .map((point, index) => ({ index, d: distance(point, focus) }))
      .filter(({ index }) => !taken.has(index) && hasRoom(ordered[index], separation))
      .sort((a, b) => a.d - b.d)[0]

    if (near && near.d < separation * 2.5) {
      const share = near.index / Math.max(1, total - 1)

      focusRef =
        memberShares.reduce(
          (best, s, i) => (Math.abs(s - share) < Math.abs(memberShares[best] - share) ? i : best),
          0
        ) + 1
      taken.add(near.index)
      specials.push({ index: near.index, kind: 'member', ref: focusRef, box: null, flip: false })
    }
  }

  memberShares.forEach((share, i) => {
    if (i + 1 !== focusRef) place(share, 'member', i + 1)
  })
  appShares.forEach((share, i) => place(share, 'app', i))

  const specialAt = new Map(specials.map(special => [special.index, special]))

  // Tasks keep clear of the labels and give the bigger nodes a little air
  // Tasks also stay out of a band along the top and the far edges, where a lone dot reads as a stray
  const keepTask = (point: PointType) =>
    point.y > top + 90 &&
    point.x > left + 20 &&
    point.x < right - 60 &&
    specials.every(special => distance(ordered[special.index], point) >= 26) &&
    !specials.some(special => special.box !== null && inRect(point.x, point.y, special.box, 6))

  // A node's birth is when it shows; the link that brings it in starts drawing GROW earlier
  const birthAt = (i: number, d: number) => 0.07 + 0.84 * (0.5 * (i / Math.max(1, total - 1)) + 0.5 * d) + GROW
  const blank = { owner: 0, flip: false }

  const nodes: WebNodeType[] = [
    { ...blank, edges: [], id: 0, kind: 'idea' as NodeKind, ref: 0, x: origin.x, y: origin.y, d: 0, birth: 0 },
    ...ordered.flatMap((point, i) => {
      const special = specialAt.get(i)

      if (!special && !keepTask(point)) return []

      return [
        {
          ...blank,
          edges: [],
          id: 0,
          kind: special?.kind ?? ('task' as NodeKind),
          ref: special?.ref ?? i,
          flip: special?.flip ?? false,
          x: point.x,
          y: point.y,
          d: point.d / farthest,
          birth: birthAt(i, point.d / farthest)
        }
      ]
    }),
    { ...blank, edges: [], id: 0, kind: 'goal' as NodeKind, ref: 0, x: goal.x, y: goal.y, d: 1, birth: 0.955 + GROW }
  ].sort((a, b) => a.birth - b.birth)

  nodes.forEach((node, i) => {
    node.id = i
  })

  const edges: WebEdgeType[] = []
  const spacing = Math.sqrt(((right - left) * (bottom - top)) / Math.max(total, 1))
  const isClear = (a: PointType, b: PointType) => !avoid.some(rect => crosses(a, b, rect))

  const link = (a: WebNodeType, b: WebNodeType, kind: EdgeKind, start: number) => {
    edges.push({ a: a.id, b: b.id, kind, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, start, dur: GROW, seed: random() })
    a.edges.push(edges.length - 1)
    b.edges.push(edges.length - 1)
  }

  /**
   * A node that can't yet reach anyone without its link crossing the copy waits in the build until a node it can see
   * has joined, so no link is ever forced through the copy's clear zone; launch always comes last
   */
  const queue = nodes.slice(1)
  const joined: WebNodeType[] = [nodes[0]]

  while (queue.length) {
    const ready = queue.findIndex(node =>
      node.kind === 'goal' ? queue.length === 1 : joined.some(other => other.kind !== 'goal' && isClear(other, node))
    )

    const [node] = queue.splice(Math.max(0, ready), 1)

    node.birth = Math.max(node.birth, joined[joined.length - 1].birth + 0.002)
    joined.push(node)
  }

  joined.forEach((node, i) => {
    node.id = i
    nodes[i] = node
  })

  for (let i = 1; i < nodes.length; i++) {
    const node = nodes[i]

    const prior = nodes
      .slice(0, i)
      .filter(other => other.kind !== 'goal' && isClear(other, node))
      .map(other => ({ other, d: distance(other, node) }))
      .sort((a, b) => a.d - b.d)

    if (prior.length === 0) prior.push({ other: nodes[0], d: distance(nodes[0], node) })

    if (node.kind === 'goal') {
      nodes
        .filter(other => other.kind === 'milestone' && isClear(other, node))
        .forEach(other => link(other, node, 'goal', node.birth - GROW))
      prior
        .filter(({ other }) => other.kind !== 'milestone')
        .slice(0, 2)
        .forEach(({ other }) => link(other, node, 'goal', node.birth - GROW))
      continue
    }

    let parent = prior[0].other

    // People and apps tend to join through the idea or through a person
    if (node.kind === 'member' || node.kind === 'app') {
      const hub = prior.find(({ other }) => other.kind === 'idea' || other.kind === 'member')

      if (hub && hub.d < prior[0].d * 2.4) parent = hub.other
    }

    link(parent, node, 'tree', node.birth - GROW)

    // Only a few light cross links, so the web stays airy
    const extra = node.kind === 'milestone' ? 2 : node.kind === 'task' ? (random() < 0.45 ? 1 : 0) : 1
    const reach = spacing * (node.kind === 'milestone' ? 3 : 1.6)
    let added = 0

    for (const { other, d } of prior) {
      if (added >= extra || d > reach) break
      if (other === parent) continue
      link(node, other, 'web', node.birth)
      added++
    }
  }

  /**
   * No dead ends: a task dot with a single link gets a second one to the nearest node it can see; one that can't is
   * removed with its link, which can leave a neighbour needing the same, so it repeats until every dot sits between two
   */
  const deadEdges = new Set<number>()
  const deadNodes = new Set<number>()
  const liveDegree = (node: WebNodeType) => node.edges.reduce((sum, index) => sum + (deadEdges.has(index) ? 0 : 1), 0)

  const isLinked = (a: WebNodeType, b: WebNodeType) =>
    a.edges.some(index => !deadEdges.has(index) && (edges[index].a === b.id || edges[index].b === b.id))

  let hasChanged = true

  while (hasChanged) {
    hasChanged = false

    for (const node of nodes) {
      if (node.kind !== 'task' || deadNodes.has(node.id) || liveDegree(node) >= 2) continue

      const partner = nodes
        .filter(
          other =>
            other !== node &&
            other.kind !== 'goal' &&
            !deadNodes.has(other.id) &&
            !isLinked(node, other) &&
            isClear(node, other)
        )
        .map(other => ({ other, d: distance(other, node) }))
        .filter(({ d }) => d < spacing * 2.2)
        .sort((a, b) => a.d - b.d)[0]

      if (partner && liveDegree(node) === 1) {
        const [first, second] = partner.other.birth <= node.birth ? [partner.other, node] : [node, partner.other]

        link(first, second, 'web', second.birth)
      } else {
        node.edges.forEach(index => deadEdges.add(index))
        deadNodes.add(node.id)
      }

      hasChanged = true
    }
  }

  const kept = nodes.filter(node => !deadNodes.has(node.id))
  const newId = new Map(kept.map((node, i) => [node.id, i]))

  const keptEdges = edges
    .filter((_, index) => !deadEdges.has(index))
    .map(edge => ({ ...edge, a: newId.get(edge.a) ?? 0, b: newId.get(edge.b) ?? 0 }))

  kept.forEach((node, i) => {
    node.id = i
    node.edges = []
  })
  keptEdges.forEach((edge, index) => {
    kept[edge.a].edges.push(index)
    kept[edge.b].edges.push(index)
  })
  nodes.splice(0, nodes.length, ...kept)
  edges.splice(0, edges.length, ...keptEdges)

  // Everything belongs to the nearest person who had joined before it, so each teammate grows a patch of the web
  nodes.forEach((node, i) => {
    if (node.kind === 'member') {
      node.owner = node.ref

      return
    }

    let nearest = 0
    let nearestD = Infinity

    for (let j = 0; j < i; j++) {
      const other = nodes[j]

      if (other.kind !== 'member' && other.kind !== 'idea') continue

      const d = distance(other, node)

      if (d < nearestD) {
        nearestD = d
        nearest = other.kind === 'member' ? other.ref : 0
      }
    }

    node.owner = nearest
  })

  return { nodes, edges }
}

// What lights up when a node is hovered: its links and the nodes at their other ends
export const highlightFor = (graph: WebGraphType, id: number) => {
  const nodes = new Uint8Array(graph.nodes.length)
  const edges = new Uint8Array(graph.edges.length)

  nodes[id] = 1

  graph.nodes[id].edges.forEach(index => {
    edges[index] = 1
    nodes[graph.edges[index].a] = 1
    nodes[graph.edges[index].b] = 1
  })

  return { nodes, edges }
}

// A point on an edge at t (0 → 1), written into `out` so the frame loop allocates nothing
export const pointOnEdge = (graph: WebGraphType, edge: WebEdgeType, t: number, out: PointType) => {
  const a = graph.nodes[edge.a]
  const b = graph.nodes[edge.b]
  const u = 1 - t

  out.x = u * u * a.x + 2 * u * t * edge.cx + t * t * b.x
  out.y = u * u * a.y + 2 * u * t * edge.cy + t * t * b.y

  return out
}

export const formatDay = (share: number) => {
  const date = new Date(TIMELINE.start)

  date.setDate(date.getDate() + Math.round(Math.min(1, Math.max(0, share)) * TIMELINE.days))

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
