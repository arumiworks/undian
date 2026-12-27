import { useEffect, useState, useSyncExternalStore } from 'react'
import type { RefObject } from 'react'

import { clsx } from 'clsx'
import type { ClassValue } from 'clsx'

import { cn } from '@/lib/utils'

export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Inter+Tight:wght@400;500;600;800&display=swap'

export const IMAGE_PATH = 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero'

// Long polygon and keyframe effects ship as CSS. Unlayered on purpose, so they win over utilities on the same elements
export const STYLES = `
.noor-title-line {
  text-shadow: 0 1px 0 var(--background);
}
.noor-script {
  font-family: 'Caveat','Segoe Script',cursive;
  font-weight: 700;
  text-shadow: 0 2px 14px rgb(17 17 17 / 0.45);
}
.noor-hand {
  font-family: 'Caveat','Segoe Script',cursive;
  font-weight: 700;
}
.noor-fill {
  clip-path: polygon(
    0% 118%,
    10% 123.3%,
    20% 124.9%,
    30% 121.9%,
    40% 116.2%,
    50% 111.7%,
    60% 111.5%,
    70% 115.7%,
    80% 121.5%,
    90% 124.9%,
    100% 123.6%,
    100% 130%,
    0% 130%
  );
  transition: clip-path 650ms cubic-bezier(0.45, 0, 0.15, 1);
}
.noor-fill-on,
.group:focus-visible .noor-fill {
  clip-path: polygon(
    0% -26.1%,
    10% -26.6%,
    20% -22.6%,
    30% -16.8%,
    40% -13.2%,
    50% -14.2%,
    60% -19.1%,
    70% -24.6%,
    80% -27%,
    90% -24.6%,
    100% -19.1%,
    100% 130%,
    0% 130%
  );
}
@media (hover: hover) {
  .group:hover .noor-fill {
    clip-path: polygon(
      0% -26.1%,
      10% -26.6%,
      20% -22.6%,
      30% -16.8%,
      40% -13.2%,
      50% -14.2%,
      60% -19.1%,
      70% -24.6%,
      80% -27%,
      90% -24.6%,
      100% -19.1%,
      100% 130%,
      0% 130%
    );
  }
}
@media (prefers-reduced-motion: reduce) {
  .noor-fill {
    clip-path: none;
    opacity: 0;
    transition: opacity 200ms linear;
  }
  .noor-fill-on,
  .group:focus-visible .noor-fill {
    clip-path: none;
    opacity: 1;
  }
  @media (hover: hover) {
    .group:hover .noor-fill {
      clip-path: none;
      opacity: 1;
    }
  }
}
.noor-pulse::before,
.noor-pulse::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  border: 1px solid var(--noor-live);
  opacity: 0;
  animation: noor-ripple 2.4s cubic-bezier(0.2, 0.6, 0.35, 1) infinite;
}
.noor-pulse::after {
  animation-delay: 1.2s;
}
[data-active='false'] .noor-pulse::before,
[data-active='false'] .noor-pulse::after {
  animation-play-state: paused;
}
@keyframes noor-ripple {
  from {
    transform: scale(1);
    opacity: 0.7;
  }
  to {
    transform: scale(2.2);
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .noor-pulse::before,
  .noor-pulse::after {
    animation: none;
  }
}
.noor-wave-photo {
  clip-path: polygon(
    0% 0%,
    10% 0%,
    20% 0%,
    30% 0%,
    40% 0%,
    50% 0%,
    60% 0%,
    70% 0%,
    80% 0%,
    90% 0%,
    100% 0%,
    100% 100%,
    90% 100%,
    80% 100%,
    70% 100%,
    60% 100%,
    50% 100%,
    40% 100%,
    30% 100%,
    20% 100%,
    10% 100%,
    0% 100%
  );
  transition:
    clip-path 700ms cubic-bezier(0.45, 0, 0.15, 1),
    transform 500ms cubic-bezier(0.23,1,0.32,1);
}
.noor-wave-on,
.group:focus-visible .noor-wave-photo {
  clip-path: polygon(
    0% 11.1%,
    10% 13.5%,
    20% 12.1%,
    30% 8%,
    40% 3.8%,
    50% 2.6%,
    60% 5%,
    70% 9.5%,
    80% 12.9%,
    90% 13.1%,
    100% 9.8%,
    100% 88.6%,
    90% 86.5%,
    80% 88.2%,
    70% 92.4%,
    60% 96.4%,
    50% 97.4%,
    40% 94.7%,
    30% 90.2%,
    20% 86.9%,
    10% 87.1%,
    0% 90.6%
  );
}
@media (hover: hover) {
  .group:hover .noor-wave-photo {
    clip-path: polygon(
      0% 11.1%,
      10% 13.5%,
      20% 12.1%,
      30% 8%,
      40% 3.8%,
      50% 2.6%,
      60% 5%,
      70% 9.5%,
      80% 12.9%,
      90% 13.1%,
      100% 9.8%,
      100% 88.6%,
      90% 86.5%,
      80% 88.2%,
      70% 92.4%,
      60% 96.4%,
      50% 97.4%,
      40% 94.7%,
      30% 90.2%,
      20% 86.9%,
      10% 87.1%,
      0% 90.6%
    );
  }
}
@media (prefers-reduced-motion: reduce) {
  .noor-wave-photo {
    transition: none;
  }
}
.noor-coin-stage {
  perspective: 6em;
}
.noor-coin {
  transform-style: preserve-3d;
  animation: noor-coin-flip 5s cubic-bezier(0.65, 0, 0.25, 1) -1s infinite;
}
.noor-coin-face {
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
.noor-spark {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 0.58em;
  height: 0.58em;
  pointer-events: none;
  transform: translate(-50%, -50%) rotateY(180deg);
}
.noor-spark-mini {
  position: absolute;
  top: 0.14em;
  right: 0.04em;
  width: 0.15em;
  height: 0.15em;
  pointer-events: none;
  opacity: 0;
  transform: scale(0);
  animation: noor-spark-mini-cycle 5s cubic-bezier(0.45, 0, 0.15, 1) -1s infinite;
}
[data-active='false'] .noor-coin,
[data-active='false'] .noor-spark-mini {
  animation-play-state: paused;
}
@keyframes noor-coin-flip {
  0%,
  30% {
    transform: rotateY(0deg);
  }
  44%,
  80% {
    transform: rotateY(180deg);
  }
  94%,
  100% {
    transform: rotateY(360deg);
  }
}
@keyframes noor-spark-mini-cycle {
  0%,
  46% {
    opacity: 0;
    transform: scale(0) rotate(-90deg);
  }
  54%,
  66% {
    opacity: 1;
    transform: scale(1) rotate(0deg);
  }
  74%,
  100% {
    opacity: 0;
    transform: scale(0) rotate(90deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .noor-coin,
  .noor-spark-mini {
    animation: none;
  }
}
.noor-write {
  animation: noor-write 1.3s cubic-bezier(0.55, 0, 0.35, 1) backwards;
}
@keyframes noor-write {
  from {
    clip-path: inset(-20% 100% -20% 0);
  }
  to {
    clip-path: inset(-20% 0 -20% 0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .noor-write {
    animation: none;
  }
}
.noor-type-char {
  animation: noor-type-in 0.01s steps(1) backwards;
}
@keyframes noor-type-in {
  from {
    opacity: 0;
  }
}
.noor-type-caret {
  display: inline-block;
  width: 2px;
  height: 0.8em;
  margin-left: 2px;
  vertical-align: -0.05em;
  background: currentColor;
  opacity: 0;
  animation: noor-caret var(--noor-type-time) steps(1) forwards;
}
@keyframes noor-caret {
  0%,
  15%,
  35%,
  55%,
  75% {
    opacity: 1;
  }
  25%,
  45%,
  65%,
  85%,
  100% {
    opacity: 0;
  }
}
.noor-quote-in {
  animation: noor-quote-in 0.5s cubic-bezier(0.23, 1, 0.32, 1);
}
@keyframes noor-quote-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
}
.noor-text-swap {
  animation: noor-text-swap 0.35s ease-out;
}
@keyframes noor-text-swap {
  from {
    opacity: 0;
  }
}
.noor-spin {
  animation: noor-spin 6s linear infinite;
}
@keyframes noor-spin {
  to {
    transform: rotate(360deg);
  }
}
.noor-progress {
  animation: noor-progress 9s linear infinite;
}
@keyframes noor-progress {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}
[data-active='false'] .noor-spin,
[data-active='false'] .noor-progress {
  animation-play-state: paused;
}
@media (prefers-reduced-motion: reduce) {
  .noor-type-char,
  .noor-type-caret,
  .noor-quote-in,
  .noor-text-swap,
  .noor-spin,
  .noor-progress {
    animation: none;
  }
  .noor-progress {
    transform: scaleX(0.4);
  }
}
.noor-walker {
  background: linear-gradient(90deg, transparent, var(--primary) 30%, var(--primary) 70%, transparent);
  transform-origin: center;
  transition: opacity 0.4s ease;
}
@media (prefers-reduced-motion: reduce) {
  .noor-walker {
    display: none;
  }
}
.dark .noor-wave-photo {
  filter: brightness(0.86);
}
`

