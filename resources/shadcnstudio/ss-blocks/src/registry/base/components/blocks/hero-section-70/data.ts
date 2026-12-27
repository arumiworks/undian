import { useEffect, useState, useSyncExternalStore } from 'react'
import type { CSSProperties, RefObject } from 'react'

import type { ClassValue } from 'clsx'

import { cn } from '@/lib/utils'

export const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400..600&family=Plus+Jakarta+Sans:wght@300;700&family=Syne:wght@700&family=Cormorant+Garamond:wght@500&family=Space+Grotesk:wght@500;700&family=Fraunces:opsz,wght@9..144,600&family=Marcellus&display=swap'

export const KEYFRAMES = `
[data-cf-grain]{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.11 0 0 0 0 0.1 0 0 0 0 0.09 0 0 0 0.05 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
@keyframes cf-orbit-1 { 0% { transform: translate3d(13.2%, -4.8%, 0) rotate(0deg) scale(1.093); } 12.5% { transform: translate3d(11.7%, 3.3%, 0) rotate(8.5deg) scale(1.092); } 25% { transform: translate3d(3.4%, 9.4%, 0) rotate(12deg) scale(1.036); } 37.5% { transform: translate3d(-6.9%, 10%, 0) rotate(8.5deg) scale(0.96); } 50% { transform: translate3d(-13.2%, 4.8%, 0) rotate(0deg) scale(0.907); } 62.5% { transform: translate3d(-11.7%, -3.3%, 0) rotate(-8.5deg) scale(0.908); } 75% { transform: translate3d(-3.4%, -9.4%, 0) rotate(-12deg) scale(0.964); } 87.5% { transform: translate3d(6.9%, -10%, 0) rotate(-8.5deg) scale(1.04); } 100% { transform: translate3d(13.2%, -4.8%, 0) rotate(-0deg) scale(1.093); } }
@keyframes cf-orbit-2 { 0% { transform: translate3d(-9%, 7.9%, 0) rotate(-0deg) scale(1.112); } 12.5% { transform: translate3d(2.7%, 11.4%, 0) rotate(-7.1deg) scale(1.11); } 25% { transform: translate3d(12.9%, 8.2%, 0) rotate(-10deg) scale(1.043); } 37.5% { transform: translate3d(15.5%, 0.2%, 0) rotate(-7.1deg) scale(0.952); } 50% { transform: translate3d(9%, -7.9%, 0) rotate(-0deg) scale(0.888); } 62.5% { transform: translate3d(-2.7%, -11.4%, 0) rotate(7.1deg) scale(0.89); } 75% { transform: translate3d(-12.9%, -8.2%, 0) rotate(10deg) scale(0.957); } 87.5% { transform: translate3d(-15.5%, -0.2%, 0) rotate(7.1deg) scale(1.048); } 100% { transform: translate3d(-9%, 7.9%, 0) rotate(0deg) scale(1.112); } }
@keyframes cf-orbit-3 { 0% { transform: translate3d(-4%, -14.8%, 0) rotate(0deg) scale(1.13); } 12.5% { transform: translate3d(8.5%, -9.9%, 0) rotate(9.9deg) scale(1.128); } 25% { transform: translate3d(16%, 0.9%, 0) rotate(14deg) scale(1.051); } 37.5% { transform: translate3d(14.2%, 11.1%, 0) rotate(9.9deg) scale(0.944); } 50% { transform: translate3d(4%, 14.8%, 0) rotate(0deg) scale(0.87); } 62.5% { transform: translate3d(-8.5%, 9.9%, 0) rotate(-9.9deg) scale(0.872); } 75% { transform: translate3d(-16%, -0.9%, 0) rotate(-14deg) scale(0.949); } 87.5% { transform: translate3d(-14.2%, -11.1%, 0) rotate(-9.9deg) scale(1.056); } 100% { transform: translate3d(-4%, -14.8%, 0) rotate(-0deg) scale(1.13); } }
@keyframes cf-drift-a { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(-18%, 14%, 0); } }
@keyframes cf-drift-b { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(20%, -16%, 0); } }
@keyframes cf-in-rise { from { opacity: 0; transform: translate3d(0, 14px, 0); } }
@keyframes cf-in-slide { from { transform: translate3d(0, 14px, 0); } }
@keyframes cf-in-line { from { transform: translate3d(0, 110%, 0); } }
@keyframes cf-in-pop { from { opacity: 0; transform: scale(0.4); } }
@keyframes cf-in-drop { from { opacity: 0; transform: translate3d(0, -12px, 0); } }
@keyframes cf-in-canvas { from { transform: translate3d(0, 28px, 0); } }
@keyframes cf-in-zoom { from { transform: scale(1.08); } }
@keyframes cf-in-arrive { from { opacity: 0; transform: translate3d(var(--cf-in-x, 0px), var(--cf-in-y, 0px), 0); } }
@keyframes cf-in-swatch { from { opacity: 0; transform: scale(0.6); } }
@keyframes cf-in-fade { from { opacity: 0; } }
@keyframes cf-ring-right { 0% { transform: rotate(-138deg); } 50%, 100% { transform: rotate(45deg); } }
@keyframes cf-ring-left { 0%, 50% { transform: rotate(-138deg); } 100% { transform: rotate(45deg); } }
@keyframes cf-nudge { 0%, 40%, 100% { transform: scale(1); } 12% { transform: scale(1.025); } 24% { transform: scale(0.995); } }
@keyframes cf-nudge-ring { 0% { opacity: 0.55; transform: scale(1, 1); } 45%, 100% { opacity: 0; transform: scale(1.05, 1.42); } }
@keyframes cf-nudge-wand { 0%, 36%, 100% { transform: rotate(0deg); } 10% { transform: rotate(-14deg); } 22% { transform: rotate(10deg); } }
`

