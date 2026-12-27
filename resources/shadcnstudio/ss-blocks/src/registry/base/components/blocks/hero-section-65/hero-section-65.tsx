'use client'

import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent } from 'react'

import { flushSync } from 'react-dom'

import { AnimatePresence, motion, MotionConfig, useInView, useMotionValue, useSpring, useTransform } from 'motion/react'
import { useTheme } from 'next-themes'
import { useMedia } from 'react-use'

import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'

import { EcgCanvas, PowderCanvas } from '@/components/shadcn-studio/blocks/hero-section-65/canvases'
import Navbar from '@/components/shadcn-studio/blocks/hero-section-65/header'
import {
  InlineStickers,
  ProductCards,
  RoundSticker,
  StickerDrops
} from '@/components/shadcn-studio/blocks/hero-section-65/widgets'
import type { DropType } from '@/components/shadcn-studio/blocks/hero-section-65/widgets'

import {
  AUTOPLAY,
  BRAND,
  BUTTON_BASE,
  BUTTON_DARK,
  BUTTON_LIGHT,
  CAROUSEL,
  COPY,
  EASE,
  FACTS,
  FLAVOURS,
  FOCUS,
  FONTS_URL,
  GLOW,
  HEART,
  KEYFRAMES,
  MONO,
  MOTION,
  RISE,
  SANS,
  TRAINING_WORDS,
  ZONES
} from '@/components/shadcn-studio/blocks/hero-section-65/data'

// TypeScript 5.5's DOM types don't include the View Transitions API
type ViewTransitionDocumentType = Document & {
  startViewTransition?: (update: () => void) => unknown
}

const SPRING = { stiffness: 60, damping: 18, mass: 0.8 }
const GLOW_SPRING = { stiffness: 14, damping: 12, mass: 1.2 }
const EASE_SWAP = [0.65, 0, 0.35, 1] as const
const MAX_DROPS = 8

const LINE = '-mb-[0.14em] block overflow-hidden px-[0.1em] pt-[0.04em] pb-[0.16em]'

const LINE_IN =
  'inline-flex items-center gap-[0.22em] motion-safe:animate-[sl-line_0.95s_cubic-bezier(0.2,0.8,0.2,1)_var(--sl-delay,0s)_both]'

const delay = (seconds: number) => ({ '--sl-delay': `${seconds}s` }) as CSSProperties

const LABEL = `m-0 flex items-center gap-2 text-[10px] tracking-[0.14em] text-muted-foreground uppercase ${MONO}`

const AmbientGlow = ({ flavour }: { flavour: number }) => (
  <div
    aria-hidden
    className='pointer-events-none absolute top-[calc(var(--sl-ecg-y,60%)+80px)] left-1/2 -z-10 aspect-[1.3] w-[min(72vw,900px)] -translate-x-1/2 -translate-y-1/2'
    style={{ '--sl-glow-fade': `${GLOW.fade}s`, '--sl-glow-drift': `${GLOW.drift}s` } as CSSProperties}
  >
    {FLAVOURS.map((item, index) => (
      <span
        key={item.id}
        className={cn(
          'absolute inset-0 opacity-0 transition-opacity duration-(--sl-glow-fade) ease-[ease]',
          index === flavour && 'opacity-100'
        )}
        style={{ '--sl-glow-color': item.color } as CSSProperties}
      >
        <span className='absolute inset-x-[18%] inset-y-[12%] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--sl-glow-color)_42%,transparent),color-mix(in_srgb,var(--sl-glow-color)_12%,transparent)_60%,transparent)] group-data-[active=false]/sl:[animation-play-state:paused] motion-safe:animate-[sl-drift-a_var(--sl-glow-drift,16s)_ease-in-out_infinite_alternate]' />
        <span className='absolute top-0 right-[34%] bottom-[30%] left-[4%] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--sl-glow-color)_22%,#ffffff_18%),transparent)] group-data-[active=false]/sl:[animation-play-state:paused] motion-safe:animate-[sl-drift-b_calc(var(--sl-glow-drift,16s)*1.3)_ease-in-out_infinite_alternate]' />
      </span>
    ))}
  </div>
)

