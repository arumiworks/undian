import { useEffect, useState, useSyncExternalStore } from 'react'
import type { RefObject } from 'react'

import { useTheme } from 'next-themes'

const CDN = 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero'

export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Geist:wght@100..900&family=Geist+Mono:wght@700&family=Inter:wght@400;500;600&display=swap'

export const KEYFRAMES = `
@keyframes mr-rise{from{opacity:0;transform:translateY(var(--mr-rise,16px))}}
@keyframes mr-blink{0%,55%,100%{opacity:0}72%{opacity:1}}
@keyframes mr-run-across{0%{transform:translateX(-100%)}55%,100%{transform:translateX(500%)}}
@keyframes mr-run-down{0%{transform:translateY(-100%)}55%,100%{transform:translateY(500%)}}
::view-transition-old(mr-hero),::view-transition-new(mr-hero){animation:none;mix-blend-mode:normal}
`

export const SANS = 'font-[family-name:Inter,ui-sans-serif,system-ui,sans-serif]'
export const DISPLAY = 'font-[family-name:Geist,ui-sans-serif,system-ui,sans-serif]'
export const MONO = 'font-[family-name:"Geist_Mono",ui-monospace,SFMono-Regular,monospace]'

export const EASE = [0.22, 1, 0.36, 1] as const

export const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground'

export const BUTTON_BASE = `h-auto gap-0 rounded-none border-0 bg-transparent p-0! text-base leading-[1.5] font-normal active:not-aria-[haspopup]:translate-y-0 ${FOCUS}`

export type FrameRectType = { x: number; y: number; width: number; height: number; rotate: number }

export const BRAND = { name: 'meridian' }

export const NAV = {
  links: [
    { label: 'Work', href: '#' },
    { label: 'Services', href: '#' },
    { label: 'Studio', href: '#' },
    { label: 'Journal', href: '#' }
  ],
  current: 'Work',
  location: { city: 'Lisbon', timeZone: 'Europe/Lisbon' },
  menuLabel: 'Menu',
  theme: { toDark: 'Switch to dark mode', toLight: 'Switch to light mode' }
}

export const HERO = {
  headline: {
    lead: 'We Create Bold',
    bridge: 'ideas in',
    words: [
      { text: 'Branding', effect: 'brand' },
      { text: 'Design', effect: 'select' },
      { text: 'Development', effect: 'code' }
    ],
    hold: 4.2
  },
  subtext:
    'Meridian is an independent branding studio. We build identities, websites and digital products for brands that want to be remembered.',
  rating: { stars: 5, score: '4.9', label: 'client rating' },
  count: '120+ brands launched',
  trusted: 'Trusted by',
  contact: {
    name: 'Elena Marsh',
    role: 'Founder & creative director',
    image: `${CDN}/meridian-founder.webp`,
    status: 'Booking projects for spring',
    href: '#',
    action: 'Book a 20-min call'
  },
  reach: {
    label: 'New projects',
    email: 'hello@meridian.studio',
    phone: '+351 912 480 316',
    copy: 'Copy email',
    copied: 'Copied'
  },
  pill: { drag: 'Drag', open: 'Open' }
}

export const CATEGORIES = ['Branding', 'Design', 'Development']

export const VIEWER = {
  license: { label: 'View case study', href: '#' },
  note: 'A selection from our recent brand, design and development work.',
  close: 'Close',
  previous: 'Previous project',
  next: 'Next project'
}

export const CLIENTS = ['Halo Coffee', 'Lunara', 'Northfold']

const work = (number: number, title: string, project: string, category: number) => {
  const id = String(number).padStart(2, '0')

  return {
    poster: `${CDN}/meridian-work-${id}.webp`,
    video: `${CDN}/videos/meridian-work-${id}.webm`,
    title,
    project,
    category
  }
}

export const WORKS = [
  work(1, 'Halo Coffee', 'Brand & packaging', 0),
  work(2, 'Aura', 'Product website', 2),
  work(3, 'Northfold', 'Identity system', 0),
  work(4, 'Pizzly', 'Ordering website', 2),
  work(5, 'Kiln Studio', 'Brand identity', 0),
  work(6, 'Lunara', 'Jewellery store', 1),
  work(7, 'Vera Skincare', 'Campaign film', 0),
  work(8, 'Halvard', '3D product page', 2),
  work(9, 'Pace Running', 'Brand campaign', 0),
  work(10, 'Nordika', 'Collection website', 1),
  work(11, 'Atlas Weekly', 'Editorial design', 1),
  work(12, 'Nightpulse', 'Festival website', 1),
  work(13, 'Inkwell', 'Lettering & logotype', 0),
  work(14, 'Ember & Bean', 'Café website', 2),
  work(15, 'Crumb Bakery', 'Brand & packaging', 0),
  work(16, 'Kestrel Metalworks', 'Industrial website', 2),
  work(17, 'Bloom & Stem', 'Brand identity', 0),
  work(18, 'Creative Nest', 'Studio website', 1),
  work(19, 'Vale Wines', 'Label design', 1),
  work(20, 'Fleure', 'Fragrance store', 2),
  work(21, 'Sapo Soap Co.', 'Packaging system', 0),
  work(22, 'Brusha', 'Portfolio website', 1),
  work(23, 'Maison Noir', 'Bottle & packaging', 0),
  work(24, 'Zesti', 'Product website', 2)
]

export const STREAM = {
  frameHeight: 60,
  aspect: 4 / 3,
  gap: 0.16,
  speed: 20,
  start: 20,
  end: 66,
  dropFrom: 14,
  dropTo: 90,
  depth: 260,
  tilt: 5,
  intro: 1.8
}

export const LENS = {
  radius: 320,
  grow: 1.9,
  scatter: 150,
  spread: 0.85,
  drag: 0.05,
  rise: 6,
  settle: 2.6,
  stiffness: 150,
  bounce: 0.18,
  glide: 0.45,
  lower: 0.18
}

const subscribe = () => () => {}

const useMediaQuery = (query: string) =>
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

export const useIsDark = () => {
  const { resolvedTheme } = useTheme()

  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )

  return mounted && resolvedTheme === 'dark'
}

const subscribeToVisibility = (onChange: () => void) => {
  document.addEventListener('visibilitychange', onChange)

  return () => document.removeEventListener('visibilitychange', onChange)
}

export const useActive = (ref: RefObject<Element | null>, margin = '0px'): boolean => {
  const [isOnScreen, setIsOnScreen] = useState(false)

  const isTabVisible = useSyncExternalStore(
    subscribeToVisibility,
    () => !document.hidden,
    () => true
  )

  useEffect(() => {
    const element = ref.current

    if (!element) return

    const observer = new IntersectionObserver(([entry]) => setIsOnScreen(entry.isIntersecting), { rootMargin: margin })

    observer.observe(element)

    return () => observer.disconnect()
  }, [ref, margin])

  return isOnScreen && isTabVisible
}
