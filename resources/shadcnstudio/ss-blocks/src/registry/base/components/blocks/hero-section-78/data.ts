import { useEffect, useState, useSyncExternalStore } from 'react'
import type { RefObject } from 'react'

import { clsx } from 'clsx'
import type { ClassValue } from 'clsx'

import { cn } from '@/lib/utils'

export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap'

export const DISPLAY =
  'font-[family-name:"Inter_Tight","Cloudrail_Display_Fallback",ui-sans-serif,system-ui,sans-serif]'

export const SANS = 'font-[family-name:"Inter","Cloudrail_Sans_Fallback",ui-sans-serif,system-ui,sans-serif]'

export const MONO =
  'font-[family-name:"JetBrains_Mono","Cloudrail_Mono_Fallback",ui-monospace,SFMono-Regular,monospace]'

export const EASE_OUT = 'ease-[cubic-bezier(0.23,1,0.32,1)]'

// Measured against Arial and Courier New, so the web fonts swap in without moving anything
export const FALLBACK_FACES = `
@font-face {
  font-family: 'Cloudrail Display Fallback';
  src: local('Arial Bold'), local('Arial-BoldMT');
  size-adjust: 93.05%;
  ascent-override: 104.24%;
  descent-override: 25.79%;
  line-gap-override: 0%;
}
@font-face {
  font-family: 'Cloudrail Sans Fallback';
  src: local('Arial');
  font-weight: 400 500;
  size-adjust: 107.11%;
  ascent-override: 90.56%;
  descent-override: 22.41%;
  line-gap-override: 0%;
}
@font-face {
  font-family: 'Cloudrail Sans Fallback';
  src: local('Arial Bold'), local('Arial-BoldMT');
  font-weight: 600 700;
  size-adjust: 100.84%;
  ascent-override: 96.2%;
  descent-override: 23.8%;
  line-gap-override: 0%;
}
@font-face {
  font-family: 'Cloudrail Mono Fallback';
  src: local('Courier New');
  size-adjust: 99.98%;
  ascent-override: 102.02%;
  descent-override: 30.01%;
  line-gap-override: 0%;
}
`

// The wordmark's "Rail", from deep electric blue to light sky blue
export const ACCENT_TEXT =
  'text-primary bg-[linear-gradient(100deg,#1f45e6_0%,#3f63f0_40%,#6f9bff_100%)] bg-clip-text [-webkit-text-fill-color:transparent]'

export const STAGE_CARD =
  'rounded-[12px] border border-border bg-[color-mix(in_srgb,var(--card)_96%,transparent)] shadow-[0_1px_2px_rgb(13_18_32/0.04),0_16px_36px_-18px_rgb(13_18_32/0.3)]'

// Calms the floor under the copy: from the top when stacked, from the left once the copy has its own column
export const SCRIM =
  'bg-[linear-gradient(180deg,var(--cr-panel)_0%,color-mix(in_srgb,var(--cr-panel)_90%,transparent)_38%,transparent_62%)] xl:bg-[linear-gradient(90deg,color-mix(in_srgb,var(--cr-panel)_90%,transparent)_0%,color-mix(in_srgb,var(--cr-panel)_86%,transparent)_18%,color-mix(in_srgb,var(--cr-panel)_74%,transparent)_28%,color-mix(in_srgb,var(--cr-panel)_56%,transparent)_36%,color-mix(in_srgb,var(--cr-panel)_36%,transparent)_43%,color-mix(in_srgb,var(--cr-panel)_18%,transparent)_50%,color-mix(in_srgb,var(--cr-panel)_6%,transparent)_56%,color-mix(in_srgb,var(--cr-panel)_0%,transparent)_62%)]'

export type ThemeType = 'light' | 'dark'

export const SCENE = {
  // The slanted top view holds this long, then the camera swings to the angled view over introMove, in seconds
  introHold: 0.3,
  introMove: 3.2,

  // Degrees the set is turned
  turn: 0,

  // Odd, so one tile sits in the middle; enough to run past every edge of the hero
  tiles: 41,

  // The gap between tiles as a share of a tile: it draws the check lines
  gap: 0.06,

  // Between one service rising and the next, and how long a cable takes to draw, in seconds
  serviceStep: 0.25,
  cableDraw: 0.8,
  floor: '#f1f2f6'
}

export type ServiceKind = 'cluster' | 'training' | 'storage' | 'api'

// In the order they rise round the hub
export const SERVICES: { kind: ServiceKind; title: string; detail: string; specs: [string, string][] }[] = [
  {
    kind: 'cluster',
    title: 'GPU Cluster',
    detail: 'Scale on demand',
    specs: [
      ['GPUs', 'H100 · A100 · L40S'],
      ['Scale', '1 to 512 GPUs'],
      ['From', '$1.89 / GPU-hr']
    ]
  },
  {
    kind: 'training',
    title: 'Model Training',
    detail: 'Fine-tune faster',
    specs: [
      ['Frameworks', 'PyTorch · JAX'],
      ['Checkpoints', 'Every 10 min'],
      ['Speed-up', 'Up to 3.2×']
    ]
  },
  {
    kind: 'storage',
    title: 'Secure Storage',
    detail: 'Your data, protected',
    specs: [
      ['Encryption', 'AES-256 at rest'],
      ['Volumes', 'Up to 100 TB'],
      ['Throughput', '40 GB/s']
    ]
  },
  {
    kind: 'api',
    title: 'API Access',
    detail: 'Integrate easily',
    specs: [
      ['Latency', '38 ms p50'],
      ['SDKs', 'Python · TS · Go'],
      ['Uptime', '99.99% SLA']
    ]
  }
]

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
