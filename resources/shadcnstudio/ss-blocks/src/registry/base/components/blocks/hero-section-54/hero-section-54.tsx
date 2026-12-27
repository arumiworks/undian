'use client'

// React Imports
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ComponentType, PointerEvent, RefObject, SVGAttributes } from 'react'

// Third-party Imports
import { motion, useReducedMotion } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import UproarBurst from '@/assets/svg/uproar-burst'
import UproarScribbleUnderline from '@/assets/svg/uproar-scribble-underline'
import UproarStickerBee from '@/assets/svg/uproar-sticker-bee'
import UproarStickerBell from '@/assets/svg/uproar-sticker-bell'
import UproarStickerCrowd from '@/assets/svg/uproar-sticker-crowd'
import UproarStickerCursor from '@/assets/svg/uproar-sticker-cursor'
import UproarStickerEnvelope from '@/assets/svg/uproar-sticker-envelope'
import UproarStickerGauge from '@/assets/svg/uproar-sticker-gauge'
import UproarStickerGrowth from '@/assets/svg/uproar-sticker-growth'
import UproarStickerIdeaBoard from '@/assets/svg/uproar-sticker-idea-board'
import UproarStickerMegaphone from '@/assets/svg/uproar-sticker-megaphone'
import UproarStickerNewspaper from '@/assets/svg/uproar-sticker-newspaper'
import UproarStickerPhone from '@/assets/svg/uproar-sticker-phone'
import UproarStickerProductBox from '@/assets/svg/uproar-sticker-product-box'
import UproarStickerReceipt from '@/assets/svg/uproar-sticker-receipt'
import UproarStickerRocket from '@/assets/svg/uproar-sticker-rocket'
import UproarStickerTarget from '@/assets/svg/uproar-sticker-target'
import { Button } from '@/components/ui/button'
import { RollButton } from '@/components/shadcn-studio/blocks/hero-section-54/header'

const DISPLAY = 'font-[family-name:"Archivo","Uproar_Display_Fallback",ui-sans-serif,system-ui,sans-serif]'

const INSET = 'px-(--up-inset)'

const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-solid focus-visible:outline-primary'

const BARE =
  'h-auto min-h-0 gap-0 rounded-none border-0 bg-transparent p-0! text-[length:inherit] leading-[1.5] font-normal hover:bg-transparent active:not-aria-[haspopup]:translate-y-0'

const COPY = {
  eyebrow: 'Marketing studio',
  lines: [
    ['Make', 'brands'],
    ['Impossible', 'to ignore.']
  ],
  subtext:
    'We build campaigns people notice, remember and talk about — from strategy and creative to conversion-focused launch work.',
  primary: 'Start a Project',
  secondary: 'See Our Work'
}

const STATS = [
  { value: '150+', label: ['Brands', 'launched'] },
  { value: '3.4x', label: ['Avg. ROI', 'improvement'] },
  { value: '25+', label: ['Industries', 'served'] }
]

const MONO = 'font-[family-name:"JetBrains_Mono","Uproar_Mono_Fallback",ui-monospace,SFMono-Regular,monospace]'

const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=JetBrains+Mono:wght@500&family=Permanent+Marker&display=swap'

const fallbackFaces = `
@font-face{font-family:'Uproar Fallback';src:local('Arial'),local('ArialMT');font-weight:100 500;size-adjust:100%;ascent-override:87.8%;descent-override:21%;line-gap-override:0%}
@font-face{font-family:'Uproar Fallback';src:local('Arial Bold'),local('Arial-BoldMT');font-weight:600 900;size-adjust:108.64%;ascent-override:80.82%;descent-override:19.33%;line-gap-override:0%}
@font-face{font-family:'Uproar Display Fallback';src:local('Arial Bold'),local('Arial-BoldMT');size-adjust:72.18%;ascent-override:121.64%;descent-override:29.09%;line-gap-override:0%}
@font-face{font-family:'Uproar Mono Fallback';src:local('Courier New'),local('CourierNewPSMT');size-adjust:100%;ascent-override:102%;descent-override:30%;line-gap-override:0%}
`

const KEYFRAMES = `
@keyframes up-spin{to{transform:rotate(360deg)}}
@keyframes up-redraw{0%{transform:scaleX(1);transform-origin:right center}50%{transform:scaleX(0);transform-origin:right center}51%{transform-origin:left center}100%{transform:scaleX(1);transform-origin:left center}}
`