// Neutralises the studio Button's own box and type, so each button is styled from nothing
const BUTTON_RESET =
  'h-auto shrink items-stretch justify-start gap-0 rounded-none border-0 bg-transparent p-0 text-base font-normal tracking-normal whitespace-normal text-inherit transition-none focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-solid active:not-aria-[haspopup]:translate-y-0 disabled:opacity-100'

// A later text-[…] drops an earlier leading-*, so whichever line height applies goes last
export const buttonClass = (...classes: ClassValue[]) => {
  const raw = clsx(classes)
  const leading = raw.match(/(?:^|\s)(leading-[^\s]+)/)?.[1] ?? 'leading-[1.5]'

  return cn(BUTTON_RESET, raw, leading)
}

export const SCRIM = 'bg-[rgb(12_12_10/0.6)] dark:bg-[rgb(0_0_0/0.68)]'

export const EMAIL = 'hello@noor.studio'

// Every link to this opens the scheduler instead
export const CONTACT_HREF = '#contact'

// Answers false on the server and during hydration, so the first client render matches the markup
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

export type ViewId = 'home' | 'work' | 'about' | 'services'

export type CardTone = 'ink' | 'stone' | 'paper' | 'accent' | 'green' | 'blue'

export type DetailsType = {
  eyebrow: string
  title: string
  summary: string
  facts: { label: string; value: string }[]
  points?: string[]

  // Extra photos after the piece's own image (an event's other shots)
  gallery?: { image: string; alt: string }[]
  link?: { label: string; href: string }

  // A project's full case study page; point `href` at the real page when it exists
  caseStudy?: { label: string; href: string }

  // A photo for a card's sheet, in place of the card's own colour block
  image?: { src: string; alt: string }

  // A list of outbound links with a handle each (the social sheet)
  links?: { label: string; handle: string; href: string }[]
}

export type PieceType =
  | {
      id: string
      kind: 'image'
      image: string
      alt: string
      title: string
      meta: string

      // A handwritten line over the photo, always visible
      script?: string

      // A small pill in the top-left corner, such as "Latest work"
      badge?: string
      details?: DetailsType
    }
  | {
      id: string
      kind: 'card'
      tone: CardTone
      kicker?: string
      big?: string
      title?: string
      lines?: string[]
      details?: DetailsType

      // The title in her handwriting, for the story cards
      isScript?: boolean

      // The handwriting types itself out letter by letter
      isTyped?: boolean

      // Testimonials that take turns in the card, in place of a title
      quotes?: { text: string; by: string }[]

      // Opens the full project list, or writes an email, instead of a details sheet
      action?: 'all-work' | 'email'
    }
  | {
      id: string

      // "On repeat": a spinning record and a playlist that moves on each time the progress bar fills
      kind: 'player'
      label: string
      cover: string
      tracks: { title: string; artist: string }[]
    }
  | {
      id: string

      // Photos that take turns, each with its place in a chip
      kind: 'gallery'
      title: string
      slides: { image: string; alt: string; caption: string }[]
    }
  | { id: string; kind: 'words'; words: string[] }
  | { id: string; kind: 'mark' }

