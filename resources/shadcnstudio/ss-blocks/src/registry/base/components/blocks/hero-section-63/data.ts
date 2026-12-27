import { useEffect, useState, useSyncExternalStore } from 'react'
import type { RefObject } from 'react'

import { useTheme } from 'next-themes'

export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500&family=Instrument+Sans:wght@400;500;600&display=swap'

// A <style> rather than registry CSS, which can't hold an @font-face rule next to its other keys
export const FALLBACK_FACES = `
@font-face { font-family: 'Instrument Sans Fallback'; src: local('Arial'), local('Helvetica'), local('Liberation Sans'); size-adjust: 102.7%; ascent-override: 94.5%; descent-override: 24.3%; line-gap-override: 0%; }
`

export const KEYFRAMES = `
@keyframes mm-spin{from{transform:translate(-50%,-50%) rotate(0deg)}to{transform:translate(-50%,-50%) rotate(360deg)}}
@keyframes mm-window-in{from{opacity:0;transform:translateY(90px) rotateX(14deg)}}
@keyframes mm-word{from{opacity:0;transform:translateY(0.22em)}}
@keyframes mm-glint{0%,62%{transform:translateX(-110%)}100%{transform:translateX(220%)}}
@keyframes mm-ring{0%{opacity:.8;transform:scale(1,1)}100%{opacity:0;transform:scale(1.1,1.6)}}
@keyframes mm-ping{0%{opacity:.6;transform:scale(1)}80%,100%{opacity:0;transform:scale(2.8)}}
@keyframes mm-talk{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}
@keyframes mm-push{from{transform:translateY(-52px)}}
@keyframes mm-fade-up{from{opacity:0;transform:translateY(8px)}}
@keyframes mm-fade-down{from{opacity:0;transform:translateY(-8px)}}
@keyframes mm-blink{50%{opacity:0}}
@keyframes mm-pop{from{transform:scale(0)}}
`

export const SANS = 'font-[family-name:"Instrument_Sans","Instrument_Sans_Fallback",ui-sans-serif,system-ui,sans-serif]'
export const MONO = 'font-[family-name:"Geist_Mono",ui-monospace,"SF_Mono",Menlo,monospace]'

export const INSET =
  'pl-[max(20px,env(safe-area-inset-left))] pr-[max(20px,env(safe-area-inset-right))] sm:px-8 lg:px-14'

export const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-solid focus-visible:outline-primary'

export const BUTTON_BASE = `h-auto gap-0 rounded-none border-0 bg-transparent p-0! text-base leading-[1.5] font-normal active:not-aria-[haspopup]:translate-y-0 ${FOCUS}`

export const PAUSE_IDLE = 'group-data-[active=false]/hero:[animation-play-state:paused]'

export const GLOW_DOT =
  "relative rounded-full bg-primary shadow-[0_0_6px_1px_rgb(255_77_148/0.9),0_0_16px_4px_rgb(255_77_148/0.45)] after:absolute after:inset-0 after:rounded-[inherit] after:bg-primary after:content-[''] after:animate-[mm-ping_1.9s_cubic-bezier(0,0,0.2,1)_infinite] group-data-[active=false]/hero:after:[animation-play-state:paused] motion-reduce:after:animate-none motion-reduce:after:opacity-0"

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

const subscribe = () => () => {}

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

export const GLOW_COLORS = {
  core: [1, 0.93, 0.96],
  hot: [1, 0.48, 0.71],
  main: [0.94, 0.21, 0.5],
  deep: [0.56, 0.08, 0.31],
  page: [0.039, 0.024, 0.035]
}
export const GLOW_COLORS_LIGHT = {
  core: [1, 1, 1],
  hot: [0.55, 0.58, 0.5],
  main: [0.34, 0.38, 0.3],
  deep: [0.16, 0.2, 0.14],
  page: [0.984, 0.965, 0.973]
}
export const GLOW_INK = [0.88, 0.2, 0.48]
export const THEME_SECONDS = 0.45

export const GLOW = {
  beam: 0.75,
  glow: 1,
  follow: 0.32,
  lift: 26,
  radius: 1.15,
  riseSeconds: 2.2,
  sweepSeconds: 6.5,
  aurora: 0.6,
  grid: 0.55
}
export const LINE_MS = 2600

export const EASE_OUT = [0.22, 1, 0.36, 1] as const

