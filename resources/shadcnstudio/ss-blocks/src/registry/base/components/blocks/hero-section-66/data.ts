export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400&family=Geist:wght@400;500;600&display=swap'

export const STYLES = `
@font-face{font-family:'Dfl Geist Fallback';src:local('Arial');font-weight:100 450;size-adjust:102.6%;ascent-override:98.4%;descent-override:28.3%;line-gap-override:0%}
@font-face{font-family:'Dfl Geist Fallback';src:local('Arial');font-weight:451 900;size-adjust:105.1%;ascent-override:96.1%;descent-override:27.6%;line-gap-override:0%}
@property --dfl-bw{syntax:'<length>';inherits:true;initial-value:0px}
@property --dfl-u{syntax:'<length>';inherits:true;initial-value:0px}
@keyframes dfl-beep{50%{background-color:#34403a;box-shadow:inset 0 1px 1px rgb(0 0 0/.6)}}
@keyframes dfl-ping{from{opacity:1;box-shadow:0 0 0 0 rgb(74 222 128/.6)}to{opacity:0;box-shadow:0 0 0 7px rgb(74 222 128/0)}}
@keyframes dfl-spin{to{rotate:360deg}}
@keyframes dfl-type{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes dfl-appear{from{visibility:hidden}}
@keyframes dfl-live{50%{opacity:.35}}
[data-dfl-grain]{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0.6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
`

export const SANS = 'font-[family-name:Geist,"Dfl_Geist_Fallback",ui-sans-serif,system-ui,sans-serif]'
export const MONO = 'font-[family-name:"Geist_Mono",ui-monospace,SFMono-Regular,Menlo,monospace]'

export const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-solid focus-visible:outline-ring'

export const BUTTON_BASE = `h-auto gap-0 rounded-none border-0 bg-transparent p-0! text-base leading-[1.5] font-normal active:not-aria-[haspopup]:translate-y-0 ${FOCUS}`

export const KEY =
  'relative isolate h-11 rounded-[11px] bg-(image:--dfl-key-bg) px-5! text-[15px] font-medium tracking-[-0.01em] text-(color:--dfl-key-ink) [text-shadow:var(--dfl-key-text-shadow)] [box-shadow:var(--dfl-key-shadow)] transition-[translate,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] after:pointer-events-none after:absolute after:inset-0 after:-z-1 after:rounded-[inherit] after:bg-(color:--dfl-key-press) after:opacity-0 after:transition-opacity after:duration-200 after:content-[""] hover:translate-y-[1.5px] hover:text-(color:--dfl-key-ink) hover:[box-shadow:var(--dfl-key-shadow-hover)] hover:after:opacity-100 active:not-aria-[haspopup]:translate-y-[2.5px] active:[box-shadow:var(--dfl-key-shadow-active)] active:after:opacity-100 motion-reduce:hover:translate-y-0 motion-reduce:active:not-aria-[haspopup]:translate-y-0'

/**
 * The dials: copy, nav, the circuit board (chain chips, carved traces, the hub and its badges) and the green
 * beam that runs it. Colours live in index.css under @theme
 */

export type BeamStageType = 'start' | 'verified' | 'hub' | 'relayed'

export const BOARD = {
  width: 1671,
  height: 941,

  maxWidth: 2300,

  phoneWidth: 100,

  lift: 140,

  liftShort: 100,

  bottomGap: 48,

  rise: 0.5,

  chip: 64,
  chipMinPhone: 40,
  chipMin: 36,

  hub: { x: 835, y: 690, size: 112 },
  hubMin: 58
}

export const TRACES = {
  radius: 30,

  groove: 8,

  spacing: 80,

  base: [
    [-520, -620],
    [280, 180],
    [280, 290],
    [400, 410],
    [400, 530],
    [560, 690]
  ],

  decor: [
    [
      [805, 690],
      [750, 745],
      [540, 745],
      [-915, 2200]
    ],
    [
      [865, 690],
      [920, 745],
      [1130, 745],
      [2585, 2200]
    ]
  ],

  terminal: [
    [
      [835, 690],
      [835, 768]
    ],
    [
      [565, 846],
      [520, 846],
      [-834, 2200]
    ],
    [
      [1105, 846],
      [1150, 846],
      [2504, 2200]
    ]
  ]
} as const