export const BOARD_HINTS = {
  drag: 'Drag any tile to rearrange. Click one with ↗ for the full story',
  tap: 'Tap a tile with ↗ for the full story, or drag one sideways to move it'
}

// The "Let's talk" scheduler: every link to #contact opens it
export const BOOKING = {
  // A non-breaking hyphen keeps "30‑min" on one line
  title: 'Book a 30\u2011min intro call',
  intro:
    'Tell me what you’re planning. We’ll talk scope, timeline and whether I’m the right fit, no slides, no pressure. I work with clients worldwide: morning slots suit Europe and India, afternoons suit the West Coast and Asia-Pacific.',
  duration: '30 min',
  place: 'Google Meet',

  // Calls run on Noor's clock in New York; every time shows in US Eastern Time, with the visitor's own time beneath it
  timeZone: 'America/New_York',
  timeZoneLabel: 'US Eastern Time (New York)',

  // How far ahead the calendar opens, in days; weekends stay closed
  daysAhead: 42,

  // Start times offered in US Eastern Time (24 h); each date offers a few of them so the calendar feels lived in
  slots: ['09:30', '10:30', '11:30', '13:00', '14:30', '15:30', '16:30'],
  topics: ['Website', 'Landing page', 'Scroll video', 'Branding', 'Not sure yet'],
  budgets: ['Under $5k', '$5k – $12k', '$12k – $25k', '$25k+'],
  success: 'A calendar invite with the Meet link is on its way. Talk soon!'
}

const PORTRAIT = `${IMAGE_PATH}/portrait-noor.webp?width=480&format=auto`