const COLUMNS =
  'absolute inset-0 pointer-events-none [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_left,var(--border)_1px,transparent_1px)] [background-size:calc(100%/5)_100%,100%_100%] [background-repeat:repeat-x,no-repeat] [background-origin:content-box] [background-clip:content-box]'

const GRAIN =
  'absolute inset-0 pointer-events-none opacity-25 mix-blend-multiply bg-[image:url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%27160%27%20height=%27160%27%3E%3Cfilter%20id=%27n%27%3E%3CfeTurbulence%20type=%27fractalNoise%27%20baseFrequency=%270.85%27%20numOctaves=%272%27%20stitchTiles=%27stitch%27/%3E%3CfeColorMatrix%20values=%270%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200.09%200%27/%3E%3C/filter%3E%3Crect%20width=%27100%25%27%20height=%27100%25%27%20filter=%27url%28%23n%29%27/%3E%3C/svg%3E)]'

const HEADLINE = {
  fit: 8.9,
  fitWide: 9.4,
  rows: 2,
  fitStacked: 4.8,
  rowsStacked: 3.7,
  min: 28,
  max: 208
}

const STICKER = {
  // How far a sticker overlaps its letter, as a share of the letter's height
  overlap: 0.22,
  tilt: 6,
  enter: 220,
  exit: 160,

  // Touch screens have no hover-out, so a tapped sticker hides itself after this many ms
  tapHold: 1500
}

const STICKER_FILTER =
  '[filter:drop-shadow(3px_0_0_#fff)_drop-shadow(-3px_0_0_#fff)_drop-shadow(0_3px_0_#fff)_drop-shadow(0_-3px_0_#fff)_drop-shadow(3px_5px_0_rgb(10_10_10/0.16))]'

const CAPTION_STYLES = {
  ink: 'bg-foreground text-background -rotate-2 px-2.5 py-1',
  red: 'bg-primary text-foreground rotate-2 px-2.5 py-1',
  plain: 'text-foreground'
}

const MARKER = 'font-[family-name:"Permanent_Marker","Comic_Sans_MS",cursive]'

type StickerType = {
  art: ComponentType<SVGAttributes<SVGElement>>
  caption: string
  captionStyle: 'ink' | 'red' | 'plain'
}

const STICKERS: Record<string, StickerType> = {
  M: { art: UproarStickerMegaphone, caption: 'Make noise.', captionStyle: 'ink' },
  A: { art: UproarStickerCrowd, caption: 'Audience attention.', captionStyle: 'red' },
  K: { art: UproarStickerGauge, caption: 'KPIs that matter.', captionStyle: 'plain' },
  E: { art: UproarStickerEnvelope, caption: 'Emails people open.', captionStyle: 'ink' },
  B: { art: UproarStickerBee, caption: 'Buzzworthy.', captionStyle: 'plain' },
  R: { art: UproarStickerReceipt, caption: 'Real revenue.', captionStyle: 'ink' },
  N: { art: UproarStickerBell, caption: 'Notifications on.', captionStyle: 'red' },
  D: { art: UproarStickerProductBox, caption: 'Drops people want.', captionStyle: 'plain' },
  S: { art: UproarStickerPhone, caption: 'Stop the scroll.', captionStyle: 'plain' },
  I: { art: UproarStickerIdeaBoard, caption: 'Ideas into campaigns.', captionStyle: 'ink' },
  P: { art: UproarStickerNewspaper, caption: 'Press-worthy.', captionStyle: 'red' },
  O: { art: UproarStickerCursor, caption: 'One click away.', captionStyle: 'ink' },
  L: { art: UproarStickerRocket, caption: 'Launch day.', captionStyle: 'red' },
  T: { art: UproarStickerTarget, caption: 'Target locked.', captionStyle: 'plain' },
  G: { art: UproarStickerGrowth, caption: 'Growth on repeat.', captionStyle: 'red' }
}

type HotspotType = { id: string; sticker: StickerType; side: 'top' | 'bottom'; tilt: number }

type AnchorType = HotspotType & { x: number; top: number; bottom: number }

type HalfProps = {
  text: string
  line: number
  part: number
  active: string | null
  onOpen: (event: PointerEvent<HTMLSpanElement>, hotspot: HotspotType) => void
  onClose: (event: PointerEvent<HTMLSpanElement>, id: string) => void
}

