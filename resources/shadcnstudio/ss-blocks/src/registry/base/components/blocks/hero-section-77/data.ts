import { useEffect, useState, useSyncExternalStore } from 'react'
import type { RefObject } from 'react'

import { clsx } from 'clsx'
import type { ClassValue } from 'clsx'

import { cn } from '@/lib/utils'

export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Instrument+Serif:ital@1&family=Schibsted+Grotesk:wght@400..800&display=swap'

export const IMAGE_PATH = 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero'

export const SANS = 'font-[family-name:"Schibsted_Grotesk","Paylark_Sans_Fallback",ui-sans-serif,system-ui,sans-serif]'

export const SERIF = 'font-[family-name:"Instrument_Serif","Paylark_Serif_Fallback",ui-serif,Georgia,serif]'

export const MONO = 'font-[family-name:"DM_Mono","Paylark_Mono_Fallback",ui-monospace,monospace]'

export const EASE_OUT = 'ease-[cubic-bezier(0.22,1,0.36,1)]'

// Fallback faces measured against Arial, Times and Courier, so the web fonts swap in without moving anything.
// The view-transition rule lets the theme switch's strips rise over a still copy of the old page
export const STYLES = `
@font-face {
  font-family: 'Paylark Sans Fallback';
  src: local('Arial');
  font-weight: 400 500;
  size-adjust: 104.4%;
  ascent-override: 93.87%;
  descent-override: 24.9%;
  line-gap-override: 0%;
}
@font-face {
  font-family: 'Paylark Sans Fallback';
  src: local('Arial Bold'), local('Arial-BoldMT');
  font-weight: 600 800;
  size-adjust: 101.97%;
  ascent-override: 96.11%;
  descent-override: 25.5%;
  line-gap-override: 0%;
}
@font-face {
  font-family: 'Paylark Serif Fallback';
  src: local('Times New Roman Italic'), local('TimesNewRomanPS-ItalicMT'), local('Times New Roman');
  font-style: italic;
  size-adjust: 88.6%;
  ascent-override: 111.74%;
  descent-override: 34.99%;
  line-gap-override: 0%;
}
@font-face {
  font-family: 'Paylark Mono Fallback';
  src: local('Courier New');
  size-adjust: 99.98%;
  ascent-override: 99.02%;
  descent-override: 31.01%;
  line-gap-override: 0%;
}
html:has([data-pl-root])::view-transition-old(root),
html:has([data-pl-root])::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}
@keyframes pl-rise {
  from { opacity: 0; transform: translateY(14px); }
}
@keyframes pl-orbit {
  from { transform: translate(-50%, -50%) rotate(0turn); }
  to { transform: translate(-50%, -50%) rotate(1turn); }
}
@keyframes pl-word {
  from { transform: translateY(100%); clip-path: inset(-20% -10% 100% -10%); }
  to { transform: none; clip-path: inset(-20% -10% -20% -10%); }
}
@keyframes pl-pop {
  from { opacity: 0; transform: scale(0.2) rotate(-25deg); }
}
@keyframes pl-ink {
  from { clip-path: inset(-20% 100% -20% -10%); }
  to { clip-path: inset(-20% -10% -20% -10%); }
}
@keyframes pl-focus {
  from { opacity: 0; filter: blur(10px); transform: translateY(8px); }
}
@keyframes pl-drop {
  from { opacity: 0; transform: translateY(-14px); }
}
@keyframes pl-land {
  from { opacity: 0; transform: perspective(1400px) translateY(150px) rotateX(24deg) scale(0.94); }
}
`

export type CountryId = 'uk' | 'de' | 'in' | 'jp' | 'br'

export type PatternType = 'weave' | 'waves' | 'rosettes' | 'scales' | 'swell'

// A deduction: its share of the sample pay, and the part of any pay above that it takes
type LineType = { label: string; base: number; rate: number }

export type CountryType = {
  short: string
  symbol: string
  locale: string
  currency: string

  // The bank network pay goes out on
  rail: string
  gross: number

  // Pounds to one unit of the currency, rounded, for the run's total
  toPounds: number
  lines: LineType[]

  // The payslip's security print: its colour, the lines drawn on it and the pattern
  ink: string
  tint: string
  pattern: PatternType
}

