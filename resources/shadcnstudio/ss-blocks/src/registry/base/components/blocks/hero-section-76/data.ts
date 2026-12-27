import { useEffect, useState, useSyncExternalStore } from 'react'
import type { RefObject } from 'react'

import { clsx } from 'clsx'
import type { ClassValue } from 'clsx'

import { cn } from '@/lib/utils'

import type { IconName } from '@/components/shadcn-studio/blocks/hero-section-76/icons'

export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Anek+Latin:wdth,wght@100,400..800&family=Manrope:wght@400;500;600;700;800&display=swap'

export const IMAGE_PATH = 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero'

export const PROOF_FACES = [
  { name: 'Leo', image: `${IMAGE_PATH}/fundra-avatar-leo.webp?width=128&format=auto` },
  { name: 'Ana', image: `${IMAGE_PATH}/fundra-avatar-ana.webp?width=128&format=auto` },
  { name: 'Sam', image: `${IMAGE_PATH}/fundra-avatar-sam.webp?width=128&format=auto` },
  { name: 'Priya', image: `${IMAGE_PATH}/fundra-avatar-priya.webp?width=128&format=auto` },
  { name: 'Jon', image: `${IMAGE_PATH}/fundra-avatar-jon.webp?width=128&format=auto` }
]

export type VerdictType = 'saved' | 'flagged' | 'blocked' | 'sorted' | 'paid'

export const VERDICT_ICON: Record<VerdictType, IconName> = {
  saved: 'piggy-bank',
  flagged: 'triangle-alert',
  blocked: 'shield-x',
  sorted: 'tag',
  paid: 'circle-check'
}

export type HistoryRowType = {
  merchant: string
  icon: IconName
  color: string
  amount: string
  when: string

  // The badge the AI's scan leaves on the row
  verdict: VerdictType
  tag: string

  // What the AI does about it while its step plays, and how it ends
  working?: string
  result?: string
}

export type BeatType = {
  caption: string

  // Defaults to SCENE.beatMs
  ms?: number

  // The history row the beat is about; null when it is about the whole list or the card
  row: number | null
  isCard?: boolean
  verdict: VerdictType
  title: string
  body: string

  // With `done`, the AI taps the notification's button and it turns into that
  action?: string
  done?: string
  progress?: number

  // Dollars taken from the card's balance
  spend?: number
}

export type WatchedBillType = {
  label: string
  icon: IconName
  color: string
  status: string

  // The history row this bill is; null when the story leaves it alone
  row: number | null
  doneStatus?: string
}

export const APP = {
  name: 'Fundra',
  avatar: `${IMAGE_PATH}/fundra-avatar-maya.webp?width=128&format=auto`,
  walletTitle: 'Wallet',
  walletSubtitle: 'Maya’s cards & payments',
  addBalance: 'Add balance',
  currency: 'USD',
  quickTitle: 'Bills Fundra watches',
  seeMore: 'See all',
  addLabel: 'Link app',
  cardLast4: '4821',
  balanceLabel: 'Total balance',
  startBalance: 12480.2,
  agentName: 'Fundra AI',
  listTitle: 'Latest transactions'
}

export const LINK = {
  title: 'Link your other apps',
  body: 'Fundra checks the payments you make in these too.',
  apps: [
    { name: 'Northbank', detail: 'Current account', icon: 'landmark' as IconName, color: '#2f6fde' },
    { name: 'Zipp Pay', detail: 'Payment app', icon: 'wallet' as IconName, color: '#7c5cff' },
    { name: 'Cartly', detail: 'Shopping app', icon: 'shopping-bag' as IconName, color: '#f08a24' }
  ],
  done: '3 apps linked'
}

export const PERMISSION = {
  title: 'Let Fundra AI check your payments?',
  body: 'It reads payments from every account you link, even ones made in other apps.',
  items: ['Read transactions from linked accounts', 'Flag duplicates and fraud', 'Pay bills only when you approve'],
  deny: 'Not now',
  allow: 'Allow',
  allowed: 'Allowed'
}