// Sizes the headline to the room the rest of the hero panel leaves, picks single rows or stacked halves (whichever is bigger) and writes --up-size and data-stacked onto the stage
const fitHeadline = (stage: HTMLElement) => {
  const panel = stage.parentElement
  const wrapper = stage.firstElementChild as HTMLElement | null

  if (!panel || !wrapper) return

  const style = getComputedStyle(panel)
  const inner = panel.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)

  const others = Array.from(panel.children)
    .filter(child => child !== stage && getComputedStyle(child).position !== 'absolute')
    .reduce((sum, child) => sum + (child as HTMLElement).offsetHeight, 0)

  const height = inner - others - (stage.offsetHeight - wrapper.offsetHeight)

  const inset = parseFloat(getComputedStyle(panel.querySelector('[data-up-inset]') || panel).paddingLeft) || 0
  const width = wrapper.clientWidth - 2 * inset
  const wide = window.matchMedia('(min-width: 1024px)').matches
  const flat = Math.min(width / (wide ? HEADLINE.fitWide : HEADLINE.fit), height / HEADLINE.rows)
  const stacked = Math.min(width / HEADLINE.fitStacked, height / HEADLINE.rowsStacked)
  const size = Math.min(Math.max(Math.max(flat, stacked), HEADLINE.min), HEADLINE.max)

  stage.style.setProperty('--up-size', size.toFixed(2) + 'px')
  stage.dataset.stacked = String(stacked > flat)
}

// Half of a headline line, one hotspot span per letter; spaces and the full stop stay plain text
const Half = ({ text, line, part, active, onOpen, onClose }: HalfProps) => {
  return (
    <span className='[[data-stacked=true]_&]:block max-[639px]:[[data-up-stage]:not([data-stacked])_&]:block'>
      {Array.from(text).map((char, index) => {
        const sticker = STICKERS[char.toUpperCase()]

        if (!sticker) return char

        const id = `${line}-${part}-${index}`

        const hotspot: HotspotType = {
          id,
          sticker,
          side: line === 0 ? 'top' : 'bottom',
          tilt: (index + part) % 2 ? STICKER.tilt : -STICKER.tilt
        }

        return (
          <span
            key={id}
            data-sticker={id}
            onPointerEnter={event => onOpen(event, hotspot)}
            onPointerLeave={event => onClose(event, id)}
            onPointerUp={event => onOpen(event, hotspot)}
            className={cn(
              'cursor-pointer transition-colors duration-200',
              active === id && (line === 0 ? 'text-primary' : 'text-foreground')
            )}
          >
            {char}
          </span>
        )
      })}
    </span>
  )
}

type StickerPopProps = {
  anchor: AnchorType
  leaving: boolean
  onGone: () => void
  wrapperRef: RefObject<HTMLDivElement | null>
}

// The single sticker slot, placed against its letter after measuring itself so it never leaves the headline area
const StickerPop = ({ anchor, leaving, onGone, wrapperRef }: StickerPopProps) => {
  const popRef = useRef<HTMLDivElement>(null)

  const reduceMotion = useReducedMotion()

  const { sticker, side, tilt } = anchor
  const Art = sticker.art

  const shown = { opacity: 1, scale: 1, y: 0, transition: { duration: STICKER.enter / 1000, ease: 'easeOut' as const } }

  const hidden = {
    opacity: 0,
    scale: 0.96,
    y: 0,
    transition: { duration: STICKER.exit / 1000, ease: 'easeIn' as const }
  }

  useLayoutEffect(() => {
    const pop = popRef.current
    const wrapper = wrapperRef.current

    if (!pop || !wrapper) return

    const overlap = (anchor.bottom - anchor.top) * STICKER.overlap
    const left = Math.min(Math.max(anchor.x - pop.offsetWidth / 2, 8), wrapper.offsetWidth - pop.offsetWidth - 8)
    const above = anchor.top + overlap - pop.offsetHeight
    const below = anchor.bottom - overlap

    const offset = wrapper.getBoundingClientRect().top
    const fitsAbove = offset + above >= 8
    const fitsBelow = offset + below + pop.offsetHeight <= window.innerHeight - 8
    const top = side === 'top' ? (fitsAbove || !fitsBelow ? above : below) : fitsBelow || !fitsAbove ? below : above

    pop.style.left = `${left}px`
    pop.style.top = `${top}px`
  }, [anchor, side, wrapperRef])

  return (
    <div ref={popRef} className='pointer-events-none absolute top-0 left-0 z-30 w-[clamp(9.5rem,13vw,12.5rem)]'>
      <motion.div
        initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.92, y: reduceMotion ? 0 : 8 }}
        animate={leaving ? hidden : shown}
        onAnimationComplete={() => leaving && onGone()}
        style={{ rotate: tilt }}
        className={cn('flex flex-col items-center', STICKER_FILTER, side === 'top' ? 'origin-bottom' : 'origin-top')}
      >
        <Art className='text-foreground h-auto w-full' />
        <span className='relative -mt-1 flex flex-col items-center'>
          <span
            className={cn(
              'text-center text-[14px] leading-tight uppercase sm:text-[16px]',
              MARKER,
              CAPTION_STYLES[sticker.captionStyle]
            )}
          >
            {sticker.caption}
          </span>
          {sticker.captionStyle === 'plain' && <UproarScribbleUnderline className='text-primary -mt-0.5 h-2.5 w-4/5' />}
        </span>
      </motion.div>
    </div>
  )
}