export const IMAGE_PATH = 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero'

export const EASE = [0.22, 1, 0.36, 1] as const

// Neutralises the studio Button's own box and type, so each button is styled from nothing
const BUTTON_RESET =
  'h-auto cursor-pointer gap-0 rounded-none border-0 bg-transparent p-0! text-base font-normal tracking-normal text-inherit transition-none active:not-aria-[haspopup]:translate-y-0 disabled:pointer-events-auto disabled:cursor-default disabled:opacity-100'

export const BADGE_RESET = 'h-auto gap-0 overflow-visible rounded-full border-0 p-0 transition-none'

export const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground focus-visible:outline-solid'

// A later text-[…] drops an earlier leading-*, so the line height goes last
export const buttonClass = (...classes: ClassValue[]) => cn(BUTTON_RESET, FOCUS, classes, 'leading-[1.5]')

export const FRAME = 'mx-auto w-full max-w-[1440px] px-4 sm:px-6'

export const BRAND_TYPE = 'font-(family-name:--b-font) [font-weight:var(--b-weight)]'

export const WORDMARK = `${BRAND_TYPE} text-[length:calc(var(--wm-size,1em)*var(--b-scale,1))] leading-[0.9] tracking-(--b-tracking) whitespace-nowrap`

// CSS entrances start before hydration. The delay has to sit inside the animation shorthand
export const ENTRANCE = {
  rise: 'animate-[cf-in-rise_0.55s_cubic-bezier(0.22,1,0.36,1)_var(--cf-in-delay,0s)_both]',
  slide: 'animate-[cf-in-slide_0.55s_cubic-bezier(0.22,1,0.36,1)_var(--cf-in-delay,0s)_both]',
  line: 'animate-[cf-in-line_0.75s_cubic-bezier(0.22,1,0.36,1)_var(--cf-in-delay,0s)_both]',
  pop: 'animate-[cf-in-pop_0.55s_cubic-bezier(0.34,1.56,0.64,1)_var(--cf-in-delay,0s)_both]',
  drop: 'animate-[cf-in-drop_0.6s_cubic-bezier(0.22,1,0.36,1)_var(--cf-in-delay,0s)_both]',
  canvas: 'animate-[cf-in-canvas_0.85s_cubic-bezier(0.22,1,0.36,1)_var(--cf-in-delay,0s)_both]',
  zoom: 'animate-[cf-in-zoom_1.2s_cubic-bezier(0.22,1,0.36,1)_var(--cf-in-delay,0s)_both]',
  arrive: 'animate-[cf-in-arrive_0.6s_cubic-bezier(0.22,1,0.36,1)_var(--cf-in-delay,0s)_both]',
  swatch: 'animate-[cf-in-swatch_0.45s_cubic-bezier(0.22,1,0.36,1)_var(--cf-in-delay,0s)_both]',
  fade: 'animate-[cf-in-fade_0.6s_ease-out_var(--cf-in-delay,0s)_both]'
}

