import type { CSSProperties } from 'react'

export type CssVarsType = CSSProperties & Record<`--${string}`, string | number>

export type VoicePhase = 'idle' | 'connecting' | 'listening' | 'thinking' | 'speaking'

export type NavIconId =
  | 'phone-incoming'
  | 'phone-outgoing'
  | 'headset'
  | 'workflow'
  | 'life-buoy'
  | 'calendar-check'
  | 'trending-up'
  | 'utensils-crossed'

// Loaded with a <link> React hoists into <head>: a CSS @import in globals.css would land after Tailwind's expanded
// rules, where @import is invalid
export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..600&family=Geist+Mono:wght@400;500&family=Inter:wght@400;500&display=swap'

// Arial and Courier New resized to the web fonts' metrics, so text keeps its size and wrapping when the real fonts swap
// in (the display face has one per headline size range, switched by --sn-display). The weight ranges stop the browser
// from synthesising bold on top of the Bold face. A <style> rather than registry CSS, which can't hold several
// @font-face rules
export const FALLBACK_FACES = `
@font-face { font-family: 'Sona Display Fallback'; src: local('Arial Bold'), local('Arial-BoldMT'); font-weight: 500 600; size-adjust: 97%; ascent-override: 95.88%; descent-override: 27.84%; line-gap-override: 0%; }
@font-face { font-family: 'Sona Display Fallback L'; src: local('Arial Bold'), local('Arial-BoldMT'); font-weight: 500 600; size-adjust: 95%; ascent-override: 97.89%; descent-override: 28.42%; line-gap-override: 0%; }
@font-face { font-family: 'Sona Display Fallback XL'; src: local('Arial Bold'), local('Arial-BoldMT'); font-weight: 500 600; size-adjust: 92%; ascent-override: 101.09%; descent-override: 29.35%; line-gap-override: 0%; }
@font-face { font-family: 'Sona Inter Fallback'; src: local('Arial'), local('ArialMT'); font-weight: 400 500; size-adjust: 106.5%; ascent-override: 90.96%; descent-override: 22.65%; line-gap-override: 0%; }
@font-face { font-family: 'Sona Mono Fallback'; src: local('Courier New'), local('CourierNewPSMT'); font-weight: 400 500; size-adjust: 100%; ascent-override: 101%; descent-override: 29%; line-gap-override: 0%; }
`

export const KEYFRAMES = `
@keyframes sn-spin{to{transform:rotate(360deg)}}
@keyframes sn-ripple{from{transform:scale(1);opacity:.7}to{transform:scale(1.75);opacity:0}}
@keyframes sn-pulse{to{box-shadow:0 0 0 7px rgb(43 92 242/0)}}
@keyframes sn-caret{50%{opacity:0}}
@keyframes sn-rise{from{opacity:0;transform:translateY(18px)}}
@keyframes sn-shift{from{transform:translateY(18px)}}
@keyframes sn-fade{from{opacity:0}}
`

export const SANS = 'font-[family-name:"Inter","Sona_Inter_Fallback",ui-sans-serif,system-ui,sans-serif]'
export const DISPLAY = 'font-[family-name:var(--sn-display)]'
export const MONO = 'font-[family-name:"Geist_Mono","Sona_Mono_Fallback",ui-monospace,SFMono-Regular,monospace]'

export const FRAME = 'px-3 sm:px-4 lg:px-5'
export const INSET = 'px-5 sm:px-8 lg:px-14'

export const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-solid focus-visible:outline-primary'

export const RISE =
  'animate-[sn-rise_500ms_cubic-bezier(0.22,1,0.36,1)_var(--sn-rise-delay,0ms)_backwards] motion-reduce:animate-[sn-fade_500ms_cubic-bezier(0.22,1,0.36,1)_var(--sn-rise-delay,0ms)_backwards]'

export const RISE_SOLID =
  'animate-[sn-shift_500ms_cubic-bezier(0.22,1,0.36,1)_var(--sn-rise-delay,0ms)_backwards] motion-reduce:animate-none'

export const BRAND_BUTTON =
  'bg-[linear-gradient(120deg,var(--sn-start),var(--primary)_50%,#3b78f2)] bg-size-[160%_100%] bg-position-[0%_50%] text-primary-foreground shadow-[0_12px_32px_-12px_rgb(43_92_242/0.65),inset_0_1px_0_rgb(255_255_255/0.3)] transition-[transform,box-shadow,background-position] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px hover:bg-position-[100%_50%] hover:text-primary-foreground hover:shadow-[0_16px_40px_-12px_rgb(92_155_247/0.6),inset_0_1px_0_rgb(255_255_255/0.35)] active:not-aria-[haspopup]:-translate-y-px motion-reduce:hover:translate-y-0'

