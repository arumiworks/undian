import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { RefObject } from 'react'

import type { ClassValue } from 'clsx'

import { cn } from '@/lib/utils'

import type { AddOnIconId, BrandId, ProductId } from '@/assets/svg/billforge-brand-mark'

export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,400..800;1,14..32,800&family=JetBrains+Mono:wght@400..600&display=swap'

export const KEYFRAMES = '@keyframes billforge-rise{from{opacity:0;transform:translateY(10px)}}'

// An entrance from the first paint, before JavaScript. The delay sits inside the shorthand
export const RISE = {
  copy: 'animate-[billforge-rise_0.55s_cubic-bezier(0.22,1,0.36,1)_60ms_both] motion-reduce:animate-none',
  action: 'animate-[billforge-rise_0.55s_cubic-bezier(0.22,1,0.36,1)_150ms_both] motion-reduce:animate-none'
}

export const MONO_FONT = 'font-[family-name:"JetBrains_Mono",ui-monospace,"SF_Mono",Menlo,monospace]'

export const FRAME = 'mx-auto w-full max-w-[1680px] px-4 sm:px-6 lg:px-10 xl:px-[clamp(28px,2.23vw,32px)]'

// Neutralises the studio Button's own box and type, so each button is styled from nothing
const BUTTON_RESET =
  'h-auto gap-0 rounded-none border-0 bg-transparent p-0! text-base font-normal tracking-normal text-inherit transition-none focus-visible:ring-0 focus-visible:outline-solid active:not-aria-[haspopup]:translate-y-0 disabled:pointer-events-auto disabled:opacity-100'

// A later text-[…] drops an earlier leading-*, so the line height goes last
export const buttonClass = (...classes: ClassValue[]) => cn(BUTTON_RESET, classes, 'leading-[1.5]')

export const SKIN = {
  metal:
    '[background:repeating-linear-gradient(90deg,_rgb(255_255_255_/_0.03)_0_1px,_rgb(0_0_0_/_0.045)_1px_2px,_transparent_2px_3px),_linear-gradient(180deg,_rgb(255_255_255_/_0.05)_0%,_transparent_30%,_rgb(0_0_0_/_0.62)_100%),_linear-gradient(90deg,_#101112_0%,_#2a2c2e_4%,_#5b5e62_11%,_#8a8d91_18%,_#65686c_27%,_#45484b_38%,_#8f9296_49%,_#a3a6a9_52%,_#5a5d60_64%,_#6c6f73_76%,_#8b8e92_83%,_#4d5053_91%,_#242628_96%,_#0f1011_100%)]',
  rim: '[background:linear-gradient(90deg,_rgb(0_0_0_/_0.62),_transparent_9%,_transparent_91%,_rgb(0_0_0_/_0.62)),_linear-gradient(180deg,_#45484c_0%,_#292b2e_10%,_#18191b_30%,_#111213_60%,_#0b0c0c_88%,_#17181a_100%)] [box-shadow:inset_0_1px_0_rgb(255_255_255_/_0.32),_inset_0_-1px_0_rgb(232_236_224_/_0.2),_inset_0_-12px_18px_-10px_rgb(0_0_0_/_0.7),_0_1px_0_rgb(0_0_0_/_0.7),_0_28px_42px_-14px_rgb(0_0_0_/_0.85)]',
  rimFace: '[background:linear-gradient(180deg,_rgb(255_255_255_/_0.13),_transparent)]',
  recess:
    '[background:linear-gradient(180deg,_#000_0%,_#030403_55%,_#0c100a_100%)] [box-shadow:inset_0_7px_10px_rgb(0_0_0_/_1),_inset_0_-1px_2px_rgb(160_220_100_/_0.12),_0_-1px_0_rgb(0_0_0_/_0.7),_0_1px_0_rgb(255_255_255_/_0.1)]',
  recessLip:
    '[background:linear-gradient(90deg,_transparent,_rgb(200_245_140_/_0.45)_20%,_rgb(220_252_170_/_0.55)_50%,_rgb(200_245_140_/_0.45)_80%,_transparent)]',
  glowLine:
    '[background:linear-gradient(90deg,_transparent,_#c9f292_6%,_#eaffcc_50%,_#c9f292_94%,_transparent)] [box-shadow:0_0_3px_rgb(206_250_140_/_0.9),_0_0_12px_1px_rgb(150_225_80_/_0.32)]',
  glowSpill: '[background:radial-gradient(48%_75%_at_50%_45%,_rgb(170_236_100_/_0.2),_transparent_78%)]',
  coupon:
    '[mask:radial-gradient(circle_9px_at_0_50%,_#0000_98%,_#000)_left_/_51%_100%_no-repeat,_radial-gradient(circle_9px_at_100%_50%,_#0000_98%,_#000)_right_/_51%_100%_no-repeat]',
  couponFill:
    '[mask:radial-gradient(circle_10px_at_-1px_50%,_#0000_98%,_#000)_left_/_51%_100%_no-repeat,_radial-gradient(circle_10px_at_calc(100%_+_1px)_50%,_#0000_98%,_#000)_right_/_51%_100%_no-repeat]',
  blade:
    '[background:linear-gradient(180deg,_#f6f8f2,_#9a9d9f_60%,_#5d6062)] [box-shadow:0_0_6px_rgb(214_252_160_/_0.9)]',
  spark:
    '[background:linear-gradient(90deg,_transparent,_rgb(200_248_130_/_0.15)_40%,_rgb(226_255_180_/_0.9))] [border-radius:999px]',
  develop:
    '[background:linear-gradient(180deg,_rgb(8_11_6_/_0.62)_0,_rgb(22_28_14_/_0.22)_16px,_transparent_64px),_linear-gradient(180deg,_rgb(196_240_126_/_0.28)_0,_transparent_34px),_linear-gradient(180deg,_rgb(242_240_234_/_0.97)_0%,_rgb(242_240_234_/_0.82)_30%,_rgb(242_240_234_/_0)_100%)]'
}