export const inDelay = (seconds: number) => ({ '--cf-in-delay': `${seconds}s` }) as CSSProperties

export type PhaseType = 'idle' | 'generating' | 'ready'

export type AutoplayType = { isOn: boolean; isRunning: boolean; hold: number }

export type FormatId = 'story' | 'social' | 'email' | 'web' | 'mobile'

export type CampaignId = 'solara' | 'aura' | 'soniq' | 'brew' | 'nomad'

// x and y are the crop's centre, in % of the photo
export type FocusType = { x: number; y: number; zoom: number }

export type FormatType = {
  id: FormatId
  chip: string
  label: string
  ratio: string
  size: string
  slotAspect: number
  imageAspect: number
  status: string
  note: string
}

export type CampaignType = {
  id: CampaignId
  name: string
  category: string
  campaign: string
  season: string
  handle: string
  url: string
  wordmark: { text: string; font: string; weight: number; tracking: string; scale: number }
  colors: {
    primary: string
    onPrimary: string
    secondary: string
    onSecondary: string
    surface: string
    onSurface: string
    onPhoto: string
    scrim: string
  }
  photo: string
  thumb: string
  photoWidth: number
  photoHeight: number
  focus: Record<FormatId | 'master', FocusType>
  copy: {
    tagline: string
    offer: string
    cta: string
    mobileHeadline: string
    emailSubject: string
    emailPreview: string
    emailBody: string
    links: string[]
  }
}

export const GENERATE = {
  // Wait before the first asset starts, in ms
  startDelay: 260,

  // Time each asset takes from crop to landed, in ms; raise it to slow the whole build
  step: 760,

  // How long the crop frame shows on the master before its asset lands, in ms
  cropLead: 340
}

export const HEADLINE = {
  // How long each rolling word in the headline stays, in ms
  wordHold: 2200
}

// The one format shown made and selected before anything is generated, so what the studio does reads at a glance
export const PREVIEW = {
  format: 'story' as FormatId
}

export const AUTOPLAY = {
  // Whether the campaigns step on by themselves until the visitor picks one
  enabled: true,

  // How long each campaign stays before the next, in ms; raise it to slow the cycle
  hold: 5000
}

export const STAGE = {
  // Shape of the master campaign, width ÷ height
  masterAspect: 5 / 4,

  // Strength of the campaign colour glow behind the canvas, 0–1
  glow: 0.2
}

export const FORMATS: FormatType[] = [
  {
    id: 'story',
    chip: 'Story',
    label: 'Instagram Story',
    ratio: '9:16',
    size: '1080 × 1920',
    slotAspect: 9 / 16,
    imageAspect: 9 / 16,
    status: 'Re-framing the subject for vertical',
    note: 'Subject re-framed full height, copy moved above the reply bar and the CTA turned into a tap-through button.'
  },
  {
    id: 'social',
    chip: 'Social',
    label: 'Social Post',
    ratio: '1:1',
    size: '1080 × 1080',
    slotAspect: 0.72,
    imageAspect: 1,
    status: 'Tightening the crop for the feed',
    note: 'Tighter crop on the subject, wordmark scaled down, offer moved into the caption and a shop bar added.'
  },
  {
    id: 'email',
    chip: 'Email',
    label: 'Email Campaign',
    ratio: '600 px',
    size: '600 px wide',
    slotAspect: 0.8,
    imageAspect: 16 / 9,
    status: 'Writing the subject line and body',
    note: 'Subject line written for the inbox, hero cropped landscape with the headline on it, copy expanded and a full-width button for thumbs.'
  },
  {
    id: 'web',
    chip: 'Web',
    label: 'Web Banner',
    ratio: '16:9',
    size: '1920 × 1080',
    slotAspect: 16 / 9,
    imageAspect: 1.14,
    status: 'Building the site hero for desktop',
    note: 'Rebuilt as a site hero: the photo dissolves into the brand colour behind the copy, the nav stays clear of the subject and a second CTA is added.'
  },
  {
    id: 'mobile',
    chip: 'Mobile',
    label: 'Mobile Ad',
    ratio: '4:5',
    size: '1080 × 1350',
    slotAspect: 4 / 5,
    imageAspect: 4 / 5,
    status: 'Shortening the copy for small screens',
    note: 'Full-bleed poster for small screens: a closer crop, a shorter headline set large and a full-width CTA within thumb reach.'
  }
]