// Every piece any view can show; image paths are written in full so the platform can swap each one
export const PIECES: Record<string, PieceType> = {
  hello: {
    id: 'hello',
    kind: 'image',
    image: PORTRAIT,
    alt: 'Noor Haddad laughing in a blue cap and a light blue shirt',
    title: 'Noor Haddad',
    meta: 'Web designer & art director',
    script: "I'm Noor"
  },
  portrait: {
    id: 'portrait',
    kind: 'image',
    image: PORTRAIT,
    alt: 'Noor Haddad laughing in a blue cap and a light blue shirt',
    title: 'Noor Haddad',
    meta: 'Designer, photographer, potter',
    script: 'Off duty'
  },

  fleure: {
    id: 'fleure',
    kind: 'image',
    image: `${IMAGE_PATH}/work-fleure.webp?width=600&format=auto`,
    alt: 'The Fleure perfume store homepage, a bottle wrapped in pink blossoms on a dark plum background',
    title: 'Fleure fragrance store',
    meta: 'Website · 2026',
    badge: 'Latest work',
    details: {
      eyebrow: 'Latest work · Website · 2026',
      title: 'Fleure fragrance store',
      summary:
        'A moody online store for an independent perfume house: every scent gets its own blossom scene, and the shop reads like a gift box you unwrap as you scroll.',
      facts: [
        { label: 'Client', value: 'Fleure Paris' },
        { label: 'Role', value: 'Art direction, design, build' },
        { label: 'Timeline', value: '8 weeks' },
        { label: 'Result', value: '+38% add-to-cart' }
      ],
      points: ['Art direction', 'Shopify theme', 'Product storytelling', '3D bottle renders'],
      link: { label: 'Start a project like this', href: '#contact' },
      caseStudy: { label: 'View full case study', href: '#case-study/fleure' }
    }
  },
  skylayer: {
    id: 'skylayer',
    kind: 'image',
    image: `${IMAGE_PATH}/work-skylayer.webp?width=600&format=auto`,
    alt: 'The Skylayer homepage, a blue AI automation product site with a floating data pipeline dashboard',
    title: 'Skylayer platform site',
    meta: 'Website · 2026',
    badge: '2.1× more demos',
    details: {
      eyebrow: 'Website · 2026',
      title: 'Skylayer platform site',
      summary:
        'Marketing site for an AI automation platform: one clear promise up top and a live-looking product dashboard floating in the sky, so buyers see the product before reading about it.',
      facts: [
        { label: 'Client', value: 'Skylayer' },
        { label: 'Role', value: 'Design & Webflow build' },
        { label: 'Timeline', value: '6 weeks' },
        { label: 'Result', value: '2.1× demo requests' }
      ],
      points: ['Messaging', 'Product UI art', 'Webflow CMS', 'Pricing page'],
      link: { label: 'Start a project like this', href: '#contact' },
      caseStudy: { label: 'View full case study', href: '#case-study/skylayer' }
    }
  },
  floria: {
    id: 'floria',
    kind: 'image',
    image: `${IMAGE_PATH}/work-floria.webp?width=600&format=auto`,
    alt: 'The Floria homepage, glowing flowers in a night garden behind the headline Your Heaven for Seamless AI Solutions',
    title: 'Floria AI scroll story',
    meta: 'Scroll story · 2026',
    badge: 'Awwwards HM',
    details: {
      eyebrow: 'Scroll story · 2026',
      title: 'Floria AI scroll story',
      summary:
        'A night-garden scroll story for an AI studio: flowers bloom as you read, one feature at a time, rendered in Blender and scrubbed by scroll.',
      facts: [
        { label: 'Client', value: 'Floria Labs' },
        { label: 'Role', value: 'Art direction, 3D, build' },
        { label: 'Timeline', value: '5 weeks' },
        { label: 'Result', value: 'Awwwards Honorable Mention' }
      ],
      points: ['3D renders', 'Scroll-scrub video', 'Under 2 MB on mobile'],
      link: { label: 'Start a project like this', href: '#contact' },
      caseStudy: { label: 'View full case study', href: '#case-study/floria' }
    }
  },
  nordika: {
    id: 'nordika',
    kind: 'image',
    image: `${IMAGE_PATH}/work-nordika.webp?width=600&format=auto`,
    alt: 'The Nordika launch page, a rust lounge chair in front of the giant word FORMA',
    title: 'Nordika furniture launch',
    meta: 'Landing page · 2025',
    badge: 'Sold out launch',
    details: {
      eyebrow: 'Landing page · 2025',
      title: 'Nordika furniture launch',
      summary:
        'A one-page launch for a Scandinavian furniture collection: a giant wordmark behind each hero piece, swapped by a row of material swatches.',
      facts: [
        { label: 'Client', value: 'Nordika' },
        { label: 'Role', value: 'Design & build' },
        { label: 'Timeline', value: '2 weeks' },
        { label: 'Result', value: 'Sold out the first run' }
      ],
      points: ['Launch page', 'Material switcher', 'Waitlist'],
      link: { label: 'Start a project like this', href: '#contact' },
      caseStudy: { label: 'View full case study', href: '#case-study/nordika' }
    }
  },
  zesti: {
    id: 'zesti',
    kind: 'image',
    image: `${IMAGE_PATH}/work-zesti.webp?width=600&format=auto`,
    alt: 'The Zesti homepage, oats and berries bursting across a warm golden background',
    title: 'Zesti brand & site',
    meta: 'Branding · 2025',
    badge: 'In 400 stores',
    details: {
      eyebrow: 'Branding · 2025',
      title: 'Zesti brand & site',
      summary:
        'Identity and website for a healthy snack brand: a warm, appetising palette, a hand-cut wordmark and ingredients that burst across the page.',
      facts: [
        { label: 'Client', value: 'Zesti Foods' },
        { label: 'Role', value: 'Identity, packaging, site' },
        { label: 'Timeline', value: '9 weeks' },
        { label: 'Result', value: 'Stocked in 400 stores' }
      ],
      points: ['Wordmark', 'Packaging', 'Website', 'Photo direction'],
      link: { label: 'Start a project like this', href: '#contact' },
      caseStudy: { label: 'View full case study', href: '#case-study/zesti' }
    }
  },
  crunchery: {
    id: 'crunchery',
    kind: 'image',
    image: `${IMAGE_PATH}/work-crunchery.webp?width=600&format=auto`,
    alt: 'The Crunchery shop, snack packs lined up on wooden shelves around a mint Crave it grab it sign',
    title: 'Crunchery shop',
    meta: 'E-commerce · 2025',
    badge: '+52% repeat orders',
    details: {
      eyebrow: 'E-commerce · 2025',
      title: 'Crunchery shop',
      summary:
        'A playful shop for a cookie brand built like a corner store: products sit on shelves, and a handwritten note points to the bestsellers.',
      facts: [
        { label: 'Client', value: 'Crunchery' },
        { label: 'Role', value: 'Design, Shopify build' },
        { label: 'Timeline', value: '6 weeks' },
        { label: 'Result', value: '+52% repeat orders' }
      ],
      points: ['Shopify', 'Bundles', 'Subscriptions'],
      link: { label: 'Start a project like this', href: '#contact' },
      caseStudy: { label: 'View full case study', href: '#case-study/crunchery' }
    }
  },
  forkful: {
    id: 'forkful',
    kind: 'image',
    image: `${IMAGE_PATH}/work-forkful.webp?width=600&format=auto`,
    alt: 'The Forkful landing page, a calorie tracker app on an iPhone beside the headline Every snack counted',
    title: 'Forkful app page',
    meta: 'Landing page · 2025',
    badge: '#1 Product of the Day',
    details: {
      eyebrow: 'Landing page · 2025',
      title: 'Forkful app page',
      summary:
        'An app launch page for a food-tracking app: a single phone, one honest promise, and a demo that plays as you scroll.',
      facts: [
        { label: 'Client', value: 'Forkful' },
        { label: 'Role', value: 'Design & build' },
        { label: 'Timeline', value: '10 days' },
        { label: 'Result', value: '#1 Product of the Day' }
      ],
      points: ['Launch page', 'App demo loop', 'App Store links'],
      link: { label: 'Start a project like this', href: '#contact' },
      caseStudy: { label: 'View full case study', href: '#case-study/forkful' }
    }
  },
  keyline: {
    id: 'keyline',
    kind: 'image',
    image: `${IMAGE_PATH}/work-keyline.webp?width=600&format=auto`,
    alt: 'The Keyline homepage, Find a home in any city under $400K above a grid of house photos',
    title: 'Keyline real estate',
    meta: 'Website · 2024',
    badge: '−35% drop-off',
    details: {
      eyebrow: 'Website · 2024',
      title: 'Keyline real estate',
      summary:
        'A home-search site that leads with price, not paperwork: one search line and a grid of real homes that fills in as you type.',
      facts: [
        { label: 'Client', value: 'Keyline Homes' },
        { label: 'Role', value: 'UX, design' },
        { label: 'Timeline', value: '10 weeks' },
        { label: 'Result', value: '−35% search drop-off' }
      ],
      points: ['Search UX', 'Listings grid', 'Agent pages'],
      link: { label: 'Start a project like this', href: '#contact' },
      caseStudy: { label: 'View full case study', href: '#case-study/keyline' }
    }
  },
  healthy: {
    id: 'healthy',
    kind: 'image',
    image: `${IMAGE_PATH}/work-healthy.webp?width=600&format=auto`,
    alt: 'The Healthy app landing page, a hand holding a phone with a meditation screen under the headline Your Health, In Your Hands',
    title: 'Healthy app launch',
    meta: 'Landing page · 2024',
    badge: '18k sign-ups',
    details: {
      eyebrow: 'Landing page · 2024',
      title: 'Healthy app launch',
      summary:
        'A calm launch page for a wellness app: soft gradients, one serif headline and the app in hand, so it feels like a breath before you read a word.',
      facts: [
        { label: 'Client', value: 'Healthy' },
        { label: 'Role', value: 'Design, motion' },
        { label: 'Timeline', value: '2 weeks' },
        { label: 'Result', value: '18k waitlist sign-ups' }
      ],
      points: ['Launch page', 'Waitlist', 'Motion'],
      link: { label: 'Start a project like this', href: '#contact' },
      caseStudy: { label: 'View full case study', href: '#case-study/healthy' }
    }
  },
  brusha: {
    id: 'brusha',
    kind: 'image',
    image: `${IMAGE_PATH}/work-brusha.webp?width=600&format=auto`,
    alt: 'The Brusha studio homepage, We make visual stories beside an illustrated girl and a blue bird in a meadow',
    title: 'Brusha studio site',
    meta: 'Website · 2024',
    badge: '3× inbound briefs',
    details: {
      eyebrow: 'Website · 2024',
      title: 'Brusha studio site',
      summary:
        'Portfolio site for an illustration studio: the hero is a living illustration, and every case study opens like a picture book.',
      facts: [
        { label: 'Client', value: 'Brusha Studio' },
        { label: 'Role', value: 'Design & build' },
        { label: 'Timeline', value: '5 weeks' },
        { label: 'Result', value: '3× inbound briefs' }
      ],
      points: ['Illustrated hero', 'Case studies', 'CMS'],
      link: { label: 'Start a project like this', href: '#contact' },
      caseStudy: { label: 'View full case study', href: '#case-study/brusha' }
    }
  },
  lintel: {
    id: 'lintel',
    kind: 'image',
    image: `${IMAGE_PATH}/work-lintel.webp?width=600&format=auto`,
    alt: 'The Lintel product site, an interactive floor plan next to See the life inside every floor plan',
    title: 'Lintel floor plans',
    meta: 'Product site · 2023',
    badge: '+44% trials',
    details: {
      eyebrow: 'Product site · 2023',
      title: 'Lintel floor plans',
      summary:
        'A product site for a floor-plan tool: the hero is a working plan you can explore, so the product explains itself.',
      facts: [
        { label: 'Client', value: 'Lintel' },
        { label: 'Role', value: 'Product design, site' },
        { label: 'Timeline', value: '7 weeks' },
        { label: 'Result', value: '+44% trial starts' }
      ],
      points: ['Interactive demo', 'Product UI', 'Pricing'],
      link: { label: 'Start a project like this', href: '#contact' },
      caseStudy: { label: 'View full case study', href: '#case-study/lintel' }
    }
  },
  sprout: {
    id: 'sprout',
    kind: 'image',
    image: `${IMAGE_PATH}/work-sprout.webp?width=600&format=auto`,
    alt: 'The Sprout preschool homepage, smiling illustrated children under Where little minds grow with confidence',
    title: 'Sprout preschool',
    meta: 'Website · 2023',
    badge: 'Waitlist full',
    details: {
      eyebrow: 'Website · 2023',
      title: 'Sprout preschool',
      summary:
        'A warm, illustrated site for a preschool: big type for busy parents, friendly characters for the kids, and booking a visit in two taps.',
      facts: [
        { label: 'Client', value: 'Sprout Early Learning' },
        { label: 'Role', value: 'Design, illustration direction' },
        { label: 'Timeline', value: '6 weeks' },
        { label: 'Result', value: 'Waitlist full in a month' }
      ],
      points: ['Illustration direction', 'Visit booking', 'Accessible forms'],
      link: { label: 'Start a project like this', href: '#contact' },
      caseStudy: { label: 'View full case study', href: '#case-study/sprout' }
    }
  },
  'all-work': {
    id: 'all-work',
    kind: 'card',
    tone: 'paper',
    kicker: 'These are',
    title: 'my works',
    isScript: true,
    lines: ['12 projects, 2023 – 2026', 'Open the archive'],
    action: 'all-work'
  },

  love: {
    id: 'love',
    kind: 'card',
    tone: 'blue',
    kicker: 'Hi again',
    title: 'I love design',
    isScript: true,
    lines: ['the kind that makes', 'people stop scrolling']
  },

  'work-intro': {
    id: 'work-intro',
    kind: 'card',
    tone: 'blue',
    kicker: "Here's",
    title: "work I'm proud of",
    isScript: true,
    isTyped: true,
    lines: ['from the first sketch', 'to launch day']
  },
  'work-count': {
    id: 'work-count',
    kind: 'card',
    tone: 'accent',
    kicker: 'So far',
    big: '12',
    title: 'projects shipped',
    lines: ['Websites · Launches', 'Scroll films · Brands']
  },
  'work-quote': {
    id: 'work-quote',
    kind: 'card',
    tone: 'green',
    kicker: 'Kind words',
    quotes: [
      { text: 'She made our perfume feel like a gift.', by: 'Maya Chen, Fleure Paris' },
      { text: 'Three weeks, zero handoff pain.', by: 'Leo Brandt, Skylayer' },
      { text: 'Our launch sold out before lunch.', by: 'Ines Marr, Nordika' }
    ]
  },
  'about-intro': {
    id: 'about-intro',
    kind: 'card',
    tone: 'blue',
    kicker: "When I'm not designing",
    title: 'life beyond pixels',
    isScript: true,
    isTyped: true,
    lines: ['film, music, clay', 'and long walks']
  },
  'svc-intro': {
    id: 'svc-intro',
    kind: 'card',
    tone: 'blue',
    kicker: "Here's",
    title: 'how I can help',
    isScript: true,
    isTyped: true,
    lines: ['four ways to', 'work together']
  },
  role: {
    id: 'role',
    kind: 'card',
    tone: 'accent',
    kicker: "I'm a",
    title: 'Web designer & art director',
    lines: ['Websites · Brands', 'Scroll films']
  },
  experience: {
    id: 'experience',
    kind: 'card',
    tone: 'green',
    kicker: 'I have',
    big: '12',
    title: 'years of experience',
    lines: ['Lead at Fieldwork Studio', 'Independent since 2019'],
    details: {
      eyebrow: 'Experience',
      title: 'Twelve years, two chapters',
      summary:
        'I started in print, moved to the web in 2014 and led the web team at a product studio before going independent. Today I work directly with founders and in-house teams.',
      facts: [
        { label: '2019 – now', value: 'Independent designer' },
        { label: '2016 – 19', value: 'Lead web designer, Fieldwork Studio' },
        { label: '2014 – 16', value: 'Web designer, Northlight Agency' },
        { label: '2012 – 14', value: 'Print designer, Arden Press' }
      ]
    }
  },

  awards: {
    id: 'awards',
    kind: 'card',
    tone: 'accent',
    kicker: 'Awards',
    big: '7',
    title: 'honours since 2021',
    lines: ['3× Awwwards SOTD', 'Webby honoree 2025'],
    details: {
      eyebrow: 'Awards & achievements',
      title: 'Seven honours, one shelf',
      summary: 'Recognition I’m proud of, mostly for projects where the client let me take a risk.',
      facts: [
        { label: '2026', value: 'Awwwards Site of the Day, Coil' },
        { label: '2025', value: 'Webby honoree, Undergrowth' },
        { label: '2024', value: 'CSS Design Awards, Inkfall' },
        { label: '2023', value: 'TDC merit, Arden type' }
      ],
      points: ['2 Product Hunt #1 launches', '60+ sites launched', 'Speaker at Friends of Figma']
    }
  },
  goals: {
    id: 'goals',
    kind: 'card',
    tone: 'green',
    kicker: '2027 goals',
    title: 'Ship my first typeface',
    lines: ['Teach a scroll-video class', 'Run a half marathon']
  },
  offscreen: {
    id: 'offscreen',
    kind: 'card',
    tone: 'ink',
    kicker: 'Off screen',
    lines: ['Mentor on ADPList', 'Pottery on Thursdays', 'Bouldering', 'Community garden']
  },
  'event-config': {
    id: 'event-config',
    kind: 'image',
    image: `${IMAGE_PATH}/event-config.webp?width=480&format=auto`,
    alt: 'A full room of designers watching a talk at Config',
    title: 'Config 2026',
    meta: 'Figma’s conference · San Francisco',
    badge: 'Latest event',
    details: {
      eyebrow: 'Latest event · June 2026',
      title: 'Config 2026, San Francisco',
      summary:
        'Three days at Figma’s conference: the Make and Sites sessions, a workshop on prototyping with variables, and far too much coffee with people I only knew as avatars.',
      facts: [
        { label: 'Where', value: 'Moscone Center, SF' },
        { label: 'Highlight', value: 'Figma Sites deep-dive' },
        { label: 'Took home', value: 'A new prototyping workflow' }
      ],
      gallery: [
        {
          image: `${IMAGE_PATH}/event-talk.webp?width=480&format=auto`,
          alt: 'Noor speaking to a small room at a design meetup'
        }
      ]
    }
  },
  'event-talk': {
    id: 'event-talk',
    kind: 'image',
    badge: 'Speaker',
    image: `${IMAGE_PATH}/event-talk.webp?width=480&format=auto`,
    alt: 'Noor speaking to a small room at a design meetup',
    title: 'Friends of Figma talk',
    meta: 'Speaker · Brooklyn, Oct 2026',
    details: {
      eyebrow: 'Talk · October 2026',
      title: 'Friends of Figma Brooklyn',
      summary:
        'I gave a 20-minute talk, “Scroll video without the jank”, on how I plan, render and compress scroll films so they stay under 2 MB.',
      facts: [
        { label: 'Audience', value: '80 designers' },
        { label: 'Topic', value: 'Scroll video' },
        { label: 'Slides', value: 'Free on my site' }
      ],
      gallery: [
        {
          image: `${IMAGE_PATH}/event-config.webp?width=480&format=auto`,
          alt: 'A full room of designers watching a talk'
        }
      ]
    }
  },

  music: {
    id: 'music',
    kind: 'player',
    label: 'On repeat',
    cover: `${IMAGE_PATH}/music-vinyl.webp?width=320&format=auto`,
    tracks: [
      { title: 'Time (You and I)', artist: 'Khruangbin' },
      { title: 'Feather', artist: 'Nujabes' },
      { title: 'Show Me How', artist: 'Men I Trust' }
    ]
  },
  travel: {
    id: 'travel',
    kind: 'gallery',
    title: 'Travel diary',
    slides: [
      {
        image: `${IMAGE_PATH}/travel-santorini-cafe.webp?width=480&format=auto`,
        alt: 'Noor taking a selfie with a cappuccino at a café above the blue domes of Santorini',
        caption: 'Santorini · 2025'
      },
      {
        image: `${IMAGE_PATH}/travel-amalfi.webp?width=480&format=auto`,
        alt: 'Noor taking a selfie in a denim jacket on a seaside boardwalk lined with bougainvillea',
        caption: 'Amalfi Coast · 2024'
      },
      {
        image: `${IMAGE_PATH}/travel-prague.webp?width=480&format=auto`,
        alt: 'Noor smiling in a black coat on a cobbled old-town street',
        caption: 'Prague · 2025'
      },
      {
        image: `${IMAGE_PATH}/travel-santorini.webp?width=480&format=auto`,
        alt: 'Blue church domes above the Aegean in Oia',
        caption: 'Oia, Greece'
      }
    ]
  },
  painting: {
    id: 'painting',
    kind: 'image',
    badge: 'Weekend hobby',
    image: `${IMAGE_PATH}/about-painting.webp?width=480&format=auto`,
    alt: 'An ink and watercolour painting of a cat at an open window',
    title: 'Watercolour Sundays',
    meta: 'Hobby · painting'
  },

  'svc-web': {
    id: 'svc-web',
    kind: 'card',
    tone: 'paper',
    big: '01',
    title: 'Websites',
    lines: ['Design', 'Webflow & code', 'CMS'],
    details: {
      eyebrow: 'Service 01',
      title: 'Websites',
      summary:
        'A full marketing site, designed and built by me, with a CMS your team can actually use. Strategy call to launch in six to ten weeks.',
      facts: [
        { label: 'Timeline', value: '6 – 10 weeks' },
        { label: 'From', value: '$12k' },
        { label: 'Built in', value: 'Webflow or React' }
      ],
      points: ['Sitemap & wireframes', 'Visual design', 'Build & CMS', 'SEO basics and analytics'],
      link: { label: 'Start a website', href: '#contact' }
    }
  },
  'svc-landing': {
    id: 'svc-landing',
    kind: 'card',
    tone: 'stone',
    big: '02',
    title: 'Landing pages',
    lines: ['Launch pages', 'A/B variants', 'Conversion'],
    details: {
      eyebrow: 'Service 02',
      title: 'Landing pages',
      summary:
        'One page with one job: a launch, a waitlist or a campaign. Designed, built and live in one to two weeks.',
      facts: [
        { label: 'Timeline', value: '1 – 2 weeks' },
        { label: 'From', value: '$4k' },
        { label: 'Includes', value: '2 A/B hero variants' }
      ],
      points: ['Copy review', 'Design & build', 'Analytics events'],
      link: { label: 'Book a launch page', href: '#contact' }
    }
  },
  'svc-scroll': {
    id: 'svc-scroll',
    kind: 'card',
    tone: 'accent',
    big: '03',
    title: 'Scroll video',
    lines: ['3D renders', 'Scroll-scrub', 'Product films'],
    details: {
      eyebrow: 'Service 03',
      title: 'Scroll video',
      summary:
        'A product film rendered in Blender and scrubbed by scroll, compressed to stay smooth and light on any phone.',
      facts: [
        { label: 'Timeline', value: '3 – 5 weeks' },
        { label: 'From', value: '$8k' },
        { label: 'Weight', value: 'Under 2 MB on mobile' }
      ],
      points: ['Storyboard', '3D modelling & renders', 'Scroll-scrub build'],
      link: { label: 'Plan a scroll film', href: '#contact' }
    }
  },
  'svc-brand': {
    id: 'svc-brand',
    kind: 'card',
    tone: 'green',
    big: '04',
    title: 'Branding',
    lines: ['Identity', 'Type & colour', 'Guidelines'],
    details: {
      eyebrow: 'Service 04',
      title: 'Branding',
      summary:
        'A logo, type, colour and the guidelines to keep them consistent, ready for the website that comes next.',
      facts: [
        { label: 'Timeline', value: '4 – 7 weeks' },
        { label: 'From', value: '$9k' },
        { label: 'Delivered as', value: 'Figma library + PDF' }
      ],
      points: ['Wordmark & monogram', 'Type & colour system', 'Guidelines'],
      link: { label: 'Start a brand', href: '#contact' }
    }
  },
  process: {
    id: 'process',
    kind: 'card',
    tone: 'paper',
    kicker: 'How it works',
    lines: ['01 Intro call', '02 Moodboard', '03 Design & build', '04 Launch']
  },
  price: {
    id: 'price',
    kind: 'card',
    tone: 'stone',
    kicker: 'Budget',
    title: 'Every project is different, so is every quote',
    lines: ['Tell me what you need;', 'you get a clear, fixed price']
  },

  social: {
    id: 'social',
    kind: 'card',
    tone: 'stone',
    kicker: 'Follow me',
    title: '@noor.studio',
    lines: ['Instagram · Dribbble', 'Behance · LinkedIn'],
    details: {
      eyebrow: 'Follow along',
      title: 'Behind the work',
      image: { src: PORTRAIT, alt: 'Noor Haddad laughing in a blue cap and a light blue shirt' },
      summary: 'Works in progress, process videos and the odd pottery disaster. I post a few times a week.',
      facts: [
        { label: 'Instagram', value: '14k followers' },
        { label: 'Dribbble', value: '22k followers' }
      ],
      links: [
        { label: 'Instagram', handle: '@noor.studio', href: 'https://instagram.com/' },
        { label: 'Dribbble', handle: 'dribbble.com/noorstudio', href: 'https://dribbble.com/' },
        { label: 'Behance', handle: 'behance.net/noorstudio', href: 'https://www.behance.net/' },
        { label: 'LinkedIn', handle: 'in/noorhaddad', href: 'https://www.linkedin.com/' }
      ]
    }
  },
  email: {
    id: 'email',
    kind: 'card',
    tone: 'paper',
    kicker: 'Say hello',

    // A zero-width space after the @ lets a narrow tile break the address there, not mid-word
    title: EMAIL.replace('@', '@\u200b'),
    lines: ['Click to copy · I reply within a day'],
    action: 'email'
  }
}