export type DocType = 'quote' | 'invoice'

export type LineType = {
  id: string
  name: string

  // The license or plan, printed under the name
  plan: string
  quantity: number
  unitPrice: number
}

export type AddOnType = LineType & {
  icon: AddOnIconId

  // Shown when hovering the add-on in the builder
  description: string
}

export type ProductType = {
  id: ProductId

  // The order's name in the builder, and what kind of block it is
  sample: string
  kind: 'Hero' | 'Landing'
  product: LineType
  addOns: AddOnType[]

  defaultAddOns: string[]
}

// Shown in the receipt and used to format every amount
export const CURRENCY = {
  code: 'USD',
  locale: 'en-US'
}

export const DOCUMENT = {
  year: 2026,

  // The first estimate or invoice number; each print after the first issues the next one
  firstNumber: 142,
  validDays: 15,

  // A fixed date keeps the server and browser render identical
  issuedOn: '2026-11-17',
  merchant: 'MotionUIKit',
  merchantSite: 'motionuikit.io',
  client: 'Northwind Studio',
  payHost: 'pay.billforge.app'
}

export const PROMO = {
  code: 'LAUNCH20',
  rate: 0.2
}

export const TAX_RATE = 0

export const PRODUCTS: ProductType[] = [
  {
    id: 'aeron',
    sample: 'Aeron',
    kind: 'Hero',
    product: {
      id: 'aeron-hero',
      name: 'Aeron Hero Section',
      plan: 'Hero section · Pro license',
      quantity: 1,
      unitPrice: 49
    },
    addOns: [
      {
        id: 'aeron-updates',
        name: 'Lifetime updates',
        plan: 'Add-on · lifetime',
        icon: 'updates',
        quantity: 1,
        unitPrice: 19,
        description: 'Every fix and improvement to this hero, forever'
      },
      {
        id: 'aeron-support',
        name: 'Priority support',
        plan: 'Add-on · 12 months',
        icon: 'support',
        quantity: 1,
        unitPrice: 29,
        description: 'Answers within one business day'
      },
      {
        id: 'aeron-client',
        name: 'Client-project license',
        plan: 'License upgrade · lifetime',
        icon: 'client',
        quantity: 1,
        unitPrice: 59,
        description: 'Use this hero in websites you build for clients'
      }
    ],
    defaultAddOns: ['aeron-updates', 'aeron-support']
  },
  {
    id: 'stakup',
    sample: 'Stakup',
    kind: 'Hero',
    product: {
      id: 'stakup-hero',
      name: 'Stakup Hero Section',
      plan: 'Hero section · Pro license',
      quantity: 1,
      unitPrice: 39
    },
    addOns: [
      {
        id: 'stakup-updates',
        name: 'Lifetime updates',
        plan: 'Add-on · lifetime',
        icon: 'updates',
        quantity: 1,
        unitPrice: 15,
        description: 'Every fix and improvement to this hero, forever'
      },
      {
        id: 'stakup-support',
        name: 'Priority support',
        plan: 'Add-on · 12 months',
        icon: 'support',
        quantity: 1,
        unitPrice: 25,
        description: 'Answers within one business day'
      },
      {
        id: 'stakup-client',
        name: 'Client-project license',
        plan: 'License upgrade · lifetime',
        icon: 'client',
        quantity: 1,
        unitPrice: 49,
        description: 'Use this hero in websites you build for clients'
      }
    ],
    defaultAddOns: ['stakup-updates', 'stakup-support']
  },
  {
    id: 'lumetra',
    sample: 'Lumetra AI',
    kind: 'Hero',
    product: {
      id: 'lumetra-hero',
      name: 'Lumetra AI Hero Section',
      plan: 'Hero section · Pro license',
      quantity: 1,
      unitPrice: 59
    },
    addOns: [
      {
        id: 'lumetra-updates',
        name: 'Lifetime updates',
        plan: 'Add-on · lifetime',
        icon: 'updates',
        quantity: 1,
        unitPrice: 24,
        description: 'Every fix and improvement to this hero, forever'
      },
      {
        id: 'lumetra-support',
        name: 'Priority support',
        plan: 'Add-on · 12 months',
        icon: 'support',
        quantity: 1,
        unitPrice: 35,
        description: 'Answers within one business day'
      },
      {
        id: 'lumetra-client',
        name: 'Client-project license',
        plan: 'License upgrade · lifetime',
        icon: 'client',
        quantity: 1,
        unitPrice: 79,
        description: 'Use this hero in websites you build for clients'
      }
    ],
    defaultAddOns: ['lumetra-updates', 'lumetra-support']
  },
  {
    id: 'aura',
    sample: 'Aura',
    kind: 'Landing',
    product: {
      id: 'aura-landing',
      name: 'Aura Landing Page',
      plan: 'Landing template · Commercial license',
      quantity: 1,
      unitPrice: 129
    },
    addOns: [
      {
        id: 'aura-updates',
        name: 'Lifetime updates',
        plan: 'Add-on · lifetime',
        icon: 'updates',
        quantity: 1,
        unitPrice: 39,
        description: 'Every fix and improvement to this landing page, forever'
      },
      {
        id: 'aura-support',
        name: 'Priority support',
        plan: 'Add-on · 12 months',
        icon: 'support',
        quantity: 1,
        unitPrice: 45,
        description: 'Answers within one business day'
      },
      {
        id: 'aura-client',
        name: 'Client-project license',
        plan: 'License upgrade · lifetime',
        icon: 'client',
        quantity: 1,
        unitPrice: 99,
        description: 'Use this landing page in websites you build for clients'
      }
    ],
    defaultAddOns: ['aura-updates', 'aura-support']
  }
]

