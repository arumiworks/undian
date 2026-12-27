'use client'

import { useEffect, useRef, useState } from 'react'
import type { FocusEvent } from 'react'

import { LazyMotion, MotionConfig, animate, domMax, m, useInView } from 'motion/react'

import { cn } from '@/lib/utils'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  CONTAINER,
  DISPLAY,
  EASE_OUT,
  ENTRANCE,
  FONTS_URL,
  FRAME,
  INSET,
  LISTING,
  MONO_FONT,
  ROOMS,
  SPLASH,
  STYLES,
  TOUR,
  decodeImage,
  delay,
  useReducedMotion
} from '@/components/shadcn-studio/blocks/hero-section-72/data'
import type { RoomType } from '@/components/shadcn-studio/blocks/hero-section-72/data'
import FloorPlan from '@/components/shadcn-studio/blocks/hero-section-72/floor-plan'
import Header from '@/components/shadcn-studio/blocks/hero-section-72/header'
import type { NavigationType } from '@/components/shadcn-studio/blocks/hero-section-72/header'
import { SearchPanel, TitleBlock } from '@/components/shadcn-studio/blocks/hero-section-72/listing'
import type { SearchType } from '@/components/shadcn-studio/blocks/hero-section-72/listing'
import Splash from '@/components/shadcn-studio/blocks/hero-section-72/splash'
import type { SplashPhaseType } from '@/components/shadcn-studio/blocks/hero-section-72/splash'

type HeroDataType = {
  eyebrow: string
  headline: { first: string; before: string; after: string }
  description: string
  search: SearchType
  stats: { value: string; label: string; isStarred?: boolean }[]
}

const RoomGlimpse = ({ room, isReducedMotion }: { room: RoomType; isReducedMotion: boolean }) => {
  const [front, setFront] = useState(room)
  const [back, setBack] = useState(room)

  if (front.id !== room.id) {
    setBack(front)
    setFront(room)
  }

  return (
    <span
      aria-hidden
      className='relative inline-block h-[0.76em] w-[1.1em] translate-y-[0.06em] overflow-hidden rounded-[0.16em] bg-(--lintel-panel) align-baseline sm:w-[1.3em]'
    >
      <img src={back.glimpse} alt='' width={240} height={140} className='absolute inset-0 size-full object-cover' />
      <m.img
        key={front.id}
        src={front.glimpse}
        alt=''
        width={240}
        height={140}
        initial={isReducedMotion ? { opacity: 0 } : { clipPath: 'inset(0% 100% 0% 0%)' }}
        animate={isReducedMotion ? { opacity: 1 } : { clipPath: 'inset(0% 0% 0% 0%)' }}
        transition={{ duration: 0.8, ease: EASE_OUT }}
        className='absolute inset-0 size-full object-cover'
      />
    </span>
  )
}

