import { useSyncExternalStore } from 'react'
import type { CSSProperties } from 'react'

import type { ClassValue } from 'clsx'

import { cn } from '@/lib/utils'

export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Mona+Sans:wdth,wght@100..125,400..700&family=IBM+Plex+Mono:wght@400&display=swap'

export const IMAGE_PATH = 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero'

export const STYLES = `
@keyframes lintel-rise{from{opacity:0.01;transform:translateY(14px);filter:blur(6px)}}
@keyframes lintel-wait-rise{from{opacity:0.01;transform:translateY(14px);filter:blur(6px)}}
@keyframes lintel-line{from{transform:translateY(108%)}}
@keyframes lintel-wait-line{from{transform:translateY(108%)}}
@keyframes lintel-nav{from{opacity:0.01}}
@keyframes lintel-wait-nav{from{opacity:0.01}}
@keyframes lintel-card{from{opacity:0.01;transform:translateY(32px)}}
@keyframes lintel-print{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes lintel-wipe{to{clip-path:inset(0 0 0 0)}}
@keyframes lintel-line-out{to{opacity:0;transform:translateY(-10px)}}
@keyframes lintel-lift{to{visibility:hidden}}
/* A scrollbar appearing would narrow the page and resize the plan card */
html:has([data-lintel-root]){scrollbar-gutter:stable}
[data-lintel-grain]{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.5 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")}
`

// While the splash covers the hero the entrances run 7s late, which is also when the splash lifts without JavaScript.
// CSS rather than Motion, so the copy paints before hydration
export const ENTRANCE = {
  rise: 'animate-[lintel-rise_1s_cubic-bezier(0.22,1,0.36,1)_var(--lintel-delay,0s)_both] group-data-[splash=on]/lintel:animate-[lintel-wait-rise_1s_cubic-bezier(0.22,1,0.36,1)_calc(var(--lintel-delay,0s)_+_7s)_both]',
  line: 'animate-[lintel-line_1.1s_cubic-bezier(0.22,1,0.36,1)_var(--lintel-delay,0s)_both] group-data-[splash=on]/lintel:animate-[lintel-wait-line_1.1s_cubic-bezier(0.22,1,0.36,1)_calc(var(--lintel-delay,0s)_+_7s)_both]',
  nav: 'animate-[lintel-nav_0.8s_ease_both] group-data-[splash=on]/lintel:animate-[lintel-wait-nav_0.8s_ease_7s_both]',
  card: 'animate-[lintel-card_1.2s_cubic-bezier(0.22,1,0.36,1)_var(--lintel-delay,0s)_both]',
  print: 'animate-[lintel-print_1.1s_cubic-bezier(0.22,1,0.36,1)_0.6s_backwards]'
}

export const delay = (seconds: number) => ({ '--lintel-delay': `${seconds}s` }) as CSSProperties

export const MONO_FONT = 'font-[family-name:"IBM_Plex_Mono",ui-monospace,"SFMono-Regular",monospace]'

export const DISPLAY = '[font-stretch:112%]'

export const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary focus-visible:outline-solid'

// Neutralises the studio Button's own box and type, so each button is styled from nothing
const BUTTON_RESET =
  'h-auto cursor-pointer gap-0 rounded-none border-0 bg-transparent p-0! text-base font-normal tracking-normal text-inherit active:not-aria-[haspopup]:translate-y-0'

// A later text-[…] drops an earlier leading-*, so the line height goes last
export const buttonClass = (...classes: ClassValue[]) => cn(BUTTON_RESET, FOCUS, classes, 'leading-[1.5]')

// The frame, inset and container nest the same way in the nav and the panel, so the logo and headline share one edge
export const FRAME = 'px-(--lintel-gap)'

export const INSET = 'px-5 sm:px-8 lg:px-14'

export const CONTAINER = 'mx-auto w-full max-w-[1400px]'

export const HATCH =
  '[background-image:repeating-linear-gradient(-45deg,color-mix(in_srgb,var(--foreground)_14%,transparent)_0_1px,transparent_1px_7px)]'

export const STAIR =
  '[background-image:repeating-linear-gradient(90deg,var(--foreground)_0_1px,transparent_1px_calc(100%/9))] opacity-55'

// Walls are the plan's own background showing through the grid gaps, so every wall is one even thickness
export const gridArea = (col: [number, number], row: [number, number]): CSSProperties => ({
  gridColumn: `${col[0]} / span ${col[1]}`,
  gridRow: `${row[0]} / span ${row[1]}`
})

export type SearchModeType = {
  id: 'buy' | 'rent' | 'sell'
  label: string
  button: string
  placeholder: string
}

export const SPLASH = {
  // false skips the splash entirely
  enabled: true,

  // How long the story plays before the plan glides into the hero, in ms; the glide adds about 1.1s
  hold: 2500,

  // The two lines told under the plan: while it draws, then while its rooms fill with photos
  lines: ['Every home starts as a plan.', 'We show you the life inside it.']
}