// The first four are the ones the story acts on
export const HISTORY: HistoryRowType[] = [
  {
    merchant: 'Figma',
    icon: 'pen-tool',
    color: '#16190f',
    amount: '−$45.00',
    when: '09:12',
    verdict: 'saved',
    tag: 'Charged twice',
    working: 'Requesting refund',
    result: 'Refund on its way'
  },
  {
    merchant: 'City Power',
    icon: 'zap',
    color: '#e09a0b',
    amount: '−$84.30',
    when: 'Due tomorrow',
    verdict: 'paid',
    tag: 'Bill due',
    working: 'Paying bill',
    result: 'Paid on time'
  },
  {
    merchant: 'Unknown, Lagos',
    icon: 'globe',
    color: '#b42318',
    amount: '−$980.00',
    when: '03:41',
    verdict: 'blocked',
    tag: 'Not you',
    working: 'Freezing card',
    result: 'Card frozen'
  },
  {
    merchant: 'Netflix',
    icon: 'tv',
    color: '#e50914',
    amount: '−$22.99',
    when: 'Monthly',
    verdict: 'flagged',
    tag: 'Price up $2',
    working: 'Finding a cheaper plan',
    result: 'Plan switched'
  },
  {
    merchant: 'Uber',
    icon: 'car',
    color: '#16190f',
    amount: '−$27.60',
    when: 'Last night',
    verdict: 'paid',
    tag: 'Split 3 ways'
  },
  {
    merchant: 'Spotify',
    icon: 'music',
    color: '#1db954',
    amount: '−$11.99',
    when: 'Monthly',
    verdict: 'saved',
    tag: 'Student plan'
  }
]

export const WATCHED_BILLS: WatchedBillType[] = [
  { label: 'Power', icon: 'zap', color: '#e09a0b', status: 'Due tmrw', row: 1, doneStatus: 'Paid' },
  { label: 'Rent', icon: 'house', color: '#5b8def', status: 'Paid', row: null },
  { label: 'Phone', icon: 'smartphone', color: '#8e8e93', status: 'On track', row: null },
  { label: 'Netflix', icon: 'tv', color: '#e50914', status: '↑ $2', row: 3, doneStatus: 'Switched' }
]

export const STORY: BeatType[] = [
  {
    caption: 'Reading all 214 of her payments.',
    row: null,
    verdict: 'sorted',
    title: 'Your history is checked',
    body: '214 payments across 4 apps read. 4 need you, the rest look fine.'
  },
  {
    caption: 'Figma charged her twice. I’ve asked for a refund.',
    row: 0,
    verdict: 'saved',
    title: 'Figma charged you twice',
    body: 'Same $45, four minutes apart. I asked for a refund.',
    action: 'Track refund'
  },
  {
    caption: 'Her power bill is due tomorrow. Paying it now.',
    ms: 3400,
    row: 1,
    verdict: 'paid',
    title: 'City Power is due tomorrow',
    body: '$84.30 from your bills pot, before any late fee.',
    action: 'Pay $84.30',
    done: 'Paid on time',
    spend: 84.3
  },
  {
    caption: 'That Lagos payment isn’t her. Blocked it.',
    row: 2,
    verdict: 'blocked',
    title: 'Blocked $980 in Lagos',
    body: 'New country at 3:41 am. Your card is frozen.',
    action: 'It was me'
  },
  {
    caption: 'Netflix got pricier. I found her a cheaper plan.',
    row: 3,
    verdict: 'flagged',
    title: 'Netflix went up $2',
    body: 'A cheaper plan fits how you watch.',
    action: 'Switch plan'
  },
  {
    caption: 'She spent less this month, so $40 goes to savings.',
    ms: 3200,
    row: null,
    isCard: true,
    verdict: 'saved',
    title: '$40 moved to Lisbon trip',
    body: 'You spent $320 less than usual this month.',
    progress: 0.68,
    spend: 40
  },
  {
    caption: 'All sorted. She only hears about what matters.',
    row: null,
    verdict: 'sorted',
    title: 'All sorted for this week',
    body: '$45 refund on its way, 1 bill paid, card kept safe, $40 saved.',
    ms: 3400
  }
]