const example = (id: string, from: string, badge: string): PieceType => ({ ...PIECES[from], id, badge }) as PieceType

PIECES['ex-web'] = example('ex-web', 'keyline', 'Website')
PIECES['ex-landing'] = example('ex-landing', 'forkful', 'Landing page')
PIECES['ex-scroll'] = example('ex-scroll', 'floria', 'Scroll video')

// The projects the "See all work" list shows, newest first
export const ALL_WORK = [
  'fleure',
  'skylayer',
  'floria',
  'nordika',
  'zesti',
  'crunchery',
  'forkful',
  'keyline',
  'healthy',
  'brusha',
  'lintel',
  'sprout'
]

// Piece id → starting slot, per view. A story view reveals its pieces one by one in this order
export const VIEW_LAYOUTS: Record<ViewId, { isStory?: boolean; layout: Record<string, number> }> = {
  home: {
    isStory: true,
    layout: {
      hello: 5,
      love: 6,
      role: 7,
      experience: 12,
      'all-work': 10,
      fleure: 8,
      skylayer: 1,
      nordika: 13,
      zesti: 15,
      social: 3,
      email: 17
    }
  },

  work: {
    layout: {
      fleure: 5,
      'work-intro': 6,
      'work-count': 7,
      nordika: 8,
      'work-quote': 10,
      floria: 12,
      skylayer: 1,
      zesti: 13,
      'all-work': 15,
      social: 3,
      email: 17
    }
  },

  about: {
    layout: {
      portrait: 5,
      'about-intro': 6,
      awards: 7,
      painting: 8,
      'event-config': 10,
      goals: 12,
      music: 1,
      'event-talk': 13,
      travel: 15,
      social: 3,
      email: 17
    }
  },

  services: {
    layout: {
      'svc-intro': 5,
      'svc-web': 6,
      'ex-web': 7,
      'svc-landing': 10,
      'ex-landing': 12,
      'svc-scroll': 8,
      'ex-scroll': 13,
      'svc-brand': 15,
      price: 1,
      social: 3,
      email: 17
    }
  }
}