export const COUNTRIES: Record<CountryId, CountryType> = {
  uk: {
    short: 'UK',
    symbol: '£',
    locale: 'en-GB',
    currency: 'GBP',
    rail: 'Faster Payments',
    gross: 3400,
    toPounds: 1,
    lines: [
      { label: 'Income tax', base: 436, rate: 0.19 },
      { label: 'National Insurance', base: 188, rate: 0.08 },
      { label: 'Pension', base: 170, rate: 0.05 }
    ],
    ink: '#2a4fd0',
    tint: '#a9bcff',
    pattern: 'weave'
  },
  de: {
    short: 'Germany',
    symbol: '€',
    locale: 'en-GB',
    currency: 'EUR',
    rail: 'SEPA transfer',
    gross: 4200,
    toPounds: 0.87,
    lines: [
      { label: 'Income tax', base: 566, rate: 0.3 },
      { label: 'Pension', base: 445, rate: 0.106 },
      { label: 'Health insurance', base: 441, rate: 0.105 }
    ],
    ink: '#f0a51b',
    tint: '#ffe4ad',
    pattern: 'waves'
  },
  in: {
    short: 'India',
    symbol: '₹',
    locale: 'en-GB',
    currency: 'INR',
    rail: 'NEFT transfer',
    gross: 120000,
    toPounds: 0.0085,
    lines: [
      { label: 'Income tax', base: 7345, rate: 0.156 },
      { label: 'Provident fund', base: 7200, rate: 0 },
      { label: 'Prof. tax', base: 200, rate: 0 }
    ],
    ink: '#d63f78',
    tint: '#ffc2d8',
    pattern: 'rosettes'
  },
  jp: {
    short: 'Japan',
    symbol: '¥',
    locale: 'en-GB',
    currency: 'JPY',
    rail: 'Zengin transfer',
    gross: 380000,
    toPounds: 0.005,
    lines: [
      { label: 'Income tax', base: 9300, rate: 0.09 },
      { label: 'Social insurance', base: 57000, rate: 0.15 },
      { label: 'Resident tax', base: 17500, rate: 0 }
    ],
    ink: '#0e7f8c',
    tint: '#a5e4e4',
    pattern: 'scales'
  },
  br: {
    short: 'Brazil',
    symbol: 'R$',
    locale: 'en-GB',
    currency: 'BRL',
    rail: 'Pix transfer',
    gross: 9500,
    toPounds: 0.14,
    lines: [
      { label: 'Social security', base: 951, rate: 0 },
      { label: 'Income tax', base: 1442, rate: 0.275 },
      { label: 'Health plan', base: 180, rate: 0 }
    ],
    ink: '#3f9b3e',
    tint: '#c9efb4',
    pattern: 'swell'
  }
}

export const COUNTRY_IDS = Object.keys(COUNTRIES) as CountryId[]

export type PersonType = {
  name: string
  role: string
  photo: string
  country: CountryId

  // The last digits of the account their pay goes to
  account: string

  // 1 is the country's sample pay; 1.1 earns a tenth more
  level: number
}

export const PEOPLE: PersonType[] = [
  {
    name: 'Clara Vogt',
    role: 'Designer',
    photo: `${IMAGE_PATH}/paylark-clara.webp?width=160&format=auto`,
    country: 'de',
    account: '3307',
    level: 1
  },
  {
    name: 'Priya Nair',
    role: 'Data analyst',
    photo: `${IMAGE_PATH}/paylark-priya.webp?width=160&format=auto`,
    country: 'in',
    account: '9054',
    level: 1.04
  },
  {
    name: 'Emi Sato',
    role: 'Writer',
    photo: `${IMAGE_PATH}/paylark-emi.webp?width=160&format=auto`,
    country: 'jp',
    account: '1182',
    level: 1
  },
  {
    name: 'Tom Ellis',
    role: 'Engineer',
    photo: `${IMAGE_PATH}/paylark-tom.webp?width=160&format=auto`,
    country: 'uk',
    account: '6640',
    level: 1.05
  },
  {
    name: 'Rafael Lima',
    role: 'Sales lead',
    photo: `${IMAGE_PATH}/paylark-rafael.webp?width=160&format=auto`,
    country: 'br',
    account: '2715',
    level: 1.08
  },
  {
    name: 'Jonas Weber',
    role: 'Operations',
    photo: `${IMAGE_PATH}/paylark-jonas.webp?width=160&format=auto`,
    country: 'de',
    account: '8093',
    level: 1.12
  },
  {
    name: 'Kwame Mensah',
    role: 'Support',
    photo: `${IMAGE_PATH}/paylark-kwame.webp?width=160&format=auto`,
    country: 'uk',
    account: '4821',
    level: 0.94
  }
]