export const SOURCES = [
  { id: 'ethereum', name: 'Ethereum', line: 0, segment: 1, at: 0.5, phone: true },
  { id: 'bitcoin', name: 'Bitcoin', line: 1, segment: 3, at: 0.5, phone: true },
  { id: 'solana', name: 'Solana', line: 2, segment: 1, at: 0.5, phone: false },
  { id: 'avalanche', name: 'Avalanche', line: 3, segment: 3, at: 0.5, phone: false }
] as const

export const TARGETS = [
  { id: 'arbitrum', name: 'Arbitrum', line: 0, segment: 1, at: 0.5, phone: true },
  { id: 'optimism', name: 'Optimism', line: 1, segment: 3, at: 0.5, phone: true },
  { id: 'base', name: 'Base', line: 2, segment: 1, at: 0.5, phone: false }
] as const

export const BEAM = {
  speed: 700,

  length: 200,

  trail: 0.38,

  hubHold: 0.3,

  process: 0.85,

  fade: 0.9,

  rest: 0.9,

  startDelay: 1.6,

  order: ['ethereum', 'bitcoin', 'solana', 'avalanche']
}

export const BADGES = {
  left: 'Verify',
  right: 'Relay',

  gap: 22,

  reach: 134
}

export const TERMINAL = {
  title: 'index — mainnet',

  top: 768,
  width: 540,

  rows: 6,

  lines: 14,

  commands: ['status', 'latest', 'events', 'send solana', 'help'],

  blocks: { ethereum: 21048337, bitcoin: 871204, solana: 301882415, avalanche: 53120998 } as Record<string, number>
}

export const EASE = [0.22, 1, 0.36, 1] as const

type Point = readonly [number, number]

type RouteType = { id: string; d: string; length: number }

const round = (value: number) => Math.round(value * 100) / 100

const roundedPath = (points: readonly Point[]) => {
  let d = `M${round(points[0][0])} ${round(points[0][1])}`
  let length = 0
  let [penX, penY] = points[0]

  points.slice(1).forEach(([x, y], index) => {
    const next = points[index + 2]

    if (!next) {
      d += ` L${round(x)} ${round(y)}`
      length += Math.hypot(x - penX, y - penY)

      return
    }

    const [prevX, prevY] = points[index]
    const inLength = Math.hypot(x - prevX, y - prevY)
    const outLength = Math.hypot(next[0] - x, next[1] - y)
    const inX = (x - prevX) / inLength
    const inY = (y - prevY) / inLength
    const outX = (next[0] - x) / outLength
    const outY = (next[1] - y) / outLength
    const turn = Math.acos(Math.min(Math.max(inX * outX + inY * outY, -1), 1))

    const cut = turn ? Math.min(TRACES.radius * Math.tan(turn / 2), inLength / 2, outLength / 2) : 0
    const startX = x - inX * cut
    const startY = y - inY * cut
    const endX = x + outX * cut
    const endY = y + outY * cut

    d += ` L${round(startX)} ${round(startY)} Q${round(x)} ${round(y)} ${round(endX)} ${round(endY)}`
    length += Math.hypot(startX - penX, startY - penY) + (turn ? (cut / Math.tan(turn / 2)) * turn : 0)
    penX = endX
    penY = endY
  })

  return { d, length: round(length) }
}

const HUB: Point = [BOARD.hub.x, BOARD.hub.y]

const intersect = ([px, py]: Point, [ux, uy]: Point, [qx, qy]: Point, [vx, vy]: Point): Point => {
  const t = ((qx - px) * vy - (qy - py) * vx) / (ux * vy - uy * vx)

  return [px + ux * t, py + uy * t]
}

const ribbonLine = (distance: number): Point[] => {
  const base = TRACES.base as readonly Point[]

  const stretches = base.slice(1).map((end, index): [Point, Point] => {
    const start = base[index]
    const length = Math.hypot(end[0] - start[0], end[1] - start[1])
    const ux = (end[0] - start[0]) / length
    const uy = (end[1] - start[1]) / length

    return [
      [start[0] - uy * distance, start[1] + ux * distance],
      [ux, uy]
    ]
  })

  const corners = stretches.slice(1).map(([q, v], index) => intersect(...stretches[index], q, v))
  const [last, [ux, uy]] = stretches[stretches.length - 1]
  const reach = (HUB[1] - last[1]) / uy

  return [stretches[0][0], ...corners, [last[0] + ux * reach, HUB[1]]]
}