export type ViewCopyType = {
  label: string
  titleLines: string[]

  // Index of the headline line whose first O flips to a sparkle on a loop
  sparkleLine?: number
  subtext: string

  // `action` makes the button open the project list instead of following the link
  primary: { label: string; href: string; action?: 'all-work' }
  secondary: { label: string; href: string }
}

export const VIEW_ORDER: ViewId[] = ['home', 'work', 'about', 'services']

export const MOTION = {
  // How a tile glides into its new cell; lower damping for more bounce, higher stiffness for a faster snap
  settle: { type: 'spring', stiffness: 520, damping: 42 } as const,

  // How long the water takes to fill one cell, in seconds
  flood: 0.8,

  // Delay before the cells fill on Work, About me and Services, in seconds; they all fill at once
  rippleStart: 0.05,

  /**
   * Home's story, in seconds: the delay before the first piece (her photo), the extra pause after it while "I'm Noor"
   * writes itself, and the gap between each piece after that
   */
  storyStart: 0.1,
  storyPause: 0.45,
  storyStep: 0.45,

  // How far the pointer moves before a press becomes a drag, in px
  dragThreshold: 6
}

export type SlotMap = ReadonlyArray<readonly [number, number]>

/**
 * Desktop (8 × 4 grid): a staircase that leaves the copy columns 1–4 in rows 1–2, 1–3 in row 3 and 1–2 in row 4;
 * column 8 of row 4 holds the board controls. As [column, row]
 */