const VitalsReadout = ({ bpm, showHint }: { bpm: number; showHint: boolean }) => {
  const zone = ZONES.find(item => bpm < item.below) ?? ZONES[ZONES.length - 1]

  return (
    <div>
      <p className={LABEL}>
        <span
          aria-hidden
          className='size-[7px] rounded-full bg-(color:--sl-pulse) transition-colors duration-500 group-data-[active=false]/sl:[animation-play-state:paused] motion-safe:animate-[sl-beat_1s_ease-out_infinite]'
        />
        {COPY.heartRate}
      </p>
      <p className='mt-2 flex items-baseline gap-1.5'>
        <span className='text-[56px] leading-[0.9] font-normal tracking-[-0.05em] tabular-nums'>{bpm}</span>
        <span className='text-[13px] font-medium'>BPM</span>
      </p>
      <p className='mt-2 grid overflow-hidden text-[13px] font-medium'>
        <AnimatePresence initial={false}>
          <motion.span
            key={zone.label}
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            exit={{ y: '-100%', opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className='[grid-area:1/1]'
          >
            {zone.label}
          </motion.span>
        </AnimatePresence>
      </p>
      {showHint && <p className={cn(LABEL, 'mt-3.5 [@media(hover:none)]:hidden')}>↔ {COPY.heartHint}</p>}
    </div>
  )
}

const PLATES = [
  {
    height: 'h-4',
    color: 'bg-(color:--sl-plate-c)',
    transition: '[transition:translate_0.55s_cubic-bezier(0.34,1.56,0.64,1)_0.14s,opacity_0.2s_ease_0.14s]'
  },
  {
    height: 'h-[25px]',
    color: 'bg-(color:--sl-plate-b)',
    transition: '[transition:translate_0.55s_cubic-bezier(0.34,1.56,0.64,1)_0.07s,opacity_0.2s_ease_0.07s]'
  },
  {
    height: 'h-[34px]',
    color: 'bg-(color:--sl-plate-a)',
    transition: '[transition:translate_0.55s_cubic-bezier(0.34,1.56,0.64,1)_0s,opacity_0.2s_ease_0s]'
  }
] as const

const Sleeve = ({ side }: { side: 'start' | 'end' }) => (
  <span
    aria-hidden
    className={cn(
      "absolute inset-y-0 flex w-[46px] items-center gap-0.5 before:absolute before:top-1/2 before:-mt-[1.5px] before:h-[3px] before:w-[26px] before:rounded-[2px] before:bg-current before:opacity-[0.28] before:content-['']",
      side === 'start'
        ? 'left-0 justify-end pr-2.5 before:right-1.5'
        : 'right-0 flex-row-reverse justify-end pl-2.5 before:left-1.5'
    )}
  >
    {PLATES.map(plate => (
      <i
        key={plate.height}
        className={cn(
          'relative w-[5px] rounded-[2px] opacity-0',
          plate.height,
          plate.color,
          plate.transition,
          side === 'start' ? '-translate-x-10' : 'translate-x-10',
          'group-hover/load:translate-x-0 group-hover/load:opacity-100 group-focus-visible/load:translate-x-0 group-focus-visible/load:opacity-100 motion-reduce:[transition-duration:0.01s]'
        )}
      />
    ))}
  </span>
)

type LoadButtonProps = {
  href: string
  label: string
  hoverLabel: string
  plates: readonly [string, string, string]
  isLight?: boolean
}

const LoadButton = ({ href, label, hoverLabel, plates, isLight = false }: LoadButtonProps) => (
  <Button
    variant='ghost'
    nativeButton={false}
    render={<a href={href} />}
    className={cn(
      BUTTON_BASE,
      'group/load relative inline-grid h-[52px] place-items-center overflow-hidden rounded-[12px] px-[46px]! text-[14.5px] font-semibold transition-[scale] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97]',
      isLight
        ? cn(
            BUTTON_LIGHT,
            'shadow-[0_0_0_1px_var(--sl-line),0_10px_24px_-16px_rgb(31_21_16/0.45)] hover:bg-(color:--sl-surface)'
          )
        : cn(
            BUTTON_DARK,
            'hover:bg-primary shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_12px_26px_-14px_rgb(58_29_20/0.7)]'
          ),
      'leading-[1.5]'
    )}
    style={{ '--sl-plate-a': plates[0], '--sl-plate-b': plates[1], '--sl-plate-c': plates[2] } as CSSProperties}
  >
    <Sleeve side='start' />
    <span className='block h-5 overflow-hidden leading-5'>
      <span className='grid justify-items-center transition-[translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/load:-translate-y-5 group-focus-visible/load:-translate-y-5 motion-reduce:duration-[0.01s]'>
        <span className='whitespace-nowrap'>{label}</span>
        <span
          aria-hidden
          className={cn('whitespace-nowrap', isLight ? 'text-foreground' : 'text-(color:--sl-plate-a)')}
        >
          {hoverLabel}
        </span>
      </span>
    </span>
    <Sleeve side='end' />
  </Button>
)

const CREAM = '#fbf4ec'

const HeroButtons = ({ flavour }: { flavour: number }) => {
  const color = FLAVOURS[flavour].color
  const others = FLAVOURS.filter((_, index) => index !== flavour).map(item => item.color)

  return (
    <div className='flex flex-wrap items-center justify-center gap-2.5'>
      <LoadButton
        href={COPY.primary.href}
        label={COPY.primary.label}
        hoverLabel={COPY.primary.hover}
        plates={[color, CREAM, color]}
      />
      <LoadButton
        href={COPY.secondary.href}
        label={COPY.secondary.label}
        hoverLabel={COPY.secondary.hover}
        plates={[others[0], others[1], others[2]]}
        isLight
      />
    </div>
  )
}

const placeFor = (offset: number, count: number) => {
  if (offset === 0) return { x: '0%', y: '0%', scale: 1, opacity: 1, zIndex: 3 }
  if (offset === 1)
    return { x: `${CAROUSEL.spread}%`, y: `${-CAROUSEL.lift}%`, scale: CAROUSEL.side, opacity: 1, zIndex: 2 }

  if (offset === count - 1) {
    return { x: `${-CAROUSEL.spread}%`, y: `${-CAROUSEL.lift}%`, scale: CAROUSEL.side, opacity: 1, zIndex: 2 }
  }

  return { x: '0%', y: `${-CAROUSEL.lift * 2}%`, scale: CAROUSEL.side * 0.7, opacity: 0, zIndex: 1 }
}

type CarouselProps = {
  flavour: number
  reduceMotion: boolean
  onPick: (index: number) => void
}

const FlavourCarousel = ({ flavour, reduceMotion, onPick }: CarouselProps) => (
  <div className='absolute inset-0'>
    {FLAVOURS.map((item, index) => {
      const offset = (index - flavour + FLAVOURS.length) % FLAVOURS.length
      const { zIndex, ...place } = placeFor(offset, FLAVOURS.length)
      const isCurrent = offset === 0

      return (
        <motion.button
          key={item.id}
          type='button'
          tabIndex={offset === 2 ? -1 : 0}
          aria-hidden={offset === 2}
          aria-label={isCurrent ? `${item.name}, shown` : `Show ${item.name}`}
          aria-pressed={isCurrent}
          onClick={() => onPick(index)}
          className={cn(
            'group/tub absolute inset-0 mx-auto aspect-[1122/1402] h-full w-auto origin-bottom cursor-pointer rounded-[24px]',
            FOCUS,
            index !== 0 && 'motion-safe:animate-[sl-side-in_0.9s_cubic-bezier(0.22,1,0.36,1)_0.7s_backwards]'
          )}
          style={{ zIndex }}
          initial={false}
          animate={place}
          transition={{ duration: reduceMotion ? 0 : CAROUSEL.duration, ease: EASE_SWAP }}
        >
          <img
            src={item.image}
            alt={`${BRAND.name} ${BRAND.product}, ${item.name}`}
            width={1122}
            height={1402}
            fetchPriority={index === 0 ? 'high' : 'auto'}
            loading={index === 0 ? 'eager' : 'lazy'}
            decoding='async'
            draggable={false}
            className='block size-full drop-shadow-[0_30px_40px_rgb(31_21_16/0.28)] transition-[translate] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] select-none group-hover/tub:-translate-y-2.5'
          />
        </motion.button>
      )
    })}
  </div>
)

const HeroSection = () => {
  const [flavour, setFlavour] = useState(0)
  const [kick, setKick] = useState(0)
  const [bpm, setBpm] = useState(HEART.rest)
  const [isPicked, setIsPicked] = useState(false)
  const [isHeld, setIsHeld] = useState(false)
  const [drops, setDrops] = useState<DropType[]>([])

  const sectionRef = useRef<HTMLElement>(null)
  const remainingRef = useRef(AUTOPLAY.hold * 1000)
  const tubRef = useRef<HTMLDivElement>(null)
  const dropIdRef = useRef(0)

  const isActive = useInView(sectionRef)
  const reduceMotion = useMedia('(prefers-reduced-motion: reduce)', false)
  const { resolvedTheme, setTheme } = useTheme()
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const springX = useSpring(pointerX, SPRING)
  const springY = useSpring(pointerY, SPRING)

  const tubX = useTransform(springX, value => value * MOTION.depth * 0.5)
  const tubY = useTransform(springY, value => value * MOTION.depth * 0.25)
  const frontX = useTransform(springX, value => value * MOTION.depth)
  const frontY = useTransform(springY, value => value * MOTION.depth * 0.5)

  const glowSpringX = useSpring(pointerX, GLOW_SPRING)
  const glowSpringY = useSpring(pointerY, GLOW_SPRING)
  const glowX = useTransform(glowSpringX, value => value * MOTION.glowFollow)
  const glowY = useTransform(glowSpringY, value => value * MOTION.glowFollow * 0.55)

  const current = FLAVOURS[flavour]
  const word = TRAINING_WORDS[flavour % TRAINING_WORDS.length]
  const isAutoplay = !isPicked && !reduceMotion

  const slot = {
    initial: { y: '100%', opacity: 0 },
    animate: { y: '0%', opacity: 1 },
    exit: { y: '-100%', opacity: 0 },
    transition: { duration: reduceMotion ? 0 : 0.55, ease: EASE }
  }

  useEffect(() => {
    if (reduceMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const handleMove = (event: PointerEvent) => {
      pointerX.set((event.clientX / window.innerWidth) * 2 - 1)
      pointerY.set((event.clientY / window.innerHeight) * 2 - 1)
    }

    const handleLeave = () => {
      pointerX.set(0)
      pointerY.set(0)
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', handleLeave)

    return () => {
      window.removeEventListener('pointermove', handleMove)
      document.documentElement.removeEventListener('pointerleave', handleLeave)
    }
  }, [reduceMotion, pointerX, pointerY])

  useEffect(() => {
    if (!isActive) return

    for (const item of FLAVOURS) {
      const image = new Image()

      image.src = item.image
    }
  }, [isActive])

  useEffect(() => {
    if (!isActive || !isAutoplay || isHeld) return

    const started = performance.now()
    let hasFired = false

    const timer = window.setTimeout(() => {
      hasFired = true
      remainingRef.current = AUTOPLAY.hold * 1000
      setFlavour(index => (index + 1) % FLAVOURS.length)
      setKick(count => count + 1)
    }, remainingRef.current)

    return () => {
      window.clearTimeout(timer)

      if (!hasFired) remainingRef.current = Math.max(0, remainingRef.current - (performance.now() - started))
    }
  }, [isActive, isAutoplay, isHeld, flavour])

  const handlePick = (index: number) => {
    setIsPicked(true)

    setFlavour(index === flavour ? (index + 1) % FLAVOURS.length : index)

    setKick(count => count + 1)
  }

  const handlePanelClick = (event: MouseEvent<HTMLDivElement>) => {
    if (reduceMotion || (event.target as HTMLElement).closest('a, button')) return

    const box = event.currentTarget.getBoundingClientRect()
    const id = ++dropIdRef.current
    const drop = { id, x: event.clientX - box.left, y: event.clientY - box.top, tilt: ((id * 37) % 30) - 15 }

    setDrops(list => [...list.slice(-(MAX_DROPS - 1)), drop])
    setKick(count => count + 1)
  }

  const handleDropDone = (id: number) => {
    setDrops(list => list.filter(drop => drop.id !== id))
  }

  const handleTheme = () => {
    const next = resolvedTheme === 'dark' ? 'light' : 'dark'

    const viewDocument = document as ViewTransitionDocumentType

    if (reduceMotion || !viewDocument.startViewTransition) {
      setTheme(next)

      return
    }

    viewDocument.startViewTransition(() => flushSync(() => setTheme(next)))
  }

  return (
    <MotionConfig reducedMotion='user'>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-65-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>
      <div
        id='sl-top'
        className={cn(
          'bg-background text-foreground relative min-h-dvh w-full antialiased [--sl-pad:10px] sm:[--sl-pad:14px] [&_:is(a,button)]:touch-manipulation [&_:is(a,button)]:[-webkit-tap-highlight-color:transparent]',
          SANS
        )}
      >
        <Navbar onTheme={handleTheme} />
        <main>
          <section
            ref={sectionRef}
            id='sl-main'
            aria-labelledby='sl-title'
            data-active={isActive}
            className='group/sl p-(--sl-pad)'
            style={{ '--sl-pulse': current.color } as CSSProperties}
          >
            <div
              className='relative isolate flex min-h-[calc(100svh_-_var(--sl-pad)*2)] flex-col overflow-hidden rounded-[18px] bg-(color:--sl-panel)'
              onClick={handlePanelClick}
            >
              <div
                aria-hidden
                className='pointer-events-none absolute inset-0 -z-20 bg-[linear-gradient(var(--sl-grid-a)_1px,transparent_1px),linear-gradient(90deg,var(--sl-grid-a)_1px,transparent_1px),linear-gradient(var(--sl-grid-b)_1px,transparent_1px),linear-gradient(90deg,var(--sl-grid-b)_1px,transparent_1px)] [mask-image:radial-gradient(75%_70%_at_50%_62%,#000_30%,transparent_100%)] bg-size-[60px_60px,60px_60px,12px_12px,12px_12px] bg-center [-webkit-mask-image:radial-gradient(75%_70%_at_50%_62%,#000_30%,transparent_100%)]'
              />
              <motion.div
                aria-hidden
                className='pointer-events-none absolute inset-0 -z-10'
                style={{ x: glowX, y: glowY }}
              >
                <AmbientGlow flavour={flavour} />
              </motion.div>
              <PowderCanvas color={current.color} active={isActive} reduceMotion={reduceMotion} />
              <EcgCanvas
                color={current.color}
                active={isActive}
                reduceMotion={reduceMotion}
                kick={kick}
                anchorRef={tubRef}
                onBpm={setBpm}
              />

              <ul
                aria-label='In every scoop'
                className='hidden lg:pointer-events-none lg:absolute lg:inset-0 lg:z-0 lg:m-0 lg:block lg:list-none lg:p-0'
              >
                {FACTS.map((fact, index) => (
                  <li
                    key={fact.label}
                    className={cn(
                      "text-muted-foreground absolute top-[calc(var(--sl-ecg-y,62%)_-_92px)] -translate-x-1/2 rounded-[7px] border border-(color:--sl-line) bg-(color:--sl-panel) px-2.5 py-1.5 text-[10px] tracking-[0.14em] whitespace-nowrap after:absolute after:top-full after:left-1/2 after:h-[34px] after:border-l after:border-dashed after:border-(color:--sl-line) after:content-[''] motion-safe:animate-[sl-fact_0.6s_cubic-bezier(0.22,1,0.36,1)_var(--sl-delay,0s)_backwards]",
                      MONO
                    )}
                    style={{ left: `${fact.x}%`, ...delay(0.9 + index * 0.08) }}
                  >
                    {fact.label}
                  </li>
                ))}
              </ul>

              <motion.div
                className='hidden motion-safe:animate-[sl-rise-left_0.8s_cubic-bezier(0.22,1,0.36,1)_var(--sl-delay,0s)_both] lg:absolute lg:top-[clamp(104px,15vh,140px)] lg:left-7 lg:z-3 lg:block'
                style={{ ...delay(0.6), x: frontX, y: frontY }}
              >
                <VitalsReadout bpm={bpm} showHint={!reduceMotion} />
              </motion.div>

              <div className='relative z-2 flex flex-col items-center px-5 pt-[104px] text-center lg:pt-[clamp(96px,13vh,132px)]'>
                <p
                  className={cn('m-0 inline-flex items-center gap-2 text-[12.5px] font-medium', RISE)}
                  style={delay(0.05)}
                >
                  <span
                    aria-hidden
                    className='size-3.5 rounded-[3px] bg-(color:--sl-pulse) transition-colors duration-500'
                  />
                  <span className='grid overflow-hidden'>
                    <AnimatePresence initial={false}>
                      <motion.span key={current.id} {...slot} className='whitespace-nowrap [grid-area:1/1]'>
                        {current.name}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </p>

                <h1
                  id='sl-title'
                  aria-label={`${COPY.headline.strong} every ${word}.`}
                  className={cn(
                    'mt-[18px] flex flex-col items-center text-[length:clamp(2.7rem,11vw,4.75rem)] font-medium tracking-[-0.045em] lg:text-[length:min(5.4vw,9vh,5.25rem)]',
                    SANS,
                    'leading-[0.98]'
                  )}
                >
                  <span aria-hidden className={LINE}>
                    <span className={LINE_IN} style={delay(0.12)}>
                      {COPY.headline.strong} <InlineStickers />
                    </span>
                  </span>
                  <span aria-hidden className={LINE}>
                    <span className={LINE_IN} style={delay(0.22)}>
                      <span className='text-muted-foreground'>{COPY.headline.muted} </span>
                      <span className='-mb-[0.16em] inline-grid overflow-hidden pb-[0.16em]'>
                        <AnimatePresence initial={false}>
                          <motion.span key={word} {...slot} className='[grid-area:1/1]'>
                            {word}.
                          </motion.span>
                        </AnimatePresence>
                      </span>
                    </span>
                  </span>
                </h1>

                <p
                  className={cn('text-muted-foreground mt-4 max-w-[25rem] text-[15px] font-medium', RISE)}
                  style={delay(0.34)}
                >
                  {COPY.sub}
                </p>
                <div className={cn('mt-6', RISE)} style={delay(0.42)}>
                  <HeroButtons flavour={flavour} />
                </div>
              </div>

              <motion.div
                ref={tubRef}
                className='relative z-1 mt-7 -mb-[6svh] h-[52svh] min-h-[320px] motion-safe:animate-[sl-tub-in_1.1s_cubic-bezier(0.22,1,0.36,1)_0.15s_both] lg:absolute lg:inset-x-0 lg:-bottom-[7%] lg:m-0 lg:h-[52%] lg:min-h-0'
                style={{ x: tubX, y: tubY }}
                onPointerEnter={() => setIsHeld(true)}
                onPointerLeave={() => setIsHeld(false)}
              >
                <FlavourCarousel flavour={flavour} reduceMotion={reduceMotion} onPick={handlePick} />
              </motion.div>

              <motion.div
                className='hidden lg:absolute lg:top-[clamp(96px,13vh,128px)] lg:right-10 lg:z-3 lg:block'
                style={{ x: frontX, y: frontY }}
              >
                <RoundSticker />
              </motion.div>

              <p className='sr-only' aria-live='polite'>
                {current.name}
              </p>

              <div
                className={cn(
                  'relative z-2 px-5 pt-9 lg:absolute lg:bottom-7 lg:left-7 lg:max-w-[24%] lg:p-0 xl:max-w-[27%]',
                  RISE
                )}
                style={delay(0.55)}
              >
                <AnimatePresence mode='wait' initial={false}>
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: reduceMotion ? 0 : 0.4, ease: EASE }}
                  >
                    <p className={cn('text-muted-foreground m-0 mb-2.5 text-[10px] tracking-[0.12em] uppercase', MONO)}>
                      / {current.name} · {String(flavour + 1).padStart(2, '0')}
                    </p>
                    <p className='m-0 max-w-[26rem] text-[22px] leading-[1.12] font-medium tracking-[-0.03em] lg:text-[length:clamp(20px,1.8vw,27px)]'>
                      {current.statement.strong}
                      <span className='text-muted-foreground'>{current.statement.muted}</span>
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <motion.div
                className={cn('relative z-2 px-3 pt-5 pb-3 lg:absolute lg:right-5 lg:bottom-5 lg:p-0', RISE)}
                style={{ ...delay(0.65), x: frontX, y: frontY }}
              >
                <ProductCards flavour={flavour} reduceMotion={reduceMotion} />
              </motion.div>

              <StickerDrops drops={drops} onDone={handleDropDone} />
            </div>
          </section>
        </main>
      </div>
    </MotionConfig>
  )
}

export default HeroSection
