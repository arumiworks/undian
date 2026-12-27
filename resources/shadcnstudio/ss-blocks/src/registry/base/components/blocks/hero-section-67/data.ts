import type { RefObject } from 'react'

/**
 * Cereon semiconductor hero: the dials. Every value a designer is likely to tune lives here.
 * On-screen distances are in px. The scene converts them to world units at the current zoom,
 * so 4px of float reads as 4px on a phone and on a 4K monitor alike.
 */

export type HotspotId = 'ai' | 'compute' | 'memory' | 'io'
type Breakpoint = 'mobile' | 'tablet' | 'desktop'

// Palette: the 3D scene reads these. The DOM reads the matching tokens in index.css.
export const PALETTE = {
  // background, and the colour the board fades into
  page: '#07080a',

  // PCB solder mask: near-black graphite
  board: '#0a0b0d',

  // warm metallic accent for contacts, edges and light
  champagne: '#d9c29b',

  // traces at rest
  copper: '#8d7355',

  // a trace while a pulse runs through it
  hot: '#ffdcae',

  // the very head of a pulse
  white: '#fff8ee',

  // Light accents only. Most of the frame stays neutral graphite.

  // lid edge, pulse heads
  glowPale: '#fff1d3',

  // glass edge, contacts
  glowGold: '#f6d49c',

  // silicon, reflected light on the board
  glowWarm: '#e8b56d',

  // deepest warm tone, used sparingly
  glowCopper: '#c98b45'
}

// Framing
export const FRAMING = {
  // Where the chip's centre sits, as a fraction of hero height from the top. Raise to move the chip down.
  chipY: { mobile: 0.66, tablet: 0.66, desktop: 0.71 },

  // How wide the chip reads, as a fraction of viewport width. Raise for a bigger chip.
  chipWidth: { mobile: 0.62, tablet: 0.36, desktop: 0.2 },

  // The chip never reads wider than this fraction of hero height, for short, wide windows.
  chipWidthOfHeight: 0.4,

  // Camera tilt down onto the board, in degrees. Higher looks more top-down.
  pitch: 38,

  // Lens. Lower looks flatter, like a product shot. Higher gives more dramatic perspective.
  fov: 28
}

// Intro timeline (seconds from load)
export const INTRO = {
  nav: 0.2,
  eyebrow: 0.35,
  headline: 0.45,
  headlineStagger: 0.08,
  description: 0.7,
  actions: 0.9,

  // how long the scene lighting takes to come up from dark
  lights: 0.9,

  // chip layers start settling
  assembleFrom: 0.75,

  // last layer seated
  assembleTo: 1.3,

  // processor core wakes
  coreOn: 1.3,

  // first light leaves the chip
  firstPulse: 1.4,

  // small light events that follow the first wave
  reveals: 1.45,
  revealStagger: 0.2
}

// Shared entrance curve for the DOM: fast out, long settle.
export const EASE = [0.16, 1, 0.3, 1] as const

/**
 * Chip assembly: px offset each layer starts from
 * Layers, bottom to top: package, silicon die, glass, metal frame, lid.
 */
export const ASSEMBLY = {
  // starts below its seat
  package: -8,

  // the die, with its interposer
  core: 9,

  // starts above…
  glass: 11,

  // …and slightly off to one side
  glassShift: 6,

  // the metal frame
  plate: 14,

  // the lid
  top: 21,

  // seconds each layer takes to seat
  duration: 0.34
}

// Idle
export const IDLE = {
  // px of vertical drift. Keep 3–5.
  float: 4,

  // seconds per float cycle
  floatPeriod: 7,

  // degrees of idle sway
  tilt: 0.35,

  // core brightness swell at rest
  breathe: 0.06,

  // seconds of quiet after an interaction before the sequence restarts
  resume: [0.8, 1.2] as const,

  // sequence pulses sit below interactive ones, but must read as moving light
  strength: 0.72
}

/**
 * Idle sequence, the processor's load animation on a loop: with no interaction, one wave leaves
 * the processor for the core, contacts, main routes, each side, the dark upper board, then the
 * long runs. Times are seconds from the start of each cycle.
 */