export const COPY = {
  brand: 'minutely',
  eyebrow: 'No bot joins your call',
  titleTop: 'Meeting minutes,',
  titleBottom: 'done before you hang up.',
  subtext:
    'Minutely listens quietly, writes the minutes, pulls out every decision and owner, and sends the follow-ups while the call is still ending.',
  note: 'Free for your first 10 meetings',
  works: ['Zoom', 'Google Meet', 'Teams'],
  primary: 'Try Minutely free',
  primaryHover: 'Start recording',
  navCta: 'Try free',
  login: 'Log in'
}

export type NavIconId = 'mic' | 'list-checks' | 'search' | 'send' | 'video' | 'message-square-text' | 'file-text'

export type NavItemType = { label: string; href: string; description?: string; icon: NavIconId }

export type NavMenuType = {
  label: string
  items: NavItemType[]
  footer?: { label: string; href: string }
}

export type NavLinkType = { label: string; href: string; menu?: NavMenuType[] }

export const NAV_LINKS: NavLinkType[] = [
  {
    label: 'Product',
    href: '#product',
    menu: [
      {
        label: 'Product',
        items: [
          {
            label: 'Live minutes',
            href: '#live-minutes',
            description: 'Notes written while the call runs',
            icon: 'mic'
          },
          {
            label: 'Decisions & owners',
            href: '#decisions',
            description: 'Every action item, owned and dated',
            icon: 'list-checks'
          },
          {
            label: 'Ask your meetings',
            href: '#ask',
            description: 'Answers from every past call',
            icon: 'search'
          },
          { label: 'Follow-ups', href: '#follow-ups', description: 'Sent before everyone has left', icon: 'send' }
        ],
        footer: { label: 'See how Minutely works', href: '#how-it-works' }
      }
    ]
  },
  {
    label: 'Integrations',
    href: '#integrations',
    menu: [
      {
        label: 'Records from',
        items: [
          { label: 'Zoom', href: '#zoom', icon: 'video' },
          { label: 'Google Meet', href: '#google-meet', icon: 'video' },
          { label: 'Microsoft Teams', href: '#teams', icon: 'video' }
        ]
      },
      {
        label: 'Sends to',
        items: [
          { label: 'Slack', href: '#slack', icon: 'message-square-text' },
          { label: 'Notion', href: '#notion', icon: 'file-text' },
          { label: 'Linear', href: '#linear', icon: 'list-checks' }
        ],
        footer: { label: 'All integrations', href: '#integrations' }
      }
    ]
  },
  { label: 'Security', href: '#security' },
  { label: 'Pricing', href: '#pricing' }
]

export type SpeakerType = { name: string; tint: string }

export const SPEAKERS: SpeakerType[] = [
  { name: 'Maya', tint: '#d9a48c' },
  { name: 'Leo', tint: '#8fb0d6' },
  { name: 'Priya', tint: '#c3a6dd' },
  { name: 'Sam', tint: '#9fc7a2' }
]

export type LineType = { speaker: number; text: string }
export const TRANSCRIPT: LineType[] = [
  { speaker: 0, text: 'Let’s lock the pricing page this week.' },
  { speaker: 1, text: 'EU churn went up two percent since March.' },
  { speaker: 2, text: 'I can dig into that cohort by Thursday.' },
  { speaker: 0, text: 'Great. Sam, where are we on onboarding?' },
  { speaker: 3, text: 'New flow ships Monday, behind a flag.' },
  { speaker: 1, text: 'Can we move the launch to the 14th?' },
  { speaker: 0, text: 'Yes, the 14th. I’ll tell marketing today.' },
  { speaker: 2, text: 'I’ll send the churn notes to everyone.' }
]
export const SUMMARY = [
  { after: 1, text: 'Pricing page locks this week' },
  { after: 3, text: 'EU churn up 2%, cohort review Thursday' },
  { after: 6, text: 'Launch moves to the 14th' }
]
export const ACTIONS = [
  { after: 2, owner: 'Priya', text: 'Review EU churn cohort', due: 'Thu' },
  { after: 4, owner: 'Sam', text: 'Ship onboarding behind a flag', due: 'Mon' },
  { after: 7, owner: 'Maya', text: 'Tell marketing the new date', due: 'Today' }
]
export const TILT = { x: 4, y: 6 }
export const ASK = [
  {
    question: 'What did we decide about the launch?',
    answer: 'The launch moves to the 14th. Maya tells marketing today.',
    source: 'Weekly product sync · 19:51'
  },
  {
    question: 'Who owns the EU churn review?',
    answer: 'Priya. She reviews the EU cohort by Thursday and sends the notes to everyone.',
    source: 'Weekly product sync · 19:00'
  },
  {
    question: 'What ships next week?',
    answer: 'The new onboarding flow, on Monday, behind a flag. Sam owns it.',
    source: 'Weekly product sync · 19:27'
  }
]
