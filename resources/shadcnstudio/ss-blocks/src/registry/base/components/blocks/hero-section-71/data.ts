import { useSyncExternalStore } from 'react'
import type { ComponentType, SVGProps } from 'react'

import type { ClassValue } from 'clsx'
import { useTheme } from 'next-themes'

import { cn } from '@/lib/utils'

import RelayClaudeLogo from '@/assets/svg/relay-claude-logo'
import RelayDockerLogo from '@/assets/svg/relay-docker-logo'
import RelayGeminiLogo from '@/assets/svg/relay-gemini-logo'
import RelayGithubLogo from '@/assets/svg/relay-github-logo'
import RelayGitlabLogo from '@/assets/svg/relay-gitlab-logo'
import RelayLinearLogo from '@/assets/svg/relay-linear-logo'
import RelayOpenaiLogo from '@/assets/svg/relay-openai-logo'
import RelaySlackLogo from '@/assets/svg/relay-slack-logo'
import RelayVercelLogo from '@/assets/svg/relay-vercel-logo'
import RelayVscodeLogo from '@/assets/svg/relay-vscode-logo'

export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Funnel+Display:wght@400;500;600&family=Funnel+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap'

export const KEYFRAMES = '@keyframes relay-orbit{to{transform:rotate(1turn)}}'

export const DISPLAY_FONT = 'font-[family-name:"Funnel_Display",ui-sans-serif,system-ui,sans-serif]'

export const MONO_FONT = 'font-[family-name:"JetBrains_Mono",ui-monospace,monospace]'

const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary focus-visible:outline-solid'

// Neutralises the studio Button's own box and type, so each button is styled from nothing
const BUTTON_RESET =
  'h-auto cursor-pointer gap-0 rounded-none border-0 bg-transparent p-0! text-base font-normal tracking-normal text-inherit active:not-aria-[haspopup]:translate-y-0'

// A later text-[…] drops an earlier leading-*, so the line height goes last
export const buttonClass = (...classes: ClassValue[]) => cn(BUTTON_RESET, FOCUS, classes, 'leading-[1.5]')

export const PRESS =
  'transition-[transform,background-color,border-color,box-shadow,color] [transition-duration:220ms,200ms,200ms,200ms,200ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1),ease,ease,ease,ease] hover:transform-[scale(1.03)] active:not-aria-[haspopup]:transform-[scale(0.98)] motion-reduce:hover:transform-none motion-reduce:active:not-aria-[haspopup]:transform-none'

export const PRIMARY =
  'bg-(--relay-button) text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(var(--relay-shadow)/0.2),0_10px_22px_-10px_rgb(47_91_255/0.6)] hover:bg-(--relay-button-hover) hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(var(--relay-shadow)/0.2),0_14px_28px_-10px_rgb(47_91_255/0.7)]'

export const CHIP =
  'border-border bg-card border border-solid shadow-[0_1px_2px_rgb(var(--relay-shadow)/calc(0.05*var(--relay-shadow-strength))),0_10px_22px_-12px_rgb(var(--relay-shadow)/calc(0.28*var(--relay-shadow-strength)))]'

export const MONO_LOGO = '[filter:invert(var(--relay-logo-invert))]'

export type LogoType = ComponentType<SVGProps<SVGSVGElement>>

export const MONO_LOGOS = new Set<LogoType>([RelayGithubLogo, RelayOpenaiLogo, RelayVercelLogo, RelayLinearLogo])

const BRAND = 'Relay'

// These travel the orbit rings (ORBIT.logos); phones show the first six in a row
export const INTEGRATIONS: { name: string; logo: LogoType }[] = [
  { name: 'Claude', logo: RelayClaudeLogo },
  { name: 'OpenAI', logo: RelayOpenaiLogo },
  { name: 'Gemini', logo: RelayGeminiLogo },
  { name: 'GitHub', logo: RelayGithubLogo },
  { name: 'VS Code', logo: RelayVscodeLogo },
  { name: 'Slack', logo: RelaySlackLogo },
  { name: 'Docker', logo: RelayDockerLogo },
  { name: 'Linear', logo: RelayLinearLogo },
  { name: 'Vercel', logo: RelayVercelLogo },
  { name: 'GitLab', logo: RelayGitlabLogo }
]

export type FeedEventType = {
  source: 'agent' | 'logo' | 'person' | 'tests'
  logo?: LogoType
  initials?: string
  actor: string
  action: string
  target: string
  meta: string

  // True when the meta line is code (a path, a command, a commit), set in mono
  isCode?: boolean
}