const DESKTOP: SlotMap = [
  [5, 1],
  [6, 1],
  [7, 1],
  [8, 1],
  [5, 2],
  [6, 2],
  [7, 2],
  [8, 2],
  [4, 3],
  [5, 3],
  [6, 3],
  [7, 3],
  [8, 3],
  [3, 4],
  [4, 4],
  [5, 4],
  [6, 4],
  [7, 4]
]

/**
 * Smaller boards keep the desktop's open, scattered look: each places the same 18 slots by hand, so the pieces every
 * view starts with leave a gap in each row. `COMPACT` (7 × 4) sits beside the copy, in columns 4–7 and along row 4; its
 * last cell holds the board controls
 */
const COMPACT: SlotMap = [
  [5, 1],
  [7, 1],
  [6, 2],
  [3, 4],
  [4, 3],
  [4, 1],
  [6, 1],
  [4, 2],
  [5, 2],
  [7, 3],
  [5, 3],
  [1, 4],
  [7, 2],
  [6, 3],
  [2, 4],
  [4, 4],
  [5, 4],
  [6, 4]
]

// 4 × 5, so two of its cells never hold a piece
const TABLET: SlotMap = [
  [2, 1],
  [4, 1],
  [1, 2],
  [3, 4],
  [3, 2],
  [1, 1],
  [3, 1],
  [2, 2],
  [4, 2],
  [2, 3],
  [3, 3],
  [4, 3],
  [1, 3],
  [2, 4],
  [1, 4],
  [1, 5],
  [2, 5],
  [4, 5]
]

