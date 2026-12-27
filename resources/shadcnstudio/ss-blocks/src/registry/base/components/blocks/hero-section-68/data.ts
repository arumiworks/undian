export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500&family=Inter+Tight:wght@400..700&display=swap'

export const KEYFRAMES = `
@keyframes arc-sheen{from{background-position:100% 0}to{background-position:0 0}}
@keyframes arc-live{from{transform:scale(1);opacity:1}to{transform:scale(3);opacity:0}}
`

// Without JavaScript nothing would reveal the copy, so it shows at rest
export const NO_SCRIPT_STYLES = '[data-arc-reveal]{opacity:1!important;transform:none!important;filter:none!important}'

export const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-primary'

export const EASE_OUT = [0.22, 1, 0.36, 1] as const

export type PaymentType = {
  id: string
  label: string
  amount: number
  via: string

  // When it arrived; later steps stamp a second apart
  time: string
  account: string
  rule: string
}

export const LEDGER: {
  steps: string[]
  stepSeconds: number
  holdSeconds: number
  payments: PaymentType[]
} = {
  steps: ['Received', 'Verified', 'Routed'],
  stepSeconds: 1.6,

  // Pause on the finished payment before the next one starts
  holdSeconds: 2.2,
  payments: [
    {
      id: 'INV-2048',
      label: 'Client invoice',
      amount: 14280,
      via: 'Bank transfer',
      time: '09:41:02',
      account: 'Operating',
      rule: 'Invoices go to Operating'
    },
    {
      id: 'PAY-8812',
      label: 'Card sales payout',
      amount: 8940.5,
      via: 'Card network',
      time: '09:43:17',
      account: 'Payroll',
      rule: 'Payroll is topped up first'
    },
    {
      id: 'WIR-5520',
      label: 'Wire from Europe',
      amount: 22615,
      via: 'SEPA',
      time: '09:46:55',
      account: 'Savings',
      rule: 'Surplus over $50k to Savings'
    },
    {
      id: 'SUB-1094',
      label: 'Subscription revenue',
      amount: 5320.75,
      via: 'ACH',
      time: '09:52:08',
      account: 'Operating',
      rule: 'Recurring revenue to Operating'
    }
  ]
}

export const LAST_STEP = LEDGER.steps.length - 1

export const STREAM = {
  // Streams pouring in above the card
  lanesIn: 130,

  // Streams fanning out below it
  lanesOut: 96,

  // Share of incoming streams left dark, 0–0.9
  sparsity: 0.3,

  // px, half the width the streams narrow to behind the card
  waist: 150,

  // Curtain width at the top, × the hero's width
  spreadTop: 0.21,

  // Fan width at the bottom, × the hero's width
  spreadBottom: 0.78,
  speed: 1,

  // 0.5–1.5
  brightness: 1,

  // 0–1.5
  glow: 1,

  // px between dots in the dot grid
  dotSize: 3,

  // The bright band the streams pour from, 0–1.5
  sourceGlow: 1
}

// How much the streams dim behind the headline: 0 = not at all, 1 = fully dark
export const SCRIM = { strength: 0.72, reach: 1.1 }

// A click on the streams sends a surge through them: extra speed and light, then it settles
export const SURGE = { speed: 2.2, light: 0.6, seconds: 1.4 }

export const SHADER = {
  // Caps the canvas resolution
  maxPixelRatio: 1.5,

  // The moment the streams freeze at under reduced motion
  stillAt: 6
}

// All in seconds. The live streams pour in last, over the still background that stands in for them
export const TIMING = {
  copyDelay: 0.1,
  cardDelay: 0.75,
  streamDelay: 1.4,
  introSeconds: 1.8,
  loopDelay: 2.2
}

// Fixed to en-US so the server and the browser print the same string
const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})

export const formatUsd = (value: number) => usd.format(value)