const mirror = (points: Point[]): Point[] => points.map(([x, y]) => [HUB[0] * 2 - x, y])

const LEFT = SOURCES.map(source => ribbonLine(source.line * TRACES.spacing))
const RIGHT = TARGETS.map(target => mirror(ribbonLine(target.line * TRACES.spacing)))

type PlacementType = { segment: number; at: number }

const split = (line: Point[], { segment, at }: PlacementType) => {
  const [x1, y1] = line[segment]
  const [x2, y2] = line[segment + 1]
  const chip: Point = [x1 + (x2 - x1) * at, y1 + (y2 - y1) * at]

  return { chip, lead: [...line.slice(0, segment + 1), chip], route: [chip, ...line.slice(segment + 1), HUB] }
}

const SOURCE_SPLITS = SOURCES.map((source, index) => split(LEFT[index], source))
const TARGET_SPLITS = TARGETS.map((target, index) => split(RIGHT[index], target))

export const CIRCUIT = {
  inbound: SOURCES.map((source, index): RouteType => ({ id: source.id, ...roundedPath(SOURCE_SPLITS[index].route) })),
  outbound: TARGETS.map(
    (target, index): RouteType => ({
      id: target.id,
      ...roundedPath([...TARGET_SPLITS[index].route].reverse())
    })
  ),
  decor: [
    ...[...SOURCE_SPLITS, ...TARGET_SPLITS].map(({ lead }) => roundedPath(lead).d),
    ...TRACES.decor.map(points => roundedPath(points).d)
  ],
  terminal: TRACES.terminal.map(points => roundedPath(points).d),
  chips: [...SOURCES, ...TARGETS].map(({ id, name, phone }, index) => {
    const [x, y] = [...SOURCE_SPLITS, ...TARGET_SPLITS][index].chip

    return { id, name, phone, x: round(x), y: round(y) }
  })
}

export const PHONE_ORDER = SOURCES.filter(source => source.phone).map(source => source.id as string)

// Below lg the board is too small for ribbons: their lines would run under the chips. So each chip ends its own
// line, out at the side, and nothing else is carved but the short link under the hub
const compactCircuit = (left: Record<string, Point[]>, right: Record<string, Point[]>, stemEnd: number) => {
  const inbound = Object.entries(left).map(([id, points]): RouteType => ({ id, ...roundedPath(points) }))

  const outbound = Object.entries(right).map(
    ([id, points]): RouteType => ({ id, ...roundedPath([...points].reverse()) })
  )

  return {
    inbound,
    outbound,
    grooves: [...[...inbound, ...outbound].map(route => route.d), roundedPath([HUB, [HUB[0], stemEnd]]).d],
    chips: Object.fromEntries(Object.entries({ ...left, ...right }).map(([id, [[x, y]]]) => [id, { x, y }]))
  }
}

const PHONE_LEFT: Record<string, Point[]> = {
  ethereum: [[290, 260], [440, 260], [560, 380], [560, 650], [600, 690], HUB],
  bitcoin: [[290, 520], [430, 520], [600, 690], HUB]
}

export const PHONE_CIRCUIT = compactCircuit(
  PHONE_LEFT,
  { arbitrum: mirror(PHONE_LEFT.ethereum), optimism: mirror(PHONE_LEFT.bitcoin) },
  900
)

// Tablets keep every chain: two staggered columns of chips on each side, all joining one upright run into the hub
const tabletLine = (x: number, y: number): Point[] => [[x, y], [400, y], [450, y + 50], [450, 620], [520, 690], HUB]

const TABLET_LEFT: Record<string, Point[]> = {
  ethereum: tabletLine(330, 235),
  bitcoin: tabletLine(330, 425),
  solana: tabletLine(150, 330),
  avalanche: tabletLine(150, 520)
}

export const TABLET_CIRCUIT = compactCircuit(
  TABLET_LEFT,
  {
    arbitrum: mirror(TABLET_LEFT.ethereum),
    optimism: mirror(TABLET_LEFT.bitcoin),
    base: mirror(TABLET_LEFT.solana)
  },
  780
)