// The first pay run's month, 0 for January
export const FIRST_MONTH = 10

// One person's pay, step by step, and how long each step is held, in ms
export const STEPS = [
  { id: 'arrive', hold: 620 },
  { id: 'gross', hold: 280 },
  { id: 'first', hold: 280 },
  { id: 'second', hold: 280 },
  { id: 'third', hold: 280 },
  { id: 'net', hold: 760 },
  { id: 'send', hold: 640 },
  { id: 'stamp', hold: 1200 }
] as const

export const STEP = { arrive: 0, gross: 1, net: 5, send: 6, stamp: 7 }

// How long the dashboard rests before a run starts by itself, and on the finished one, in ms
export const READY_MS = 1300
export const DONE_MS = 3200

export const COMPANY = { name: 'Fernhill Ltd', admin: 'Nadia Cole' }

export const PAPER = {
  // Edge softness in px and sway speed
  blur: 34,
  speed: 0.9,

  // How fast the front sheets follow the mouse's seesaw, and the back ones after them
  lean: 2.2,
  lag: 1.6,
  maxRatio: 1,
  frameMs: 32
}

export const ELEVATE =
  'shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(20_33_61/0.06),0_14px_30px_-16px_rgb(20_33_61/0.28)]'

// --pd-bar-mid is never defined, as in the original, so the hover shadow drops out while the card lifts
export const CARD_HOVER =
  'group/card ease-[cubic-bezier(0.22,1,0.36,1)] transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_16px_28px_-14px_rgb(42_60_160/0.5),0_0_0_1px_var(--pd-bar-mid)] motion-reduce:transition-none motion-reduce:hover:translate-y-0'

// The width the nav, the copy and the dashboard share: a whole number of strips, so their edges meet
export const FRAME = 'mx-auto w-[calc(var(--strips)*var(--strip))]'

export type PayType = {
  gross: string
  lines: { label: string; amount: string }[]
  net: string

  // The take-home in the person's own currency
  amount: number
  inPounds: number
}

export const money = (country: CountryType, amount: number) =>
  new Intl.NumberFormat(country.locale, {
    style: 'currency',
    currency: country.currency,
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0
  }).format(amount)

// The country's sample, with anything above it taxed at each line's own rate
export const payFor = ({ country: id, level }: PersonType): PayType => {
  const country = COUNTRIES[id]
  const extra = Math.round(country.gross * (level - 1))
  const gross = country.gross + extra
  const amounts = country.lines.map(line => Math.round(line.base + extra * line.rate))
  const taken = amounts.reduce((sum, amount) => sum + amount, 0)

  return {
    gross: money(country, gross),
    lines: country.lines.map((line, index) => ({ label: line.label, amount: `−${money(country, amounts[index])}` })),
    net: money(country, gross - taken),
    amount: gross - taken,
    inPounds: (gross - taken) * country.toPounds
  }
}

export const PAYS = PEOPLE.map(payFor)

export const pounds = (amount: number) => `£${Math.round(amount).toLocaleString('en-GB')}`

export const monthName = (month: number) =>
  new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, month, 15)))

// Payday is day 30, or the last day of a February
export const payDate = (month: number) => `${month === 1 ? 28 : 30} ${monthName(month)}`

export type PayRunType = {
  month: number

  // Whose pay is being worked out, and at which step; once done, the last person at the last step
  person: number
  step: number
  paid: number
  isReady: boolean
  isDone: boolean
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