// The poster headline, centred: "Make brands" in ink, "Impossible to ignore." in a red box. Hovering any letter fills the single sticker slot with that letter's sticker
const HeroHeadline = ({ lines }: { lines: string[][] }) => {
  // `anchor` is the hovered letter's sticker; `shown` is what the slot holds, which outlives `anchor` only for the fade out
  const [anchor, setAnchor] = useState<AnchorType | null>(null)
  const [shown, setShown] = useState<AnchorType | null>(null)

  const wrapperRef = useRef<HTMLDivElement>(null)
  const tapTimer = useRef(0)

  const active = anchor?.id ?? null

  useEffect(() => {
    if (!active) return

    const handleClear = () => setAnchor(null)

    const handlePress = (event: globalThis.PointerEvent) => {
      if (!(event.target as Element).closest?.('[data-sticker]')) handleClear()
    }

    const handleKey = (event: KeyboardEvent) => event.key === 'Escape' && handleClear()

    document.addEventListener('pointerdown', handlePress)
    document.addEventListener('keydown', handleKey)
    window.addEventListener('resize', handleClear)
    window.addEventListener('blur', handleClear)

    return () => {
      document.removeEventListener('pointerdown', handlePress)
      document.removeEventListener('keydown', handleKey)
      window.removeEventListener('resize', handleClear)
      window.removeEventListener('blur', handleClear)
    }
  }, [active])

  useEffect(() => () => window.clearTimeout(tapTimer.current), [])

  useLayoutEffect(() => {
    const stage = wrapperRef.current?.parentElement
    const panel = stage?.parentElement

    if (!stage || !panel) return

    const fit = () => fitHeadline(stage)

    const observer = new ResizeObserver(fit)

    fit()
    observer.observe(panel)
    document.fonts?.ready.then(fit)

    return () => observer.disconnect()
  }, [])

  // Mouse shows a sticker on hover. Touch and pen have no hover, so a tap shows it for STICKER.tapHold ms; tapping the same letter again hides it
  const handleOpen = (event: PointerEvent<HTMLSpanElement>, hotspot: HotspotType) => {
    const isHover = event.type === 'pointerenter'

    if ((event.pointerType === 'mouse') !== isHover) return

    const wrapper = wrapperRef.current

    if (!wrapper) return

    window.clearTimeout(tapTimer.current)

    if (!isHover && active === hotspot.id) {
      setAnchor(null)

      return
    }

    if (!isHover) tapTimer.current = window.setTimeout(() => setAnchor(null), STICKER.tapHold)

    const box = wrapper.getBoundingClientRect()
    const rect = event.currentTarget.getBoundingClientRect()
    const size = parseFloat(getComputedStyle(event.currentTarget).fontSize)

    // The inline box is taller than the capitals; trim it to the cap height around the letter's middle
    const middle = rect.top + rect.height / 2 - box.top

    const next = {
      ...hotspot,
      x: rect.left + rect.width / 2 - box.left,
      top: middle - size * 0.36,
      bottom: middle + size * 0.36
    }

    setAnchor(next)
    setShown(next)
  }

  const handleClose = (event: PointerEvent<HTMLSpanElement>, id: string) => {
    if (event.pointerType === 'mouse') setAnchor(current => (current?.id === id ? null : current))
  }

  const handleLeaveAll = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' || event.type === 'pointercancel') setAnchor(null)
  }

  const half = { active, onOpen: handleOpen, onClose: handleClose }

  return (
    <div ref={wrapperRef} onPointerLeave={handleLeaveAll} onPointerCancel={handleLeaveAll} className='relative'>
      <h1
        className={cn(
          'text-foreground text-center text-[length:var(--up-size,min(calc((100cqi_-_2*var(--up-inset))/var(--up-fit)),13rem))] font-black tracking-[-0.03em] whitespace-nowrap uppercase font-stretch-62% [word-spacing:0.08em]',
          DISPLAY,
          'leading-[0.84]'
        )}
      >
        <span className='sr-only'>{lines.map(parts => parts.join(' ')).join(' ')}</span>

        <span aria-hidden className='block overflow-clip pb-[0.06em]'>
          <Half text={lines[0][0]} line={0} part={0} {...half} />{' '}
          <Half text={lines[0][1]} line={0} part={1} {...half} />
        </span>

        <span
          aria-hidden
          className='bg-primary text-primary-foreground mt-[0.04em] inline-block px-[0.17em] pt-[0.07em] align-top'
        >
          <span className='block overflow-clip pb-[0.06em]'>
            <Half text={lines[1][0]} line={1} part={0} {...half} />{' '}
            <Half text={lines[1][1]} line={1} part={1} {...half} />
          </span>
        </span>
      </h1>

      {shown && (
        <StickerPop
          key={shown.id}
          anchor={shown}
          leaving={!anchor}
          onGone={() => setShown(null)}
          wrapperRef={wrapperRef}
        />
      )}
    </div>
  )
}