// Home screen, app opening, permission, linking, waking: each caption with how long it holds
export const INTRO = [
  { caption: 'Maya’s opening me on her phone…', ms: 2400 },
  { caption: 'Loading her balance and payments.', ms: 1700 },
  { caption: 'First, Maya has to let me read her payments.', ms: 2700 },
  { caption: 'She links her other apps too, so I see every payment.', ms: 3700 },
  { caption: 'I’m awake. Let me look at everything.', ms: 1900 }
]

export const CHAPTERS = [
  { label: 'Open the app', from: 0 },
  { label: 'Allows AI', from: 2 },
  { label: 'AI wakes up', from: 4 },
  { label: 'Reads history', from: 5 },
  { label: 'Sorts it out', from: 6 }
]

export const HOME = {
  date: 'Wednesday, 18 November',
  time: '9:41',
  stepLabel: 'Step'
}

export const SCENE = {
  beatMs: 2800,

  // Degrees the phone sways toward the mouse
  parallax: 6
}

export const HOME_APPS: { icon: IconName; color: string; label: string }[] = [
  { icon: 'message-circle', color: '#34c759', label: 'Messages' },
  { icon: 'calendar', color: '#ff6b5b', label: 'Calendar' },
  { icon: 'image', color: '#f4b740', label: 'Photos' },
  { icon: 'camera', color: '#8e8e93', label: 'Camera' },
  { icon: 'map', color: '#4cb6e6', label: 'Maps' },
  { icon: 'sparkles', color: '', label: 'Fundra' },
  { icon: 'cloud-sun', color: '#5b8def', label: 'Weather' },
  { icon: 'clock', color: '#1c1c1e', label: 'Clock' },
  { icon: 'notebook', color: '#f7c948', label: 'Notes' },
  { icon: 'music', color: '#fa4d6a', label: 'Music' },
  { icon: 'compass', color: '#2f80ed', label: 'Safari' },
  { icon: 'settings', color: '#9a9aa0', label: 'Settings' }
]

export const DOCK_APPS: { icon: IconName; color: string }[] = [
  { icon: 'phone', color: '#34c759' },
  { icon: 'mail', color: '#2f80ed' },
  { icon: 'compass', color: '#2f80ed' },
  { icon: 'music', color: '#fa4d6a' }
]

// Screen geometry in px; the scene scrolls each step's subject into view with the same numbers
export const SCREEN = {
  width: 252,
  height: 542,
  card: { x: 26, y: 92, width: 200, height: 118 },
  pocket: { x: 12, y: 120, width: 228, height: 118 },
  quick: { y: 250 },
  list: { x: 12, y: 362, width: 228, rowHeight: 54 },

  // On wide screens the panel's foot cuts the phone this far down its screen
  crop: 455
}

export const PAGE_MAX_SCROLL = SCREEN.list.y + HISTORY.length * SCREEN.list.rowHeight + 16 - SCREEN.crop

const GRID = { left: 22, top: 150, cell: 54, row: 74, icon: 46 }
const FUNDRA_INDEX = 5

export const HOME_GRID = { left: GRID.left, top: GRID.top }

// The app grows out of its home-screen icon
export const FUNDRA_ICON_CENTRE = {
  x: GRID.left + (FUNDRA_INDEX % 4) * GRID.cell + GRID.icon / 2,
  y: GRID.top + Math.floor(FUNDRA_INDEX / 4) * GRID.row + GRID.icon / 2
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