export const BRAND = {
  name: 'Sona',
  tagline: 'Voice AI'
}

export type NavItemType = {
  icon: NavIconId
  title: string
  text: string
  scenario?: string
}

export type NavMenuType = {
  intro: string
  items: NavItemType[]
  footer: { text: string; link: string }
}

export type NavLinkType = { label: string; menu?: NavMenuType }

export const NAV: {
  links: NavLinkType[]
  login: string
  action: string
  solidAfter: number
  closeDelay: number
} = {
  links: [
    {
      label: 'Agents',
      menu: {
        intro: 'Agents for every call',
        items: [
          { icon: 'phone-incoming', title: 'Inbound agent', text: 'Answers every call in under a second' },
          { icon: 'phone-outgoing', title: 'Outbound agent', text: 'Reminders, follow-ups and surveys' },
          { icon: 'headset', title: 'Front desk', text: 'Books, reschedules and confirms' },
          { icon: 'workflow', title: 'Custom workflow', text: 'Your tools, your logic, any flow' }
        ],
        footer: { text: 'Build your first agent in minutes', link: 'Browse all agents' }
      }
    },
    {
      label: 'Use cases',
      menu: {
        intro: 'Try one live in the demo',
        items: [
          { icon: 'life-buoy', title: 'Support desk', text: 'Resolve orders and tickets', scenario: 'support' },
          { icon: 'calendar-check', title: 'Appointments', text: 'Book and move visits', scenario: 'booking' },
          { icon: 'trending-up', title: 'Sales follow-up', text: 'Qualify and book demos', scenario: 'sales' },
          {
            icon: 'utensils-crossed',
            title: 'Restaurant orders',
            text: 'Take orders by phone',
            scenario: 'orders'
          }
        ],
        footer: { text: 'Healthcare, retail, travel and more', link: 'See all use cases' }
      }
    },
    { label: 'Developers' },
    { label: 'Pricing' }
  ],
  login: 'Log in',
  action: 'Get started',
  solidAfter: 12,
  closeDelay: 140
}

export const SCENARIO_EVENT = 'sona:scenario'

export const COPY = {
  eyebrow: 'Realtime voice agents',
  headline: ['Voice agents that', 'answer like people.'],
  accent: 'like people.',
  body: 'Build, test and ship AI agents that pick up calls, book meetings and resolve tickets in natural conversation, around the clock and in dozens of languages.',
  primary: 'Start building free',
  secondary: 'Read the docs',
  features: ['Interrupt-aware turn-taking', 'Natural voices in 30+ languages', 'Plugs into your phone stack']
}

export type UseCaseType = {
  id: string
  label: string
  agent: string
  user: string
  reply: string
}

export const USE_CASES: UseCaseType[] = [
  {
    id: 'support',
    label: 'Support desk',
    agent: 'Nova',
    user: 'Hi, my order arrived damaged. Can you help?',
    reply: "I'm sorry about that. I've started a free replacement, and it ships today. You'll get tracking by text."
  },
  {
    id: 'booking',
    label: 'Appointments',
    agent: 'Nova',
    user: 'Can I move my appointment to Friday?',
    reply: 'Of course. Friday has 10:30 or 2:15 open. Which one works better for you?'
  },
  {
    id: 'sales',
    label: 'Sales follow-up',
    agent: 'Nova',
    user: 'What does the team plan include?',
    reply: 'It includes ten seats, shared call analytics and priority support. Want me to book a quick demo?'
  },
  {
    id: 'orders',
    label: 'Restaurant orders',
    agent: 'Nova',
    user: "I'd like two margheritas for pickup.",
    reply: 'Two margheritas, got it. They will be ready in twenty minutes. Anything to drink with that?'
  }
]

export const STATUS: Record<VoicePhase, string> = {
  idle: 'Tap to talk to Nova',
  connecting: 'Connecting…',
  listening: 'Listening…',
  thinking: 'Thinking…',
  speaking: 'Nova is speaking'
}

export const SESSION = {
  useMicrophone: true,
  listenMax: 5200,
  silenceEnd: 900,
  thinkTime: 900,
  typeSpeed: 38
}

export const WAVE = {
  bar: 3,
  gap: 5,
  height: 0.84,
  idle: 0.22,
  pointerReach: 160,
  pointerLift: 0.42,
  smoothing: 0.18,
  edgeFade: 0.16
}

export const ORB = {
  glow: 0.85
}

export const ROBOT = {
  size: 0.74,
  turn: 1,
  turnSpeed: 4,
  nod: 0.22,
  float: 0.06,
  blinkEvery: 4.2
}

export const EASE = [0.22, 1, 0.36, 1] as const