export const LISTING = {
  name: 'The Alder House',
  place: 'Westbrook Heights',
  facts: [
    { label: 'Beds', value: '4' },
    { label: 'Baths', value: '3' },
    { label: 'Area', value: '3,180 sq ft' }
  ],
  priceLabel: 'Guide price',
  price: '$1,240,000',
  cta: { label: 'Book a viewing', href: '#viewing' },
  image: `${IMAGE_PATH}/house-exterior.webp?width=320&format=auto`,
  imageAlt: 'Two-storey timber and white house lit at dusk behind a lawn',
  sheet: 'A-101',
  floor: 'Ground floor plan',
  scale: '1:100'
}

export const PLAN = {
  // The plan is a grid of square cells; the rooms below are placed on it
  cols: 12,
  rows: 8,

  // How long one cell is in real life, in the unit below; drives every dimension shown
  cell: 5,

  // 'imperial' shows 24'-6" and sq ft, 'metric' shows 7.4 m and m²
  unit: 'imperial' as 'imperial' | 'metric',

  // Wall thickness subtracted from each room's measurements, in the unit above
  wallAllowance: 0.5,

  // Width of every door, in the unit above
  door: 3,

  // How strongly each room's photo shows through before it is opened, 0–1; 0 keeps a clean drawing
  ghost: 0,

  // How much of the photo shows while the pointer rests on a room, before it opens
  ghostHover: 0.16
}

export type WallSide = 'top' | 'right' | 'bottom' | 'left'

export type RoomType = {
  id: string
  name: string

  // The label inside the room on phones, where the plan is small
  short: string

  // What the photo actually shows, in a few words
  note: string
  image: string

  // A tight crop of the room's main subject, for the window in the headline
  glimpse: string
  alt: string

  // Which part of the photo stays in frame, as CSS object-position
  focus: string

  // [first column, columns spanned] and [first row, rows spanned] on the plan grid
  col: [number, number]
  row: [number, number]

  // `at` is how far along the wall, 0–1, from left or top
  doors: { wall: WallSide; at: number; swing?: 'left' | 'right' }[]
  windows: { wall: WallSide; at: number; size: number }[]
}

// The order here is the order of the tour
export const ROOMS: RoomType[] = [
  {
    id: 'living',
    name: 'Living room',
    short: 'Living',
    note: 'Timber feature wall, opens to the patio',
    image: `${IMAGE_PATH}/room-living.webp?width=960&format=auto`,
    glimpse: `${IMAGE_PATH}/glimpse-living.webp?width=240&format=auto`,
    alt: 'Living room with a pale grey sectional sofa beside a timber feature wall',
    focus: '55% 60%',
    col: [1, 5],
    row: [1, 5],
    doors: [{ wall: 'right', at: 0.9, swing: 'left' }],
    windows: [
      { wall: 'top', at: 0.45, size: 0.55 },
      { wall: 'left', at: 0.42, size: 0.5 }
    ]
  },
  {
    id: 'kitchen',
    name: 'Kitchen',
    short: 'Kitchen',
    note: 'Marble island with bar seating',
    image: `${IMAGE_PATH}/room-kitchen.webp?width=960&format=auto`,
    glimpse: `${IMAGE_PATH}/glimpse-kitchen.webp?width=240&format=auto`,
    alt: 'White shaker kitchen with a marble island, black bar stools and globe pendants',
    focus: '45% 55%',
    col: [6, 4],
    row: [1, 4],
    doors: [{ wall: 'bottom', at: 0.5 }],
    windows: [{ wall: 'top', at: 0.5, size: 0.5 }]
  },
  {
    id: 'primary',
    name: 'Primary suite',
    short: 'Primary',
    note: 'Glass doors out to the garden',
    image: `${IMAGE_PATH}/room-primary.webp?width=960&format=auto`,
    glimpse: `${IMAGE_PATH}/glimpse-primary.webp?width=240&format=auto`,
    alt: 'Bedroom with a grey upholstered bed and black-framed glass doors to the garden',
    focus: '30% 60%',
    col: [10, 3],
    row: [1, 5],
    doors: [{ wall: 'left', at: 0.9, swing: 'right' }],
    windows: [
      { wall: 'right', at: 0.4, size: 0.45 },
      { wall: 'top', at: 0.5, size: 0.5 }
    ]
  },
  {
    id: 'dining',
    name: 'Dining room',
    short: 'Dining',
    note: 'Fireplace wall and garden light',
    image: `${IMAGE_PATH}/room-dining.webp?width=900&format=auto`,
    glimpse: `${IMAGE_PATH}/glimpse-dining.webp?width=240&format=auto`,
    alt: 'Dining table with green velvet chairs below a round mirror and a fireplace',
    focus: '50% 60%',
    col: [9, 4],
    row: [6, 3],
    doors: [{ wall: 'top', at: 0.13 }],
    windows: [
      { wall: 'bottom', at: 0.55, size: 0.5 },
      { wall: 'right', at: 0.5, size: 0.5 }
    ]
  },
  {
    id: 'bath',
    name: 'Bathroom',
    short: 'Bath',
    note: 'Freestanding tub, slot window',
    image: `${IMAGE_PATH}/room-bath.webp?width=800&format=auto`,
    glimpse: `${IMAGE_PATH}/glimpse-bath.webp?width=240&format=auto`,
    alt: 'Bright bathroom with a freestanding tub, a vessel basin and a tall slot window',
    focus: '30% 60%',
    col: [7, 2],
    row: [6, 3],
    doors: [{ wall: 'top', at: 0.5, swing: 'right' }],
    windows: [{ wall: 'bottom', at: 0.5, size: 0.5 }]
  },
  {
    id: 'bedroom',
    name: 'Bedroom',
    short: 'Bedroom',
    note: 'Sage walls and a garden window',
    image: `${IMAGE_PATH}/room-bedroom.webp?width=800&format=auto`,
    glimpse: `${IMAGE_PATH}/glimpse-bedroom.webp?width=240&format=auto`,
    alt: 'Bedroom with sage green walls, a green duvet, hanging plants and a garden window',
    focus: '50% 70%',
    col: [4, 3],
    row: [6, 3],
    doors: [{ wall: 'top', at: 0.82 }],
    windows: [{ wall: 'bottom', at: 0.45, size: 0.5 }]
  },
  {
    id: 'den',
    name: 'Den',
    short: 'Den',
    note: 'Reading corner on oak floors',
    image: `${IMAGE_PATH}/room-den.webp?width=800&format=auto`,
    glimpse: `${IMAGE_PATH}/glimpse-den.webp?width=240&format=auto`,
    alt: 'Reading corner with a mustard armchair, a brass floor lamp and oak floors',
    focus: '50% 60%',
    col: [1, 3],
    row: [6, 3],
    doors: [{ wall: 'top', at: 0.55, swing: 'right' }],
    windows: [
      { wall: 'left', at: 0.5, size: 0.5 },
      { wall: 'bottom', at: 0.5, size: 0.45 }
    ]
  }
]