export const CAMPAIGNS: CampaignType[] = [
  {
    id: 'solara',
    name: 'Solara',
    category: 'Fashion & Apparel',
    campaign: 'Summer Collection',
    season: 'SS 26',
    handle: 'solara.studio',
    url: 'solara.com/summer',
    wordmark: { text: 'Solara', font: "'Syne', ui-sans-serif, sans-serif", weight: 700, tracking: '-0.04em', scale: 1 },
    colors: {
      primary: '#EE6116',
      onPrimary: '#FFFFFF',
      secondary: '#2E7BD1',
      onSecondary: '#FFFFFF',
      surface: '#FFF1E4',
      onSurface: '#2B1508',
      onPhoto: '#FFFFFF',
      scrim: 'rgba(43, 21, 8, 0.6)'
    },
    photo: `${IMAGE_PATH}/solara.webp?width=1300&format=auto`,
    thumb: `${IMAGE_PATH}/solara-thumb.webp?width=120&format=auto`,
    photoWidth: 1300,
    photoHeight: 1800,
    focus: {
      master: { x: 50, y: 10, zoom: 1 },
      story: { x: 44, y: 50, zoom: 1 },
      social: { x: 46, y: 12, zoom: 1.45 },
      email: { x: 48, y: 12, zoom: 1.05 },
      web: { x: 46, y: 14, zoom: 1.15 },
      mobile: { x: 46, y: 16, zoom: 1.15 }
    },
    copy: {
      tagline: 'Made for long, golden days.',
      offer: 'New season · Free returns',
      cta: 'Shop now',
      mobileHeadline: 'Summer, in full colour.',
      emailSubject: 'The Summer Collection is here',
      emailPreview: 'Light layers in sun-washed colour.',
      emailBody: 'Light layers and sun-washed colour, cut for long days outside.',
      links: ['New in', 'Women', 'Men']
    }
  },
  {
    id: 'aura',
    name: 'Aura',
    category: 'Skincare & Beauty',
    campaign: 'The Glow Serum',
    season: 'New launch',
    handle: 'aura.skin',
    url: 'auraskin.com/glow',
    wordmark: {
      text: 'AURA',
      font: "'Cormorant Garamond', ui-serif, Georgia, serif",
      weight: 500,
      tracking: '0.16em',
      scale: 0.9
    },
    colors: {
      primary: '#E9A68B',
      onPrimary: '#3A2A22',
      secondary: '#6B8364',
      onSecondary: '#FBF6EE',
      surface: '#FBF6EE',
      onSurface: '#3A3129',
      onPhoto: '#3A3129',
      scrim: 'rgba(251, 246, 238, 0.9)'
    },
    photo: `${IMAGE_PATH}/aura.webp?width=1300&format=auto`,
    thumb: `${IMAGE_PATH}/aura-thumb.webp?width=120&format=auto`,
    photoWidth: 1300,
    photoHeight: 1950,
    focus: {
      master: { x: 50, y: 52, zoom: 1 },
      story: { x: 48, y: 52, zoom: 1 },
      social: { x: 47, y: 58, zoom: 1.5 },
      email: { x: 48, y: 60, zoom: 1.1 },
      web: { x: 50, y: 58, zoom: 1.2 },
      mobile: { x: 47, y: 59, zoom: 1.5 }
    },
    copy: {
      tagline: 'Skin, at its softest.',
      offer: 'Launch edition · 30 ml',
      cta: 'Discover',
      mobileHeadline: 'Your new daily glow.',
      emailSubject: 'Meet the Glow Serum',
      emailPreview: 'Peach-seed oil for a soft, even glow.',
      emailBody: 'A featherlight serum for a soft, even, all-day glow.',
      links: ['Skincare', 'Rituals', 'Journal']
    }
  },
  {
    id: 'soniq',
    name: 'Soniq',
    category: 'Consumer Technology',
    campaign: 'Soniq One',
    season: 'Pre-order',
    handle: 'soniq',
    url: 'soniq.audio/one',
    wordmark: {
      text: 'soniq',
      font: "'Space Grotesk', ui-sans-serif, sans-serif",
      weight: 700,
      tracking: '-0.05em',
      scale: 1.04
    },
    colors: {
      primary: '#2C5BFF',
      onPrimary: '#FFFFFF',
      secondary: '#C8F53C',
      onSecondary: '#060A1A',
      surface: '#070C22',
      onSurface: '#EEF2FF',
      onPhoto: '#FFFFFF',
      scrim: 'rgba(3, 6, 22, 0.72)'
    },
    photo: `${IMAGE_PATH}/soniq.webp?width=1600&format=auto`,
    thumb: `${IMAGE_PATH}/soniq-thumb.webp?width=120&format=auto`,
    photoWidth: 1600,
    photoHeight: 1067,
    focus: {
      master: { x: 48, y: 50, zoom: 1 },
      story: { x: 48, y: 50, zoom: 1.05 },
      social: { x: 48, y: 46, zoom: 1.15 },
      email: { x: 48, y: 48, zoom: 1.25 },
      web: { x: 50, y: 48, zoom: 1.05 },
      mobile: { x: 48, y: 48, zoom: 1.15 }
    },
    copy: {
      tagline: 'Hear everything. Nothing else.',
      offer: 'Adaptive ANC · 40 h battery',
      cta: 'Pre-order',
      mobileHeadline: 'Silence, on demand.',
      emailSubject: 'Soniq One: pre-orders are open',
      emailPreview: 'Adaptive noise cancelling, 40 hours of play.',
      emailBody: 'Adaptive noise cancelling and 40 hours of battery life.',
      links: ['Audio', 'Support', 'Store']
    }
  },
  {
    id: 'brew',
    name: 'Brew',
    category: 'Food & Beverage',
    campaign: 'Cold Brew Season',
    season: 'Summer menu',
    handle: 'brew.coffee',
    url: 'brew.co/cold',
    wordmark: {
      text: 'brew.',
      font: "'Fraunces', ui-serif, Georgia, serif",
      weight: 600,
      tracking: '-0.035em',
      scale: 1.06
    },
    colors: {
      primary: '#C98B4D',
      onPrimary: '#2A190F',
      secondary: '#4A2C1D',
      onSecondary: '#F4E7D4',
      surface: '#F4E7D4',
      onSurface: '#2A190F',
      onPhoto: '#FFF8EE',
      scrim: 'rgba(42, 25, 15, 0.66)'
    },
    photo: `${IMAGE_PATH}/brew.webp?width=1300&format=auto`,
    thumb: `${IMAGE_PATH}/brew-thumb.webp?width=107&format=auto`,
    photoWidth: 1300,
    photoHeight: 1950,
    focus: {
      master: { x: 50, y: 56, zoom: 1 },
      story: { x: 82, y: 52, zoom: 1 },
      social: { x: 74, y: 55, zoom: 1.55 },
      email: { x: 66, y: 54, zoom: 1.15 },
      web: { x: 78, y: 55, zoom: 1.2 },
      mobile: { x: 73, y: 52, zoom: 1.45 }
    },
    copy: {
      tagline: 'Slow-steeped for 18 hours.',
      offer: 'New · Oat & caramel',
      cta: 'Order now',
      mobileHeadline: 'Cold, slow & smooth.',
      emailSubject: 'Cold brew season starts today',
      emailPreview: 'Steeped for 18 hours, finished with oat.',
      emailBody: 'Steeped for 18 hours, finished with oat and caramel.',
      links: ['Menu', 'Stores', 'Gifts']
    }
  },
  {
    id: 'nomad',
    name: 'Nomad',
    category: 'Travel & Hospitality',
    campaign: 'The Coast Edit',
    season: 'Summer stays',
    handle: 'nomad.stays',
    url: 'nomad.travel/coast',
    wordmark: {
      text: 'NOMAD',
      font: "'Marcellus', ui-serif, Georgia, serif",
      weight: 400,
      tracking: '0.2em',
      scale: 0.84
    },
    colors: {
      primary: '#16908B',
      onPrimary: '#FFFFFF',
      secondary: '#0E4A70',
      onSecondary: '#F3E8D4',
      surface: '#F5ECDD',
      onSurface: '#0B2B3C',
      onPhoto: '#FFFFFF',
      scrim: 'rgba(6, 34, 52, 0.62)'
    },
    photo: `${IMAGE_PATH}/nomad.webp?width=1600&format=auto`,
    thumb: `${IMAGE_PATH}/nomad-thumb.webp?width=120&format=auto`,
    photoWidth: 1600,
    photoHeight: 1067,
    focus: {
      master: { x: 58, y: 50, zoom: 1 },
      story: { x: 74, y: 50, zoom: 1 },
      social: { x: 72, y: 62, zoom: 1.25 },
      email: { x: 60, y: 42, zoom: 1.05 },
      web: { x: 76, y: 55, zoom: 1.05 },
      mobile: { x: 76, y: 62, zoom: 1.15 }
    },
    copy: {
      tagline: 'Stay where the ocean begins.',
      offer: 'Ocean-view suites · Summer stays',
      cta: 'Book your stay',
      mobileHeadline: 'Wake up to the ocean.',
      emailSubject: 'Your coastal escape is waiting',
      emailPreview: 'Cliff-top suites above the Indian Ocean.',
      emailBody: 'Cliff-top suites with the ocean on every horizon.',
      links: ['Stays', 'Journeys', 'Offers']
    }
  }
]