// What the builder starts on
export const DEFAULTS = {
  docType: 'invoice' as DocType,
  productId: 'aeron' as ProductId,
  hasPromo: false
}

/**
 * The receipt machine and paper, in design pixels at 1440 wide. The stage scales as one piece below that
 * (and on short screens), so these numbers keep their proportions at every size
 */
export const STAGE = {
  // Housing width on desktop, and on tablets and phones where the machine is reduced
  machineWidth: 514,
  compactMachineWidth: 490,

  // How far down the housing reaches; the paper leaves the slot just above this
  machineHeight: 112,
  paperTop: 86,

  // Paper width where it leaves the slot, and where it starts to curl toward you at the bottom
  paperWidth: 440,
  paperWidthAtCurl: 484,

  // Height of the curl at the bottom, and how wide it spreads at the screen edge
  curlHeight: 124,
  curlWidth: 900,

  // Where the printed content starts below the hero's top edge
  contentTop: 138,

  // Paper length on tablets and phones, where the stage isn't tied to the screen height
  compactHeight: 860,

  // Desktop: the stage never shrinks below this fraction (1280-wide or short screens)
  minScale: 0.8,

  // Machine and paper size at 1440 × 900, as a multiple of the design px above; raise it for a bigger receipt
  displayScale: 1.08,

  // Design px of paper the screen must hold (receipt plus curl); shorter screens scale the stage down to fit
  designHeight: 850
}