const MOBILE: SlotMap = [
  [2, 1],
  [2, 2],
  [1, 2],
  [2, 5],
  [3, 3],
  [1, 1],
  [3, 1],
  [3, 2],
  [1, 3],
  [2, 4],
  [1, 4],
  [1, 5],
  [2, 3],
  [3, 4],
  [2, 6],
  [3, 5],
  [3, 6],
  [1, 6]
]

export const GRIDS = {
  desktop: { cols: 8, rows: 4 },
  compact: { cols: 7, rows: 4 },
  tablet: { cols: 4, rows: 5 },
  mobile: { cols: 3, rows: 6 }
}

export const SLOTS = { desktop: DESKTOP, compact: COMPACT, tablet: TABLET, mobile: MOBILE }

export const SLOT_COUNT = DESKTOP.length

// The cells in use at the current width; read on a press or a move, never per frame
export const getSlotMap = (): SlotMap => {
  if (window.matchMedia('(min-width: 1280px)').matches) return DESKTOP
  if (window.matchMedia('(min-width: 1024px)').matches) return COMPACT

  return window.matchMedia('(min-width: 640px)').matches ? TABLET : MOBILE
}

// The slot at a column and row, or -1 when that cell isn't part of the board
export const findSlot = (map: SlotMap, col: number, row: number) => {
  for (let index = 0; index < map.length; index++) {
    if (map[index][0] === col && map[index][1] === row) return index
  }

  return -1
}

// Grid placement for a slot at every width, as the CSS variables the tile classes read
export const slotPlace = (slot: number) => ({
  '--noor-c': DESKTOP[slot][0],
  '--noor-r': DESKTOP[slot][1],
  '--noor-lc': COMPACT[slot][0],
  '--noor-lr': COMPACT[slot][1],
  '--noor-tc': TABLET[slot][0],
  '--noor-tr': TABLET[slot][1],
  '--noor-mc': MOBILE[slot][0],
  '--noor-mr': MOBILE[slot][1]
})

export const CELL_CLASS =
  'col-start-(--noor-mc) row-start-(--noor-mr) sm:col-start-(--noor-tc) sm:row-start-(--noor-tr) lg:col-start-(--noor-lc) lg:row-start-(--noor-lr) xl:col-start-(--noor-c) xl:row-start-(--noor-r)'

export const FLOW_EASE = [0.45, 0, 0.15, 1] as const

/**
 * A clip-path whose top edge is a sine wave at `level` % of the element's height. Every wave has the same 13 points,
 * so Motion can morph one into the next
 */
const wave = (level: number, phase: number) => {
  const points = Array.from({ length: 11 }, (_, index) => {
    const y = level + 7 * Math.sin(phase + index * 0.85)

    return `${index * 10}% ${y.toFixed(2)}%`
  })

  return `polygon(${points.join(', ')}, 100% 130%, 0% 130%)`
}

export const FLOOD = [wave(118, 0), wave(70, 1.4), wave(30, 2.8), wave(-20, 4.2)]

export const FLOOD_TIMES = [0, 0.35, 0.7, 1]

export const DRAIN = [wave(-20, 4.2), wave(40, 5.6), wave(118, 7)]

export const DRAIN_TIMES = [0, 0.5, 1]

export const floodIn = (delay: number, isReducedMotion: boolean | null, duration: number = MOTION.flood) =>
  isReducedMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.4, delay } }
    : {
        initial: { clipPath: FLOOD[0] },
        animate: { clipPath: FLOOD, transitionEnd: { clipPath: 'none' } },
        transition: { duration, delay, ease: FLOW_EASE, times: FLOOD_TIMES }
      }

export const drainOut = (isReducedMotion: boolean | null, duration = 0.45) =>
  isReducedMotion
    ? { opacity: 0, transition: { duration: 0.2 } }
    : { clipPath: DRAIN, transition: { duration, ease: FLOW_EASE, times: DRAIN_TIMES } }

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