export const SEQUENCE = {
  // seconds from one processor wave to the next (the tail fades while it waits)
  cycle: 6,

  // the core swells
  core: 0,

  // the chip's contacts light, from the core outward
  contacts: 0.5,

  // the main routes on every side receive energy
  main: 1,

  // the left network
  left: 1.5,

  // the right network
  right: 2,

  // long routes out into the dark upper-left board
  upperLeft: 2.5,

  // and the upper-right
  upperRight: 3,

  // the longest runs, out to the remote nodes
  long: 3.5,

  // traces the side waves carry on to past their route
  sideHops: 1,

  // traces the upper waves climb through, into the far board
  upperHops: 3,
  longHops: 1
}

// Cursor parallax (px of travel at the edge of the hero)
export const PARALLAX = {
  board: 2.5,
  chip: 6,

  // extra travel on the top plate, on top of the chip's
  topLayer: 3,

  // degrees
  chipTilt: 1.6,

  // damping. Lower feels heavier and slower to follow.
  weight: 2.2
}

// Chip hover
export const HOVER = {
  scale: 1.015,

  // px the chip rises
  lift: 4,

  // degrees toward the pointer
  tilt: 2.5,

  // extra core brightness while hovered
  core: 0.55,

  // seconds from the chip reacting to light leaving it (core and contacts go first)
  delay: 0.34,

  // pulses in the entry burst (min, max)
  routes: [5, 8] as const,

  // launch offsets: deliberately uneven
  stagger: [0, 0.1, 0.18, 0.3, 0.41, 0.5, 0.62, 0.71],

  // seconds between smaller bursts while the pointer stays
  repeatEvery: 2.4,

  // seconds between pulses that follow the pointer's side
  followEvery: 0.8,

  // distant signal nodes that answer each entry burst
  nodes: 3,

  // long pulses per entry burst that carry on into the dark back corners
  farRoutes: [1, 2] as const,

  // decay rate on leave. Lower settles slower (2.2 ≈ 1s).
  settle: 2.2,

  // px a highlighted layer rises
  hotspotLift: 4
}

// Chip contacts
export const CONTACTS = {
  // brightness at idle: very dim
  rest: 0.06,

  // how fast activation spreads outward from the core, units per second
  speed: 3.4,

  // per-contact timing variation, so the sequence is never perfectly symmetric
  jitter: 0.28,

  // how much the contacts on the pointer's side brighten
  sideBias: 0.9
}

// Distant signal nodes
export const NODES = {
  // overall brightness of the idle nodes and lines. Keep low.
  rest: 0.85,

  // seconds for a light to run up a line
  travel: 1.6,
  count: 12
}

// Cursor over the board
export const CURSOR = {
  // world units (~14% of the visible board): how far the cursor's influence reaches
  radius: 2.2,

  // extra trace brightness nearest the cursor
  strength: 0.46,

  // how quickly the lit region follows the cursor. Lower drifts more.
  follow: 4,

  // how quickly the region just left fades. Lower lingers longer.
  trail: 1.6,

  // decay once the cursor leaves the board (~800ms)
  fade: 2.8,

  // soft metallic highlight on the parts nearest the cursor
  light: 0.7,

  // world units around the chip where board hover gives way to chip hover
  deadZone: 2.1,

  // seconds a resting cursor keeps the board in hover before the idle sequence takes over
  still: 1.5
}

// Local pulses: light born on the board, near the cursor
export const LOCAL = {
  // seconds between local pulses while the cursor stays in a region
  every: [0.7, 1.2] as const,

  // ~45–60% of a chip-hover pulse, so the chip stays the focus
  strength: 0.68,
  head: 0.13,

  // most local pulses alive at once
  max: 8,

  // share of pulses on a processor route that run back toward the chip
  toChip: 0.3,

  // seconds between local pulses waking a nearby vertical signal line
  nodeEvery: 1.6,

  // paths a region wakes with when the cursor arrives (min, max)
  enter: [3, 5] as const,

  // paths per beat while the cursor stays
  stay: [1, 2] as const,

  // seconds between those paths starting, nearest first
  enterStagger: 0.16,

  // how many further traces each hover wave hands on to
  hops: [1, 2] as const
}