export const brandStyle = (campaign: CampaignType) =>
  ({
    '--b-font': campaign.wordmark.font,
    '--b-weight': campaign.wordmark.weight,
    '--b-tracking': campaign.wordmark.tracking,
    '--b-scale': campaign.wordmark.scale,
    '--b-primary': campaign.colors.primary,
    '--b-on-primary': campaign.colors.onPrimary,
    '--b-secondary': campaign.colors.secondary,
    '--b-on-secondary': campaign.colors.onSecondary,
    '--b-surface': campaign.colors.surface,
    '--b-on-surface': campaign.colors.onSurface,
    '--b-on-photo': campaign.colors.onPhoto,
    '--b-scrim': campaign.colors.scrim
  }) as CSSProperties

type RectType = { x: number; y: number; w: number; h: number }

// Fraction (0–1) of the photo left visible under object-fit: cover at focus.x / focus.y, scaled by zoom about that
// point
const visibleWindow = (photoAspect: number, boxAspect: number, focus: FocusType): RectType => {
  const fx = focus.x / 100
  const fy = focus.y / 100
  const baseW = photoAspect > boxAspect ? boxAspect / photoAspect : 1
  const baseH = photoAspect > boxAspect ? 1 : photoAspect / boxAspect
  const left = (1 - baseW) * fx
  const top = (1 - baseH) * fy

  return {
    x: left + baseW * fx * (1 - 1 / focus.zoom),
    y: top + baseH * fy * (1 - 1 / focus.zoom),
    w: baseW / focus.zoom,
    h: baseH / focus.zoom
  }
}

const clamp = (value: number) => Math.min(1, Math.max(0, value))

// Returned in % of the master
export const cropFrameOnMaster = (
  photoAspect: number,
  masterAspect: number,
  masterFocus: FocusType,
  formatAspect: number,
  formatFocus: FocusType
) => {
  const master = visibleWindow(photoAspect, masterAspect, masterFocus)
  const crop = visibleWindow(photoAspect, formatAspect, formatFocus)
  const left = clamp((crop.x - master.x) / master.w)
  const top = clamp((crop.y - master.y) / master.h)
  const right = clamp((crop.x + crop.w - master.x) / master.w)
  const bottom = clamp((crop.y + crop.h - master.y) / master.h)

  return {
    left: `${left * 100}%`,
    top: `${top * 100}%`,
    width: `${(right - left) * 100}%`,
    height: `${(bottom - top) * 100}%`
  }
}

export const photoPlacement = (focus: FocusType): CSSProperties => ({
  objectPosition: `${focus.x}% ${focus.y}%`,
  transformOrigin: `${focus.x}% ${focus.y}%`,
  transform: focus.zoom === 1 ? undefined : `scale(${focus.zoom})`
})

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
