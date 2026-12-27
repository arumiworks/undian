import { createContext, useEffect, useState, useSyncExternalStore } from 'react'
import type { RefObject } from 'react'

import { clsx } from 'clsx'
import type { ClassValue } from 'clsx'

import { cn } from '@/lib/utils'

export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Outfit:wght@400;500;600&display=swap'

export const IMAGE_PATH = 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero'

export const SERIF = 'font-[family-name:"DM_Serif_Display","Solace_Serif_Fallback",ui-serif,Georgia,serif]'

export const SANS = 'font-[family-name:"Outfit","Solace_Sans_Fallback",ui-sans-serif,system-ui,sans-serif]'

// Gradients are multi-layer values, too long to pin as tokens on the page wrapper
export const STYLES = `
@font-face {
  font-family: 'Solace Serif Fallback';
  src: local('Times New Roman');
  size-adjust: 108.43%;
  ascent-override: 95.91%;
  descent-override: 31.36%;
  line-gap-override: 0%;
}
@font-face {
  font-family: 'Solace Sans Fallback';
  src: local('Arial');
  size-adjust: 99.22%;
  ascent-override: 100.79%;
  descent-override: 26.2%;
  line-gap-override: 0%;
}
[data-solace-root] {
  --solace-backdrop:
    radial-gradient(70% 45% at 50% 0%, rgb(170 208 236 / 0.55), transparent 70%),
    radial-gradient(40% 35% at 0% 100%, rgb(190 218 240 / 0.45), transparent 70%),
    radial-gradient(40% 35% at 100% 100%, rgb(190 218 240 / 0.45), transparent 70%);
  --solace-sky: linear-gradient(180deg, #a6cdea 0%, #6aa6d8 55%, #4f90c8 100%);
}
.dark [data-solace-root] {
  --solace-backdrop:
    radial-gradient(70% 45% at 50% 0%, rgb(58 110 160 / 0.32), transparent 70%),
    radial-gradient(40% 35% at 0% 100%, rgb(50 95 140 / 0.25), transparent 70%),
    radial-gradient(40% 35% at 100% 100%, rgb(50 95 140 / 0.25), transparent 70%);
  --solace-sky: linear-gradient(180deg, #7ab6e3 0%, #4f8fc6 55%, #3a78ad 100%);
}
@keyframes solace-marquee {
  to {
    transform: translateX(-50%);
  }
}
`

export const SURFACE =
  'bg-card ring-border shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_18px_40px_-22px_rgb(58_42_33/0.3)] ring-1'

// Frosted rather than solid, so the still page shows through the floating bar
export const FROST =
  'bg-card/70 ring-border shadow-[inset_0_1px_0_var(--solace-highlight),0_14px_34px_-20px_rgb(27_42_55/0.3)] ring-1 backdrop-blur-xl'

// The faint shade keeps white type legible on the pale top of the sky gradient
export const ON_SKY = 'text-white [text-shadow:0_1px_2px_rgb(38_101_154/0.35)]'

export const FOCUS = 'focus-visible:outline-foreground focus-visible:outline-2 focus-visible:outline-offset-4'

export const EASE = [0.22, 1, 0.36, 1] as const

export const INTRO_MS = 1300

// False until the intro lifts, so every entrance plays as the page is revealed rather than hidden behind it
export const IntroContext = createContext(true)

export type ClassType = {
  label: string
  teacher: string
  role: string
  rating: string
  reviews: number
  joined: string
  spots: number
  capacity: number
  points: string[]
  meta: string
  detail: string
  image: string
  alt: string
}