// Seconds; raise a value to slow that beat down
export const TIMING = {
  // Delay before the first paper starts to feed out on load
  introDelay: 0.35,
  introFeed: 1.4,

  // A Generate: how long the fresh paper takes to feed out of the slot
  printFeed: 2.1,

  // Download: the sheet advances a little out of the slot before the blade cuts it
  nudge: 0.42,

  // How long the auto-cutter blade takes to cross the slot before the sheet drops
  cut: 0.34,

  // How long the hanging paper takes to settle once the motor stops
  sway: 1.3
}

// The 3D (WebGL) paper, in design px
export const PAPER_3D = {
  // Camera distance: lower it for stronger perspective (a wider spread at the bottom)
  cameraDistance: 1000,

  // The camera's eye height, up from the bottom of the stage: paper sweeping toward you just below it spreads wide
  horizonFromBottom: 120,

  // Where the paper starts to bend toward you (up from the bottom of the stage), and how much paper the bend takes
  bendFromBottom: 290,
  bendLength: 520,

  // The hanging paper's lean toward you, and its final angle from straight down (90 runs level toward you), in degrees
  leanDeg: 4,
  endDeg: 96,

  // Pointer: how far the paper lifts toward the cursor, how bright the sheen under it, how hard a flick swings it
  lift: 12,
  sheen: 0.07,
  flick: 1,

  // How far the paper leans and turns toward the cursor, and how tall the rings a moving cursor sends through it
  lean: 1,
  wake: 3.4,

  // Seconds the cut sheet takes to curl up and fall out of the bottom of the frame
  rollAway: 1.5,

  // Download: how far the sheet advances out of the slot before the blade cuts it, in design px
  nudge: 34,

  // A change to the order: the ink fades, then the new document prints down the paper from the slot (seconds)
  reprintOut: 0.14,
  reprintSweep: 0.6
}

// Paper between two printed documents (it holds the perforation and terms), in design px
export const PRINT_GAP = 124

export type SelectionType = {
  docType: DocType
  productId: ProductId
  addOnIds: string[]
  hasPromo: boolean
}

export type LineItemType = {
  id: string
  name: string
  plan: string

  // The product's logo mark, or the add-on's line icon
  mark: BrandId
  quantity: number
  unitPrice: number
  amount: number
}

export type ReceiptType = {
  docType: DocType
  tag: string
  number: string

  // The estimate an invoice was converted from
  reference: string | null

  // The product, shown off at the top: its tile, what kind of block it is, its name and a short note
  showcase: { mark: ProductId; kind: string; name: string; note: string }

  // The amount beside it: what it is, and the date that goes with it
  amountLabel: string
  dateLabel: string
  issuedOn: string
  dueOn: string
  client: string
  items: LineItemType[]
  subtotal: number
  discountLabel: string | null
  discount: number
  tax: number
  totalLabel: string
  total: number

  // The pay block's call and link
  payCall: string
  payUrl: string
}