export const EVENTS: FeedEventType[] = [
  {
    source: 'logo',
    logo: RelayGithubLogo,
    actor: BRAND,
    action: 'picked up',
    target: 'issue #2184',
    meta: 'Guest checkout fails on empty cart'
  },
  {
    source: 'agent',
    actor: BRAND,
    action: 'edited',
    target: '3 files',
    meta: 'src/cart/checkout.ts  +42 −9',
    isCode: true
  },
  {
    source: 'tests',
    actor: 'Tests',
    action: 'passed',
    target: '218 / 218',
    meta: 'pnpm test · 41s',
    isCode: true
  },
  {
    source: 'logo',
    logo: RelayGithubLogo,
    actor: BRAND,
    action: 'opened',
    target: 'PR #2191',
    meta: 'fix(cart): allow guest checkout',
    isCode: true
  },
  {
    source: 'person',
    initials: 'MC',
    actor: 'Maya Chen',
    action: 'approved and merged',
    target: '#2191',
    meta: 'Into main · 2 comments resolved'
  }
]

export const ORBIT = {
  /**
   * Ring radii, px at full desktop size. They shrink with the screen, but
   * never below `minScale`, so small screens keep the picture.
   */
  rings: [300, 440, 580, 720],
  minScale: 0.6,

  /**
   * Each listed ring carries `perRing` evenly spaced chips turning as one field, every other ring offset
   * by half a step in a masonry-like pattern. A chip fades only behind the copy or the card; `clearance`
   * is the px of breathing room kept around them.
   */
  logos: {
    // Which rings carry logos (0 = innermost, kept clear for the card)
    rings: [1, 2, 3],

    // Chips on each ring — more keeps more on screen at once
    perRing: 12,

    // One full turn of the field — higher is calmer, 0 holds it still
    lapSeconds: 150,
    clockwise: true,
    clearance: 26
  },

  /**
   * Short blue arcs travelling round the rings. `length` is in degrees,
   * `seconds` is one full lap — higher is calmer.
   */
  arcs: [
    { ring: 1, length: 34, start: 200, seconds: 38 },
    { ring: 2, length: 26, start: 20, seconds: 52 },
    { ring: 3, length: 20, start: 250, seconds: 70 },
    { ring: 0, length: 40, start: 330, seconds: 30 }
  ],

  // Size of each logo chip on desktop, in px
  chip: 48
}

export const WORD = {
  // How long each word stays before the next — higher is calmer
  everyMs: 2600,

  // Seconds between letters as a word changes
  letterStagger: 0.022
}

export const FEED = {
  // How long each step stays in front before the next drops on — higher is calmer
  everyMs: 3200,

  // Width of the front card on desktop, in px
  width: 380
}

/**
 * The WebGL glow behind the feed. Strengths are 0–1: 0 turns that layer
 * off, higher is stronger.
 */
export const SHADER = {
  // The blue → lilac bloom behind the cards
  glow: 0.85,

  // How far the bloom spreads — 1 matches the reference, 1.4 is wider
  size: 1,

  // Faint rings of light leaving the feed
  ripples: 0.5,

  // How long one ripple takes to reach the edge — higher is calmer
  pulseSeconds: 8,

  // How fast the colours swirl — 0 holds them still
  drift: 1,

  // Caps sharpness on retina screens — lower if a laptop runs warm
  maxPixelRatio: 1.5,

  // With reduced motion on, the moment (in seconds) the still frame shows
  stillAt: 4.2
}

export const DOTS = {
  // Diameter of a resting dot, in px
  size: 1.6,

  // Space between dots in px — lower is denser
  gap: 14,

  // Radius of the bulge around the cursor, in px
  lens: 240,

  // How far (px) the dots nearest the cursor are pushed out — 0 turns it off
  bulge: 46,

  // Radius where dots grow and light up, in px
  highlight: 150,

  // Radius of the soft light that follows the cursor, in px
  glowSize: 180,

  /**
   * Colours per theme: resting dots blend `from` (top-left) to `to`
   * (bottom-right); `lit` is the dots under the cursor; `glow` the light.
   */
  light: {
    from: 'rgba(47, 91, 255, 0.34)',
    to: 'rgba(140, 110, 255, 0.26)',
    lit: '#2f5bff',
    glow: 'rgba(47, 91, 255, 0.10)'
  },
  dark: {
    from: 'rgba(98, 132, 255, 0.30)',
    to: 'rgba(160, 130, 255, 0.24)',
    lit: '#7b98ff',
    glow: 'rgba(98, 132, 255, 0.16)'
  }
}

export const TIMING = {
  // Seconds. The copy lands first; the orbit and the feed wake up after.
  nav: 0.7,
  text: 0.8,
  textDelay: 0.1,

  // Gap between each line arriving
  stagger: 0.08,

  // When the rings, chips and feed arrive
  stageDelay: 0.6
}

export const EASE_OUT = [0.22, 1, 0.36, 1] as const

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

const subscribeToVisibility = (onChange: () => void) => {
  document.addEventListener('visibilitychange', onChange)

  return () => document.removeEventListener('visibilitychange', onChange)
}

export const usePageVisible = () =>
  useSyncExternalStore(
    subscribeToVisibility,
    () => !document.hidden,
    () => true
  )

// The canvases paint their own colours, so they need the theme as a value
export const useThemeName = () => (useTheme().resolvedTheme === 'dark' ? 'dark' : 'light')
