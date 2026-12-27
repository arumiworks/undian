import type { CSSProperties } from 'react'

export type CssVarsType = CSSProperties & Record<`--${string}`, string | number>

export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Funnel+Display:wght@400..700&family=Funnel+Sans:wght@400..700&family=Geist+Mono:wght@400..500&display=swap'

export const KEYFRAMES = `
@keyframes bm-live{50%{opacity:.45;transform:scale(.8)}}
@keyframes bm-fade{from{opacity:0}}
@keyframes bm-rise{from{opacity:0;transform:translateY(12px)}}
@keyframes bm-line{from{transform:translateY(105%)}}
@keyframes bm-pop{from{opacity:0;transform:translateY(10px) scale(.92)}}
@keyframes bm-nav-in{from{opacity:0;transform:translateY(-18px) scale(.98)}}
@keyframes bm-spin{to{transform:rotate(360deg)}}
@keyframes bm-flash-up{from{color:var(--bm-up)}to{color:#fff}}
@keyframes bm-flash-down{from{color:var(--bm-down)}to{color:#fff}}
`

export const SANS = 'font-[family-name:"Funnel_Sans",ui-sans-serif,system-ui,sans-serif]'
export const DISPLAY = 'font-[family-name:"Funnel_Display","Funnel_Sans",ui-sans-serif,system-ui,sans-serif]'
export const MONO = 'font-[family-name:"Geist_Mono",ui-monospace,SFMono-Regular,Menlo,monospace]'

export const CONTAINER = 'mx-auto w-full max-w-[1280px] px-5 sm:px-8'

export const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-solid focus-visible:outline-(--bm-lilac)'

export const RISE = 'animate-[bm-rise_0.7s_cubic-bezier(0.22,1,0.36,1)_var(--bm-delay,0s)_both]'

export const FLASH_UP = 'animate-[bm-flash-up_1.2s_ease_both]'
export const FLASH_DOWN = 'animate-[bm-flash-down_1.2s_ease_both]'

export const CHART = {
  ramp: ['#14042c', '#4a12b8', '#9d63ff', '#f1e6ff'],
  glyphs: ' .:+=x0$#',
  cell: 14,
  lift: 0.03,
  swing: 0.042,
  drift: 1,
  density: 0.9,
  glyphOpacity: 0.9,
  glow: 0.9,
  line: true,
  candles: 0.04,
  tape: true,
  tapeSpeed: 6,
  surge: 3.2,
  intro: 1.8,
  plotDelay: 0.55,
  plot: 2.4,
  grain: 0.05
}

export const DASHBOARD = {
  width: 1216,
  tilt: 10,
  lean: 7,
  drift: 8,
  tick: 2200
}

export type MarketType = {
  symbol: string
  name: string
  network: string
  price: number
  change: number
  spark: number[]
}

export const MARKETS: MarketType[] = [
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    network: 'Store of value',
    price: 68420.15,
    change: 2.41,
    spark: [32, 30, 35, 33, 40, 38, 45, 43, 50, 48, 56, 60]
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    network: 'Smart contracts',
    price: 3512.4,
    change: 1.18,
    spark: [40, 42, 39, 44, 41, 46, 44, 48, 46, 50, 49, 52]
  },
  {
    symbol: 'SOL',
    name: 'Solana',
    network: 'Low latency',
    price: 172.86,
    change: -0.92,
    spark: [52, 54, 50, 51, 47, 49, 45, 46, 43, 45, 42, 44]
  }
]

export const COIN_GLYPHS: Record<string, string> = { BTC: '₿', ETH: 'Ξ', SOL: '◎' }

export const TAPE = [
  { symbol: 'BTC', price: 68420.15, change: 2.41 },
  { symbol: 'ETH', price: 3512.4, change: 1.18 },
  { symbol: 'SOL', price: 172.86, change: -0.92 },
  { symbol: 'BNB', price: 598.2, change: 0.84 },
  { symbol: 'XRP', price: 0.5321, change: -1.12 },
  { symbol: 'AVAX', price: 28.14, change: 3.02 },
  { symbol: 'LINK', price: 14.92, change: 1.66 },
  { symbol: 'DOGE', price: 0.1634, change: -2.08 },
  { symbol: 'SPX', price: 5842.1, change: 0.64 },
  { symbol: 'NDX', price: 20511.4, change: 0.91 },
  { symbol: 'DJI', price: 42863.86, change: 0.39 },
  { symbol: 'GOLD', price: 2684.3, change: -0.12 },
  { symbol: 'EUR/USD', price: 1.0832, change: -0.07 }
]

export type RangeType = '1D' | '1W' | '1M' | '1Y'

export const PORTFOLIO: Record<RangeType, { change: string; points: number[] }> = {
  '1D': {
    change: '+1.8% today',
    points: [42, 44, 43, 47, 45, 49, 48, 46, 51, 50, 54, 52, 55, 57, 56, 60, 58, 62, 61, 64]
  },
  '1W': {
    change: '+6.2% this week',
    points: [30, 34, 31, 38, 36, 35, 41, 44, 40, 46, 43, 48, 52, 49, 55, 53, 58, 56, 61, 64]
  },
  '1M': {
    change: '+14.9% this month',
    points: [22, 25, 23, 29, 27, 33, 31, 30, 36, 40, 37, 43, 41, 47, 45, 51, 55, 52, 59, 64]
  },
  '1Y': {
    change: '+82.4% this year',
    points: [12, 16, 14, 20, 26, 22, 30, 28, 35, 33, 41, 38, 46, 44, 50, 55, 51, 58, 61, 64]
  }
}

export const PORTFOLIO_VALUE = 28435

export const ALLOCATION = [
  { label: 'Bitcoin', share: 46, color: 'var(--primary)' },
  { label: 'Ethereum', share: 28, color: 'var(--bm-lilac)' },
  { label: 'Solana', share: 16, color: 'var(--bm-pink)' },
  { label: 'Stablecoins', share: 10, color: 'var(--bm-slate)' }
]

export const decodeGlyphs = '.:+=x0$#%/<>'