// Cents only when there are any: $249 but $334.40
export const formatMoney = (value: number, decimals = Number.isInteger(roundCents(value)) ? 0 : 2) =>
  new Intl.NumberFormat(CURRENCY.locale, {
    style: 'currency',
    currency: CURRENCY.code,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value)

export const roundCents = (value: number) => Math.round(value * 100) / 100

export const decimalsFor = (value: number) => (Number.isInteger(roundCents(value)) ? 0 : 2)

export const findProduct = (id: ProductId) => PRODUCTS.find(product => product.id === id) ?? PRODUCTS[0]

export const documentNumber = (docType: DocType, sequence: number) =>
  `${docType === 'quote' ? 'EST' : 'INV'}-${DOCUMENT.year}-${String(sequence).padStart(4, '0')}`

// Fixed time zone and locale, so the server and the browser print the same date
const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC'
})

const addDays = (iso: string, days: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + days * 86_400_000)

export const formatDate = (iso: string, days = 0) => DATE_FORMAT.format(addDays(iso, days))

export const buildReceipt = (selection: SelectionType, sequence: number, reference: string | null): ReceiptType => {
  const product = findProduct(selection.productId)
  const isQuote = selection.docType === 'quote'
  const number = documentNumber(selection.docType, sequence)

  const lines = [
    { ...product.product, mark: product.id as BrandId },
    ...product.addOns
      .filter(addOn => selection.addOnIds.includes(addOn.id))
      .map(addOn => ({ ...addOn, mark: addOn.icon as BrandId }))
  ]

  const items: LineItemType[] = lines.map(line => ({
    id: line.id,
    name: line.name,
    plan: line.plan,
    mark: line.mark,
    quantity: line.quantity,
    unitPrice: line.unitPrice,
    amount: line.quantity * line.unitPrice
  }))

  const extras = items.length - 1
  const license = product.product.plan.split('·').pop()?.trim() ?? product.product.plan

  const subtotal = items.reduce((sum, item) => sum + item.amount, 0)
  const discount = selection.hasPromo ? roundCents(subtotal * PROMO.rate) : 0
  const tax = roundCents((subtotal - discount) * TAX_RATE)
  const payPath = `${DOCUMENT.payHost}/${isQuote ? 'e' : 'i'}/${String(sequence).padStart(4, '0')}`

  return {
    docType: selection.docType,
    tag: isQuote ? 'Estimate' : 'Invoice',
    number,
    reference,
    showcase: {
      mark: product.id,
      kind: product.kind === 'Hero' ? 'Hero section' : 'Landing page',
      name: product.sample,
      note: extras ? `${license} · ${extras} add-on${extras > 1 ? 's' : ''}` : license
    },
    amountLabel: isQuote ? 'Estimated total' : 'Amount due',
    dateLabel: isQuote ? 'Valid until' : 'Due',
    issuedOn: formatDate(DOCUMENT.issuedOn),
    dueOn: formatDate(DOCUMENT.issuedOn, DOCUMENT.validDays),
    client: DOCUMENT.client,
    items,
    subtotal,
    discountLabel: selection.hasPromo ? `Promo ${PROMO.code} · −${Math.round(PROMO.rate * 100)}%` : null,
    discount,
    tax,
    totalLabel: isQuote ? 'Total' : 'Total due',
    total: roundCents(subtotal - discount + tax),
    payCall: isQuote ? 'Scan to accept' : 'Scan to pay',
    payUrl: payPath
  }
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

// A callback with a stable identity that always runs the latest closure. Stands in for useEffectEvent, which the
// React bundled with Next 15 doesn't have
export const useLatestCallback = <Args extends unknown[], Result>(callback: (...args: Args) => Result) => {
  const ref = useRef(callback)

  useLayoutEffect(() => {
    ref.current = callback
  })

  return useCallback((...args: Args) => ref.current(...args), [])
}