/**
 * Waves: light handed from trace to trace
 * When a pulse reaches the end of its trace, the via there flashes and the light carries on
 * along a neighbouring trace, so one wave crosses several circuits instead of one line.
 */
export const WAVE = {
  // seconds the light pauses at a junction before leaving on the next trace
  junction: 0.14,

  // board units a junction looks for the next trace
  reach: 1.3,

  // wider search when a wave is heading back to the processor
  chipReach: 2.6,

  // seconds a junction flash takes to fade
  flash: 0.55,

  // board units around a moving light where hidden traces show
  reveal: 0.9,

  // how much of the hidden network a passing light reveals
  revealStrength: 0.32
}

// Signal: the light that leaves the chip
export const SIGNAL = {
  // how far pulses run before fading, in board units
  reach: 9,

  // length of the bright point itself
  head: 0.16,

  // tail length as a share of the path, 8–16%
  tail: 0.12,

  // seconds the last of the trace takes to fade once the light arrives
  endFade: 0.5,

  // seconds a pulse takes to fade in as it starts
  appear: 0.25,

  // ± share of random variation on every travel time
  variation: 0.12,

  /**
   * Travel times in seconds [shortest path, longest path]: the light should be easy to
   * follow, never a spark. Path length picks a point inside each band.
   */
  duration: {
    // short paths beside the chip
    near: [0.8, 1.3],

    // mid-board
    medium: [1.2, 2],

    // processor out to the far board
    long: [1.8, 2.8],

    // chip hover
    hover: [0.9, 1.5],

    // the idle sequence
    idle: [1.4, 2.2],

    // board hover, starting near the cursor
    local: [1.1, 1.8]
  },

  // how visible traces are at rest. 0 hides them; 0.2 makes the network obvious.
  idleTrace: 0.12,

  // seconds between routes firing in one burst
  stagger: 0.1,

  // Light falloff with distance from the chip: near / mid / far. Roughly 70 / 40 / 15.
  falloff: [1, 0.57, 0.25] as const,

  // reusable point lights that let passing pulses light the board around them
  pool: 3
}

// Most processor and local pulses alive at once: the circuit shader sizes its uniform arrays by them.
export const MAX_PULSES = 24
export const MAX_LOCAL = 14

export const PARTICLES = {
  // most data particles on screen at once
  desktop: 40,
  mobile: 16,

  // world units
  size: 0.07,

  // particles riding each pulse
  perPulse: 2
}

// Scroll
export const SCROLL = {
  // fraction of the hero scrolled before the effect is complete
  range: 0.6,
  chipScale: 0.07,

  // fraction of the camera distance it moves closer
  dolly: 0.08,

  // px the top plate lifts off
  separate: 5,

  // how much brighter the circuit network gets
  brighten: 0.6,

  // px the copy rises
  copyLift: 72,

  // how much opacity the copy loses
  copyFade: 0.6
}

// Chip hotspots: anchor: where the tooltip sits, in chip space (x right, y up, z toward the viewer).
export const HOTSPOTS: Record<HotspotId, { title: string; body: string; anchor: [number, number, number] }> = {
  ai: { title: 'AI Acceleration Core', body: 'Optimized for next-generation AI workloads.', anchor: [0, 0.9, -0.95] },
  compute: { title: 'Compute Core', body: 'Designed for parallel workloads.', anchor: [-1.55, 0.75, -0.95] },
  memory: { title: 'Memory Fabric', body: 'High-bandwidth data movement.', anchor: [2.05, 0.6, -0.4] },
  io: { title: 'I/O', body: 'Low-latency connectivity.', anchor: [0, 0.3, 2.05] }
}

export const breakpointFor = (width: number): Breakpoint =>
  width < 768 ? 'mobile' : width < 1024 ? 'tablet' : 'desktop'

type PulseType = {
  group: number

  // seconds on the hero clock
  born: number
  speed: number
  strength: number
  reach: number
  tail: number
  head: number

  // how far this pulse actually travels before it ends
  length: number

  // distance past its end over which the lit trace fades out
  fade: number

  // data particles following this pulse
  riders: { trace: number; lag: number }[]
}