// The corridor that ties the rooms together; not a stop on the tour
export const HALL = {
  name: 'Hall',
  col: [6, 4] as [number, number],
  row: [5, 1] as [number, number]
}

export const TOUR = {
  // Walk through the rooms by itself until someone picks one; false waits to be driven
  autoplay: true,

  // How long each room stays open, in ms; raise to linger
  interval: 6500,

  // How long after load the first room opens, in ms, so the plan has printed in first
  introDelay: 1500,

  // How long the pointer rests on a room before it opens, in ms; raise if sweeping across the plan flashes rooms
  hoverDelay: 80
}

export const CROSSHAIR = {
  // false hides the measuring lines and the cursor readout
  enabled: true,

  // How quickly the lines catch the pointer, 0–1; lower trails more
  follow: 0.35
}

export const EASE_OUT = [0.22, 1, 0.36, 1] as const

export const REVEAL = {
  // How long a room's photo takes to wipe across the room, in seconds
  duration: 0.75,

  // How far the photo is zoomed as it opens, settling to 1; 1 turns the zoom off
  zoom: 1.06
}

// 24.5 → 24'-6" in imperial, 7.4 m in metric
export const formatLength = (length: number) => {
  if (PLAN.unit === 'metric') return `${length.toFixed(1)} m`

  // Round to whole inches first, so 24.99 reads 25'-0" rather than 24'-12"
  const total = Math.round(length * 12)

  return `${Math.floor(total / 12)}'-${total % 12}"`
}

export const formatArea = (area: number) => {
  return PLAN.unit === 'metric' ? `${Math.round(area)} m²` : `${Math.round(area).toLocaleString('en-US')} sq ft`
}

// A room's clear size: its cells, less half a wall on each side
export const roomSize = (room: Pick<RoomType, 'col' | 'row'>) => {
  const width = room.col[1] * PLAN.cell - PLAN.wallAllowance
  const depth = room.row[1] * PLAN.cell - PLAN.wallAllowance

  return {
    width,
    depth,
    label: `${formatLength(width)} × ${formatLength(depth)}`,
    area: formatArea(width * depth)
  }
}

export const overallSize = () => {
  return { width: formatLength(PLAN.cols * PLAN.cell), depth: formatLength(PLAN.rows * PLAN.cell) }
}

export const decodeImage = (src: string) => {
  const image = new Image()

  image.src = src
  image.decode().catch(() => undefined)
}

// Answers false on the server and during hydration, so the first client render matches the markup
export const useMediaQuery = (query: string) =>
  useSyncExternalStore(
    onChange => {
      const list = window.matchMedia(query)

      list.addEventListener('change', onChange)

      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => false
  )

export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)')