// The markup holds the final value, so it shows even without a splash
const StatCounter = ({ value, isReady }: { value: string; isReady: boolean }) => {
  const ref = useRef<HTMLSpanElement>(null)
  const isZeroedRef = useRef(false)

  const isInView = useInView(ref, { once: true, amount: 0.6 })

  // Zeroed only while the splash covers the page, so the count never visibly drops from the final number
  useEffect(() => {
    const node = ref.current
    const match = value.match(/^([\d.]+)(.*)$/)
    const isCovered = node?.closest<HTMLElement>('[data-lintel-root]')?.dataset.splash === 'on'

    if (!node || !match || !isCovered || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    isZeroedRef.current = true
    node.textContent = `${(0).toFixed(match[1].split('.')[1]?.length ?? 0)}${match[2]}`
  }, [value])

  useEffect(() => {
    const node = ref.current
    const match = value.match(/^([\d.]+)(.*)$/)

    if (!node || !match || !isInView || !isReady || !isZeroedRef.current) return

    const decimals = match[1].split('.')[1]?.length ?? 0

    const controls = animate(0, parseFloat(match[1]), {
      duration: 1.8,
      ease: EASE_OUT,
      onUpdate: latest => {
        node.textContent = `${latest.toFixed(decimals)}${match[2]}`
      }
    })

    return () => controls.stop()
  }, [isInView, isReady, value])

  return (
    <span ref={ref} className='tabular-nums'>
      {value}
    </span>
  )
}

const NorthArrow = () => (
  <svg viewBox='0 0 24 24' fill='none' aria-hidden className='text-foreground size-6'>
    <circle cx='12' cy='12' r='10.5' stroke='currentColor' strokeWidth='1' />
    <path d='M12 3.5 16 18l-4-2.6L8 18 12 3.5Z' fill='currentColor' />
    <path d='M12 3.5v11.9' stroke='var(--card)' strokeWidth='1' />
  </svg>
)

const Hero = ({ heroData, isSplashDone }: { heroData: HeroDataType; isSplashDone: boolean }) => {
  const [tourIndex, setTourIndex] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [hasFocusInside, setHasFocusInside] = useState(false)
  const [isInView, setIsInView] = useState(true)
  const [isPageVisible, setIsPageVisible] = useState(true)
  const [isIntroDone, setIsIntroDone] = useState(false)

  const stageRef = useRef<HTMLElement>(null)
  const hoverTimer = useRef<number | undefined>(undefined)

  const isReducedMotion = useReducedMotion()

  const isTouring = TOUR.autoplay && !isReducedMotion && selectedId === null
  const isPaused = hoveredId !== null || hasFocusInside || !isInView || !isPageVisible
  const activeId = hoveredId ?? selectedId ?? (isIntroDone ? ROOMS[tourIndex].id : null)
  const room = ROOMS.find(item => item.id === activeId) ?? ROOMS[0]
  const picked = ROOMS.find(item => item.id === selectedId) ?? null

  useEffect(() => {
    if (!isSplashDone) return

    const timer = window.setTimeout(() => setIsIntroDone(true), isReducedMotion ? 0 : TOUR.introDelay)

    return () => window.clearTimeout(timer)
  }, [isReducedMotion, isSplashDone])

  // Each step starts a fresh interval, so a pause always resumes with the room's full time on show
  useEffect(() => {
    if (!isTouring || isPaused || !isIntroDone) return

    const timer = window.setTimeout(() => setTourIndex(index => (index + 1) % ROOMS.length), TOUR.interval)

    return () => window.clearTimeout(timer)
  }, [isTouring, isPaused, isIntroDone, tourIndex])

  useEffect(() => {
    const stage = stageRef.current

    if (!stage) return

    const observer = new IntersectionObserver(([entry]) => setIsInView(entry.isIntersecting), { threshold: 0.25 })
    const handleVisibility = () => setIsPageVisible(document.visibilityState === 'visible')

    handleVisibility()
    observer.observe(stage)
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', handleVisibility)
      window.clearTimeout(hoverTimer.current)
    }
  }, [])

  // Everything in the card that isn't the plan, measured, so the card can be sized to fit the screen at xl
  useEffect(() => {
    const stage = stageRef.current
    const plan = stage?.querySelector<HTMLElement>('[data-lintel-plan]')

    if (!stage || !plan) return

    // Rounded up from exact sizes, so sub-pixel rounding can't nudge the card back and forth between frames
    const measure = () => {
      const card = stage.getBoundingClientRect()
      const drawing = plan.getBoundingClientRect()

      stage.style.setProperty('--lintel-stage-chrome', `${Math.ceil(card.height - drawing.height)}px`)
      stage.style.setProperty('--lintel-stage-side', `${Math.ceil(card.width - drawing.width)}px`)
    }

    const observer = new ResizeObserver(measure)

    observer.observe(stage)
    document.fonts.ready.then(measure)

    return () => observer.disconnect()
  }, [])

  // Decoding every photo ahead of time means a room never opens half drawn
  useEffect(() => {
    const timer = window.setTimeout(
      () =>
        ROOMS.forEach(item => {
          decodeImage(item.image)
          decodeImage(item.glimpse)
        }),
      900
    )

    return () => window.clearTimeout(timer)
  }, [])

  // A room opens only once the pointer rests on it, so sweeping the plan doesn't flash every room
  const handleHover = (id: string | null) => {
    window.clearTimeout(hoverTimer.current)
    hoverTimer.current = window.setTimeout(() => setHoveredId(id), id ? TOUR.hoverDelay : 120)
  }

  const handleSelect = (id: string) => {
    window.clearTimeout(hoverTimer.current)
    setSelectedId(id)
    setHoveredId(null)
  }

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHasFocusInside(false)
  }

  return (
    <section aria-labelledby='lintel-headline' className={cn('pb-(--lintel-gap)', FRAME)}>
      <div
        className={cn(
          'relative isolate flex min-h-[calc(100dvh_-_var(--lintel-nav-space)_-_var(--lintel-gap))] flex-col justify-center overflow-hidden rounded-[28px] bg-(--lintel-panel) [--lintel-pad-y:40px] sm:rounded-[36px] sm:[--lintel-pad-y:56px] lg:[--lintel-pad-y:clamp(20px,4dvh,56px)]',
          INSET
        )}
      >
        <div
          aria-hidden
          className='pointer-events-none absolute inset-0 -z-10 [background-image:linear-gradient(var(--lintel-grid)_1px,transparent_1px),linear-gradient(90deg,var(--lintel-grid)_1px,transparent_1px)] [mask-image:radial-gradient(120%_90%_at_85%_40%,#000_30%,transparent_85%)] bg-size-[28px_28px] [background-position:-1px_-1px]'
        />
        <div
          aria-hidden
          data-lintel-grain
          className='pointer-events-none absolute inset-0 -z-10 opacity-18 mix-blend-multiply'
        />

        <div
          className={cn(
            'grid grid-cols-1 items-center gap-x-10 gap-y-12 py-(--lintel-pad-y) lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] xl:gap-x-16',
            CONTAINER
          )}
        >
          <div className='max-w-[600px]'>
            <p className={cn('text-foreground/65 text-[15px] font-medium', ENTRANCE.rise)}>{heroData.eyebrow}</p>

            <h1
              id='lintel-headline'
              className={cn(
                'text-foreground mt-4 font-[family-name:"Mona_Sans",ui-sans-serif,system-ui,sans-serif] text-[length:clamp(2rem,0.75rem_+_2.9vw,3.55rem)] font-medium tracking-[-0.04em]',
                DISPLAY,
                'leading-[1.02]'
              )}
            >
              {/* Each line rises out of its own mask; the padding keeps descenders inside it */}
              <span className='-mb-[0.12em] block overflow-hidden pb-[0.12em]'>
                <span className={cn('block', ENTRANCE.line)} style={delay(0.1)}>
                  {heroData.headline.first}
                </span>
              </span>
              <span className='-mb-[0.12em] block overflow-hidden pb-[0.12em]'>
                <span className={cn('block', ENTRANCE.line)} style={delay(0.19)}>
                  {heroData.headline.before} <RoomGlimpse room={room} isReducedMotion={isReducedMotion} />{' '}
                  {heroData.headline.after}
                </span>
              </span>
            </h1>

            <p
              style={delay(0.32)}
              className={cn(
                'text-foreground/70 mt-5 max-w-[480px] text-[16px] leading-[1.6] text-pretty sm:text-[17.5px] lg:text-[16px] xl:text-[17.5px]',
                ENTRANCE.rise
              )}
            >
              {heroData.description}
            </p>

            <div style={delay(0.42)} className={cn('relative z-20 mt-7', ENTRANCE.rise)}>
              <SearchPanel search={heroData.search} />
            </div>

            <dl
              style={delay(0.54)}
              className={cn(
                'divide-border border-border mt-7 grid max-w-[520px] grid-cols-3 divide-x border-t pt-4',
                ENTRANCE.rise
              )}
            >
              {heroData.stats.map(stat => (
                <div key={stat.label} className='flex flex-col gap-1 px-4 first:pl-1'>
                  <dt className='text-muted-foreground order-2 text-[13px] leading-snug'>{stat.label}</dt>
                  <dd className='text-foreground order-1 flex items-center gap-1.5 text-[24px] leading-none font-semibold tracking-[-0.03em] sm:text-[28px] sm:leading-none lg:text-[24px] lg:leading-none xl:text-[28px] xl:leading-none'>
                    <StatCounter value={stat.value} isReady={isSplashDone} />
                    {stat.isStarred && (
                      <IconPlaceholder
                        lucide='StarIcon'
                        tabler='IconStar'
                        hugeicons='StarIcon'
                        phosphor='StarIcon'
                        remixicon='RiStarLine'
                        aria-hidden
                        className='fill-primary text-primary size-[0.5em]'
                      />
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* The plan is 3:2, so from xl the card's width comes from the height left on screen for the plan */}
          <figure
            ref={stageRef}
            style={delay(0.25)}
            onFocus={() => setHasFocusInside(true)}
            onBlur={handleBlur}
            className={cn(
              'bg-card border-border @container relative rounded-[20px] border px-4 pt-4 pb-4 shadow-[0_40px_80px_-48px_var(--lintel-shadow)] sm:px-6 sm:pt-5 sm:pb-6 xl:w-[min(100%,max(560px,calc((100dvh_-_var(--lintel-nav-space)_-_var(--lintel-gap)_-_2*var(--lintel-pad-y)_-_var(--lintel-stage-chrome,240px))*1.5_+_var(--lintel-stage-side,90px))))] xl:justify-self-end',
              !SPLASH.enabled && ENTRANCE.card
            )}
          >
            <figcaption className='text-muted-foreground mb-3 flex h-6 items-center justify-between gap-4'>
              <span className='flex items-baseline gap-2'>
                <span className='text-foreground text-[14px] font-semibold'>{LISTING.floor}</span>
                <span className={cn('text-[11px]', MONO_FONT)}>{LISTING.sheet}</span>
              </span>
              <span className={cn('flex items-center gap-3 text-[11px]', MONO_FONT)}>
                <span className='flex items-center gap-2 max-sm:hidden'>
                  <span
                    aria-hidden
                    className='border-foreground block h-[6px] w-14 border [background:linear-gradient(90deg,var(--foreground)_0_25%,transparent_25%_50%,var(--foreground)_50%_75%,transparent_75%)_center/100%_4px_no-repeat]'
                  />
                  {LISTING.scale}
                </span>
                <NorthArrow />
              </span>
            </figcaption>

            <FloorPlan
              activeId={activeId}
              isReducedMotion={isReducedMotion}
              onHover={handleHover}
              onSelect={handleSelect}
            />

            <div className='mt-4'>
              <TitleBlock picked={picked} />
            </div>
          </figure>
        </div>
      </div>
    </section>
  )
}

const HeroSection = ({ navigationData, heroData }: { navigationData: NavigationType; heroData: HeroDataType }) => {
  const [phase, setPhase] = useState<SplashPhaseType>(SPLASH.enabled ? 'on' : 'done')

  const isSplashDone = phase === 'done' || phase === 'late'

  return (
    <>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-72-styles' precedence='default'>
        {STYLES}
      </style>

      <MotionConfig reducedMotion='user'>
        <LazyMotion features={domMax}>
          {/* 'late' keeps 'on', so entrances that already started under the CSS failsafe don't restart */}
          <div
            data-lintel-root
            data-splash={phase === 'done' ? undefined : phase === 'late' ? 'on' : phase}
            className='group/lintel bg-background text-foreground selection:bg-primary selection:text-primary-foreground min-h-dvh w-full overflow-x-clip font-["Mona_Sans",ui-sans-serif,system-ui,sans-serif] leading-[1.5] antialiased [--lintel-gap:12px] [--lintel-nav-space:68px] [text-rendering:auto] motion-reduce:**:animate-none! sm:[--lintel-gap:16px] lg:[--lintel-gap:20px]'
          >
            {!isSplashDone && <Splash brand={navigationData.brand.label} phase={phase} onPhaseChange={setPhase} />}
            <Header navigationData={navigationData} />
            <main>
              <Hero heroData={heroData} isSplashDone={isSplashDone} />
            </main>
          </div>
        </LazyMotion>
      </MotionConfig>
    </>
  )
}

export default HeroSection