const HeroSection = () => {
  return (
    <>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-54-fallback-faces' precedence='default'>
        {fallbackFaces}
      </style>
      <style href='hero-section-54-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>

      <main>
        <section className='relative flex h-[calc(100dvh_-_var(--up-nav,77px))] flex-col items-center justify-center py-[clamp(1rem,5dvh,3rem)] text-center'>
          <div aria-hidden className={cn(COLUMNS, INSET)} />
          <div aria-hidden className={GRAIN} />

          <p
            data-up-inset
            className={cn(
              'relative flex items-center gap-3 text-[12px] font-medium tracking-[0.24em] uppercase sm:text-[14px]',
              INSET,
              MONO
            )}
          >
            <UproarBurst className='text-primary size-4 animate-[up-spin_8s_linear_infinite] motion-reduce:animate-none sm:size-[18px]' />
            {COPY.eyebrow}
          </p>

          <div
            data-up-stage
            className='@container relative z-50 w-full py-[clamp(1rem,3.5dvh,2.25rem)] [--up-fit:8.9] max-[639px]:[&:not([data-stacked])]:[--up-fit:4.8]'
          >
            <HeroHeadline lines={COPY.lines} />
          </div>

          <div data-up-inset className={cn('relative flex w-full flex-col items-center', INSET)}>
            <div>
              <p className='text-foreground/75 max-w-[41rem] text-[16px] leading-normal text-balance sm:text-[19px] lg:text-[21px]'>
                {COPY.subtext}
              </p>
            </div>

            <div className='mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 sm:mt-7'>
              <RollButton href='#' label={COPY.primary} className='h-12 px-7! text-[16px] sm:h-14 sm:text-[18px]' />
              <Button
                variant='ghost'
                size='sm'
                nativeButton={false}
                render={<a href='#' />}
                className={cn(
                  BARE,
                  FOCUS,
                  'text-foreground [&:hover]:text-foreground after:bg-primary relative flex h-12 items-center text-[16px] font-medium after:absolute after:inset-x-0 after:bottom-[0.55em] after:h-[3px] after:origin-right hover:after:animate-[up-redraw_620ms_cubic-bezier(0.65,0,0.35,1)] focus-visible:after:animate-[up-redraw_620ms_cubic-bezier(0.65,0,0.35,1)] motion-reduce:after:animate-none! sm:h-14 sm:text-[19px]',
                  'leading-[1.5]'
                )}
              >
                {COPY.secondary}
              </Button>
            </div>

            <div className='mt-6 w-full max-w-md sm:mt-9 md:w-3/5 md:max-w-none'>
              <dl className='grid grid-cols-3'>
                {STATS.map(stat => (
                  <div key={stat.value} className='flex min-w-0 flex-col-reverse items-center px-2'>
                    <dt className='text-muted-foreground mt-2 text-[10px] leading-[1.6] tracking-[0.1em] uppercase sm:text-[13px] sm:tracking-[0.16em]'>
                      {stat.label[0]}
                      <br />
                      {stat.label[1]}
                    </dt>
                    <dd
                      className={cn(
                        'text-[30px] font-black tracking-[-0.01em] font-stretch-62% sm:text-[42px]',
                        DISPLAY,
                        'leading-none'
                      )}
                    >
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}

export default HeroSection