/**
 * A pulse born on the board rather than at the chip: it starts at the trace point nearest
 * the cursor (or an idle spot) and runs along that one trace, either way. Some run back
 * toward the processor (dir −1 on a route that starts at the chip).
 */
type LocalPulseType = {
  trace: number

  // arc length where it starts
  s0: number
  dir: 1 | -1
  born: number
  speed: number
  strength: number
  tail: number

  // distance past the end of its run over which it fades out
  fade: number
  toChip: boolean
  arrived: boolean

  // traces the light still carries on to after this one
  hops: number

  // the wave is on its way back to the processor
  seekChip: boolean

  // part of the idle sequence: travels at the calmer idle pace
  idle: boolean

  // at each junction, carry on away from the processor and up the board
  outward: boolean

  // reached the end of its trace (and handed on, if it had hops left)
  landed: boolean
}

// A light running up one of the distant vertical signal lines.
type NodePulseType = { node: number; born: number; strength: number }

// A via flashing where a wave passes from one trace to the next.
type FlashType = { x: number; z: number; born: number; strength: number }

/**
 * One mutable object shared by the DOM and the 3D scene. It is written from pointer
 * handlers and read inside useFrame, so the scene never waits on a React render.
 */
export const createSceneStore = () => ({
  // performance.now() when the canvas was created: the clock the scene's intro runs on
  mountedAt: 0,

  // target, -1…1 across the hero
  pointer: { x: 0, y: 0 },

  // a fine pointer is over the board itself, not over text or controls
  pointerActive: false,

  // hero-clock seconds of the last pointer move
  pointerMovedAt: -10,
  chipHover: false,

  // where the pointer is over the chip, in chip space
  chipPoint: { x: 0, z: 0 },

  // where the pointer meets the board plane
  board: { x: 0, z: 0, active: false },

  // a tap on the chip (touch has no hover)
  burstRequest: false,
  hotspot: null as HotspotId | null,

  // 0…1
  scroll: 0,
  reducedMotion: false,
  compact: false,
  pulses: [] as PulseType[],
  nodePulses: [] as NodePulseType[],
  localPulses: [] as LocalPulseType[],
  flashes: [] as FlashType[],

  // Data arriving back at the processor: which side it came in on, and when.
  inbound: { at: -10, angle: 0 },

  // screen px per world unit at the chip, set by the camera rig
  pxPerUnit: 100,

  // Contact activation: a front that spreads outward from the core after each activation.
  contacts: { start: -10, seed: 0 },

  // Smoothed levels. The signal director writes them each frame; everything else reads them.
  level: {
    intro: 0,
    core: 0,
    beam: 0,
    dim: 0,
    outer: 0,
    lift: 0,

    // chip hover, with a slow settle on leave
    hover: 0,

    // how active the contacts are
    act: 0,

    // Cereon emblem illumination
    mark: 0,

    // extra brightness for the traces nearest the chip
    fore: 0,

    // rapid pulses inside the die
    ai: 0,

    // pointer over the board (not the chip)
    cursor: 0,

    // damped board position of the pointer, so the lit region migrates
    cursorX: 0,
    cursorZ: 0,

    // a slower copy: the region just left stays faintly lit
    trailX: 0,
    trailZ: 0,
    scroll: 0,
    pointerX: 0,
    pointerY: 0
  }
})

export type SceneStore = ReturnType<typeof createSceneStore>
export type SceneStoreRef = RefObject<SceneStore>

export const heroClock = (store: SceneStore) => (performance.now() - store.mountedAt) / 1000

export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400&display=swap'

// `translate`, not `transform`, so the entrances never fight a transform set on the same element
export const KEYFRAMES = `
@keyframes crn-rise{from{opacity:0;translate:0 10px}}
@keyframes crn-line{from{translate:0 110%}}
@keyframes crn-drop{from{opacity:0;translate:0 -14px}}
@keyframes crn-fade{from{opacity:0}}
@keyframes crn-tip{from{opacity:0;transform:translateY(4px)}}
`