export const CLASSES: ClassType[] = [
  {
    label: 'Vinyasa flow',
    teacher: 'Maya Reyes',
    role: 'Lead vinyasa teacher · 9 yrs',
    rating: '4.9',
    reviews: 312,
    joined: '1,240',
    spots: 4,
    capacity: 16,
    points: [
      'Sun salutations that build steady heat',
      'Flowing standing sequences, linked to the breath',
      'A long, quiet savasana to close'
    ],
    meta: '60 min · All levels',
    detail: 'Breath-led sequences that keep you moving',
    image: `${IMAGE_PATH}/solace-yoga-vinyasa.webp?width=480&format=auto`,
    alt: 'Woman reaching up in a warrior pose on a rug in a bright white studio hung with plants'
  },
  {
    label: 'Aerial',
    teacher: 'Lena Kovač',
    role: 'Aerial & circus coach · 7 yrs',
    rating: '4.8',
    reviews: 186,
    joined: '640',
    spots: 2,
    capacity: 8,
    points: ['Safe hammock set-up and grips', 'Supported inversions for the spine', 'Floating relaxation in the silk'],
    meta: '75 min · Beginner',
    detail: 'Hammock work for strength and inversions',
    image: `${IMAGE_PATH}/solace-yoga-aerial.webp?width=480&format=auto`,
    alt: 'Woman hanging upside down in a lilac aerial hammock in a pale studio'
  },
  {
    label: 'Yin',
    teacher: 'Sara Mendes',
    role: 'Yin & restorative teacher · 11 yrs',
    rating: '4.9',
    reviews: 264,
    joined: '980',
    spots: 7,
    capacity: 18,
    points: [
      'Long floor holds of three to five minutes',
      'Gentle work for hips, spine and fascia',
      'Guided breath to settle the mind'
    ],
    meta: '60 min · Slow',
    detail: 'Long, quiet holds for deep release',
    image: `${IMAGE_PATH}/solace-yoga-yin.webp?width=480&format=auto`,
    alt: 'Woman sitting cross-legged in a gentle twist on a mat against a white wall'
  },
  {
    label: 'Partner',
    teacher: 'Noah & Ava Lind',
    role: 'Partner & acro duo · 6 yrs',
    rating: '4.7',
    reviews: 142,
    joined: '520',
    spots: 6,
    capacity: 12,
    points: [
      'Trust-building balances in pairs',
      'Assisted stretches you can’t do alone',
      'Come with a friend or be paired up'
    ],
    meta: '60 min · Pairs',
    detail: 'Balance and trust, practised in pairs',
    image: `${IMAGE_PATH}/solace-yoga-partner.webp?width=480&format=auto`,
    alt: 'Couple in a partner backbend, he kneels holding her raised feet in a bright studio with plants'
  },
  {
    label: 'Meditation',
    teacher: 'Ravi Patel',
    role: 'Meditation guide · 14 yrs',
    rating: '5.0',
    reviews: 408,
    joined: '2,130',
    spots: 9,
    capacity: 24,
    points: ['Seated breathwork to arrive', 'A guided body scan and stillness', 'Simple practices to take home'],
    meta: '30 min · Guided',
    detail: 'Guided sits for a steadier mind',
    image: `${IMAGE_PATH}/solace-yoga-meditation.webp?width=480&format=auto`,
    alt: 'Woman meditating cross-legged between sheer white curtains'
  },
  {
    label: 'Hatha',
    teacher: 'Jules Tan',
    role: 'Hatha & alignment teacher · 10 yrs',
    rating: '4.8',
    reviews: 231,
    joined: '1,060',
    spots: 5,
    capacity: 16,
    points: ['Foundational poses, held and refined', 'Clear alignment cues for each shape', 'Pranayama to finish'],
    meta: '60 min · Foundations',
    detail: 'Steady foundations, one pose at a time',
    image: `${IMAGE_PATH}/solace-yoga-hatha.webp?width=480&format=auto`,
    alt: 'Woman balancing on her toes with her arms wrapped overhead in a white room'
  },
  {
    label: 'Restorative',
    teacher: 'Ines Laurent',
    role: 'Restorative & yoga nidra · 8 yrs',
    rating: '4.9',
    reviews: 297,
    joined: '1,410',
    spots: 3,
    capacity: 14,
    points: ['Fully supported shapes with bolsters', 'Five to ten minutes in each rest', 'Yoga nidra to finish'],
    meta: '75 min · Gentle',
    detail: 'Props, rest and a slower nervous system',
    image: `${IMAGE_PATH}/solace-yoga-restorative.webp?width=480&format=auto`,
    alt: 'Woman in a seated backbend holding her raised foot on a mat in a sunlit white studio'
  },
  {
    label: 'Power',
    teacher: 'Kai Daniels',
    role: 'Power & strength coach · 6 yrs',
    rating: '4.8',
    reviews: 205,
    joined: '870',
    spots: 5,
    capacity: 16,
    points: ['Strong, fast-moving flows', 'Core work and arm balances', 'Stretch and cool-down to close'],
    meta: '45 min · Strong',
    detail: 'Strong flows that build heat',
    image: `${IMAGE_PATH}/solace-yoga-power.webp?width=480&format=auto`,
    alt: 'Woman in a deep king pigeon backbend in a sunlit studio'
  }
]

export const BOOKING = {
  eyebrow: 'Join a class',
  intro: 'Bring nothing but yourself, we have mats, blocks and water.',
  inClass: 'In this class',
  pickTime: 'Pick a time',
  slots: ['Mon 7:00 am', 'Wed 6:30 pm', 'Fri 12:15 pm', 'Sat 9:00 am'],
  name: 'Name',
  namePlaceholder: 'Your name',
  email: 'Email',
  emailPlaceholder: 'you@example.com',
  submit: 'Reserve my spot',
  note: 'Your first class is free. Cancel any time.',
  doneTitle: 'You’re booked in',
  doneDetail: 'We’ve sent the details to your inbox. See you on the mat.',
  done: 'Done'
}

export const WHEEL = {
  cards: 15,

  // Degrees per second, always clockwise
  speed: 5,

  // Wheel travel that counts as one step, and the least gap between steps, so trackpad momentum can't skip cards
  threshold: 30,
  lockMs: 750,

  stiffness: 90,
  damping: 20
}

// Neutralises the studio Button's own box and type, so each button is styled from nothing
const BUTTON_RESET =
  'h-auto shrink items-stretch justify-start gap-0 rounded-none border-0 bg-transparent p-0 text-base font-normal tracking-normal whitespace-normal text-inherit transition-none focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-solid active:not-aria-[haspopup]:translate-y-0 disabled:opacity-100'

// A later text-[…] drops an earlier leading-*, so whichever line height applies goes last
export const buttonClass = (...classes: ClassValue[]) => {
  const raw = clsx(classes)
  const leading = raw.match(/(?:^|\s)(leading-[^\s]+)/)?.[1] ?? 'leading-[1.5]'

  return cn(BUTTON_RESET, raw, leading)
}

// The server snapshot is false, so the first client render matches the server's HTML
export const useReducedMotion = () =>
  useSyncExternalStore(
    onChange => {
      const list = window.matchMedia('(prefers-reduced-motion: reduce)')

      list.addEventListener('change', onChange)

      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false
  )

const subscribeToVisibility = (onChange: () => void) => {
  document.addEventListener('visibilitychange', onChange)

  return () => document.removeEventListener('visibilitychange', onChange)
}

// On screen and in a visible tab: the one condition every loop in the block runs under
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
