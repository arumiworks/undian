'use client'

import { useEffect, useRef, useState } from 'react'
import type { FocusEvent } from 'react'

import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import { Badge } from '@/components/ui/badge'

import CampaignCanvas from '@/components/shadcn-studio/blocks/hero-section-70/campaign-canvas'
import CampaignComposer from '@/components/shadcn-studio/blocks/hero-section-70/campaign-composer'
import {
  AUTOPLAY,
  BADGE_RESET,
  CAMPAIGNS,
  EASE,
  ENTRANCE,
  FONTS_URL,
  FORMATS,
  FRAME,
  GENERATE,
  HEADLINE,
  KEYFRAMES,
  PREVIEW,
  inDelay,
  useActive
} from '@/components/shadcn-studio/blocks/hero-section-70/data'
import type {
  CampaignId,
  CampaignType,
  FormatId,
  PhaseType
} from '@/components/shadcn-studio/blocks/hero-section-70/data'
import Header, { WipeButton } from '@/components/shadcn-studio/blocks/hero-section-70/header'
import type { NavigationType } from '@/components/shadcn-studio/blocks/hero-section-70/header'

type HeroDataType = {
  badge: { tag: string; label: string }
  title: { leadStart: string; leadEnd: string; tailStart: string; rotatingWords: string[] }
  description: string
  primary: { label: string; href: string }
}

const DRIFT =
  'will-change-transform group-data-[active=false]/hero:[animation-play-state:paused] motion-reduce:animate-none'

// The header measures the two edges that position the colour wash
const WASH_ZONE =
  'left-(--cf-wash-left,0px) [--cf-fade:var(--cf-wash-fade,60%)] [mask-image:linear-gradient(to_right,transparent_0,rgb(0_0_0/0.1)_calc(var(--cf-fade)*0.12),rgb(0_0_0/0.28)_calc(var(--cf-fade)*0.28),rgb(0_0_0/0.5)_calc(var(--cf-fade)*0.45),rgb(0_0_0/0.72)_calc(var(--cf-fade)*0.62),rgb(0_0_0/0.9)_calc(var(--cf-fade)*0.8),black_var(--cf-fade))]'

const BLOBS = [
  {
    orbit: 'animate-[cf-orbit-1_12s_linear_infinite]',
    place:
      'right-[-20%] bottom-[-5%] h-[45%] w-[90%] lg:top-[-18%] lg:right-[-14%] lg:bottom-auto lg:h-[85%] lg:w-[72%]',
    focus: '25% 25%'
  },
  {
    orbit: 'animate-[cf-orbit-2_15s_linear_infinite]',
    place: 'right-[20%] bottom-[-15%] h-[40%] w-[80%] lg:right-[14%] lg:bottom-[-20%] lg:h-[80%] lg:w-[80%]',
    focus: '80% 75%'
  },
  {
    orbit: 'animate-[cf-orbit-3_10s_linear_infinite]',
    place:
      'right-[-10%] bottom-[20%] h-[30%] w-[60%] lg:top-[14%] lg:right-auto lg:bottom-auto lg:left-[-6%] lg:h-[72%] lg:w-[52%]',
    focus: '55% 50%'
  }
]

const HeroBackdrop = ({ campaign }: { campaign: CampaignType }) => {
  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden', ENTRANCE.fade)}>
      <div className={cn('absolute inset-y-0 right-0 overflow-hidden', WASH_ZONE)}>
        {/* The drift sits on a wrapper, so it never animates the same property as the image's cross-fade */}
        {BLOBS.map(blob => (
          <div key={blob.orbit} className={cn('absolute', DRIFT, blob.orbit, blob.place)}>
            <AnimatePresence initial={false}>
              <m.img
                key={campaign.id}
                src={campaign.thumb}
                alt=''
                width={120}
                height={120}
                className='absolute inset-0 size-full rounded-full object-cover opacity-(--cf-ambient-strength) blur-[70px] saturate-[1.2]'
                style={{ objectPosition: blob.focus }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
              />
            </AnimatePresence>
          </div>
        ))}
        <div
          className={cn(
            'absolute top-[-20%] right-[-10%] h-[110%] w-[95%] animate-[cf-drift-a_13s_ease-in-out_infinite_alternate] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--cf-glow-a)_var(--cf-glow-strength),transparent),transparent)]',
            DRIFT
          )}
        />
        <div
          className={cn(
            'absolute bottom-[-40%] left-[-10%] h-[85%] w-[70%] animate-[cf-drift-b_15s_ease-in-out_infinite_alternate] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--cf-glow-b)_var(--cf-glow-strength),transparent),transparent)]',
            DRIFT
          )}
        />
      </div>
      <div data-cf-grain className='absolute inset-0' />
    </div>
  )
}

const InlinePhoto = ({ campaign, className, delay }: { campaign: CampaignType; className: string; delay: number }) => (
  <span
    className={cn('relative inline-block overflow-hidden align-baseline ring-1 ring-black/10', ENTRANCE.pop, className)}
    style={inDelay(delay)}
  >
    <AnimatePresence initial={false}>
      <m.img
        key={campaign.id}
        src={campaign.thumb}
        alt=''
        width={120}
        height={120}
        className='absolute inset-0 size-full object-cover'
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
      />
    </AnimatePresence>
  </span>
)

const FormatStack = ({ campaign }: { campaign: CampaignType }) => (
  <span aria-hidden className='mx-[0.14em] inline-flex translate-y-[0.02em] items-end align-baseline'>
    <InlinePhoto
      campaign={campaign}
      delay={0.62}
      className='ring-background h-[0.72em] w-[0.42em] rounded-[0.1em] ring-[0.05em]'
    />
    <InlinePhoto
      campaign={campaign}
      delay={0.7}
      className='ring-background -ml-[0.12em] size-[0.56em] rounded-[0.1em] ring-[0.05em]'
    />
    <InlinePhoto
      campaign={campaign}
      delay={0.78}
      className='ring-background -ml-[0.12em] h-[0.42em] w-[0.72em] rounded-[0.1em] ring-[0.05em]'
    />
  </span>
)

const RollingWord = ({ words, isActive }: { words: string[]; isActive: boolean }) => {
  const [index, setIndex] = useState(0)

  const isReducedMotion = useReducedMotion()

  const word = isReducedMotion ? words[0] : words[index]

  useEffect(() => {
    if (!isActive || isReducedMotion) return

    const timer = window.setTimeout(() => setIndex(value => (value + 1) % words.length), HEADLINE.wordHold)

    return () => window.clearTimeout(timer)
  }, [isActive, isReducedMotion, index, words.length])

  return (
    <span className='relative -mb-[0.16em] inline-flex overflow-hidden pb-[0.16em] align-bottom'>
      <AnimatePresence mode='popLayout' initial={false}>
        <m.span
          key={word}
          className='inline-block'
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.55, ease: EASE }}
        >
          {word}
        </m.span>
      </AnimatePresence>
    </span>
  )
}

const HeroHeadline = ({ campaign, heroData }: { campaign: CampaignType; heroData: HeroDataType }) => {
  const titleRef = useRef<HTMLHeadingElement>(null)

  const isActive = useActive(titleRef)

  return (
    <>
      <p
        style={inDelay(0.05)}
        className={cn(
          'border-border bg-card/70 flex h-8 w-fit items-center gap-2 rounded-full border pr-3.5 pl-1 text-[13px] font-medium',
          ENTRANCE.rise
        )}
      >
        <Badge
          variant='ghost'
          className={cn(
            BADGE_RESET,
            'grid h-6 place-items-center bg-(--cf-accent) px-2.5 text-[11px] font-semibold text-(--cf-on-accent)',
            'leading-[1.5]'
          )}
        >
          {heroData.badge.tag}
        </Badge>
        {heroData.badge.label}
      </p>

      {/* The padding keeps descenders and photos clear of the line's mask */}
      <h1
        ref={titleRef}
        id='cf-title'
        className='mt-5 font-["Plus_Jakarta_Sans",ui-sans-serif,system-ui,sans-serif] text-[length:clamp(2.1rem,1rem_+_2.5vw,3rem)] leading-[1.16] tracking-[-0.045em]'
      >
        <span className='-mb-[0.14em] block overflow-hidden pb-[0.14em]'>
          <span className={cn('block font-light whitespace-nowrap', ENTRANCE.line)} style={inDelay(0.1)}>
            {heroData.title.leadStart}
            <InlinePhoto
              campaign={campaign}
              delay={0.5}
              className='mx-[0.14em] h-[0.74em] w-[1.34em] translate-y-[0.04em] rounded-full'
            />
            {heroData.title.leadEnd}
          </span>
        </span>
        <span className='-mb-[0.14em] block overflow-hidden pb-[0.14em]'>
          <span className={cn('block font-bold whitespace-nowrap', ENTRANCE.line)} style={inDelay(0.2)}>
            {heroData.title.tailStart}
            <FormatStack campaign={campaign} />
            <span className='sr-only'>{heroData.title.rotatingWords[0]}</span>
            <span aria-hidden>
              <RollingWord words={heroData.title.rotatingWords} isActive={isActive} />
            </span>
          </span>
        </span>
      </h1>
    </>
  )
}

const Hero = ({ heroData }: { heroData: HeroDataType }) => {
  const [campaignId, setCampaignId] = useState<CampaignId>(CAMPAIGNS[0].id)
  const [hasSwitched, setHasSwitched] = useState(false)
  const [channels, setChannels] = useState<FormatId[]>([PREVIEW.format])
  const [phase, setPhase] = useState<PhaseType>('idle')
  const [current, setCurrent] = useState<FormatId | null>(null)
  const [generated, setGenerated] = useState<FormatId[]>([PREVIEW.format])
  const [hovered, setHovered] = useState<FormatId | null>(null)
  const [pinned, setPinned] = useState<FormatId | null>(null)
  const [isAutoplayOn, setIsAutoplayOn] = useState(AUTOPLAY.enabled)
  const [hasGenerated, setHasGenerated] = useState(false)
  const [pointerOn, setPointerOn] = useState({ composer: false, canvas: false })
  const [hasFocusInside, setHasFocusInside] = useState(false)

  const sectionRef = useRef<HTMLElement>(null)
  const timersRef = useRef<number[]>([])
  const requestedRef = useRef<CampaignId>(CAMPAIGNS[0].id)
  const autoplayLeftRef = useRef(AUTOPLAY.hold)
  const isKeyboardRef = useRef(false)

  const isReducedMotion = useReducedMotion()
  const isActive = useActive(sectionRef)

  const campaign = CAMPAIGNS.find(item => item.id === campaignId) ?? CAMPAIGNS[0]

  const preview =
    phase === 'idle' && channels.includes(PREVIEW.format) && generated.includes(PREVIEW.format) ? PREVIEW.format : null

  const focus = pinned ?? hovered ?? preview
  const generatedCount = generated.filter(id => channels.includes(id)).length

  const isAutoplayRunning =
    isAutoplayOn &&
    !isReducedMotion &&
    isActive &&
    !pointerOn.composer &&
    !pointerOn.canvas &&
    !hasFocusInside &&
    pinned === null &&
    phase !== 'generating'

  // Emptied in place, so the unmount cleanup below holds the same array the timers are pushed to
  const clearTimers = () => {
    timersRef.current.forEach(timer => window.clearTimeout(timer))
    timersRef.current.length = 0
  }

  useEffect(() => {
    const timers = timersRef.current

    return () => timers.forEach(timer => window.clearTimeout(timer))
  }, [])

  // The other campaigns' photos load once the page has, so a switch never waits on the network
  useEffect(() => {
    const preload = () => {
      CAMPAIGNS.slice(1).forEach(item => {
        const image = new Image()

        image.src = item.photo
      })
    }

    if (document.readyState === 'complete') {
      const timer = window.setTimeout(preload, 400)

      return () => window.clearTimeout(timer)
    }

    window.addEventListener('load', preload, { once: true })

    return () => window.removeEventListener('load', preload)
  }, [])

  // Focus left behind by a click must not hold the tour, so a pointer press clears the focus pause
  useEffect(() => {
    const handleKeyDown = () => {
      isKeyboardRef.current = true
    }

    const handlePointerDown = () => {
      isKeyboardRef.current = false
      setHasFocusInside(false)
    }

    window.addEventListener('keydown', handleKeyDown, { passive: true })
    window.addEventListener('pointerdown', handlePointerDown, { passive: true })

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [])

  useEffect(() => {
    if (!pinned) return

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPinned(null)
    }

    window.addEventListener('keydown', handleKey)

    return () => window.removeEventListener('keydown', handleKey)
  }, [pinned])

  const runGeneration = () => {
    const queue = FORMATS.filter(format => channels.includes(format.id)).map(format => format.id)

    setHasGenerated(true)
    clearTimers()
    setPinned(null)
    setHovered(null)
    setGenerated([])

    if (isReducedMotion) {
      setCurrent(null)
      setGenerated(queue)
      setPhase('ready')

      return
    }

    setPhase('generating')

    queue.forEach((id, index) => {
      const start = GENERATE.startDelay + index * GENERATE.step

      timersRef.current.push(window.setTimeout(() => setCurrent(id), start))
      timersRef.current.push(window.setTimeout(() => setGenerated(list => [...list, id]), start + GENERATE.cropLead))
    })

    timersRef.current.push(
      window.setTimeout(
        () => {
          setCurrent(null)
          setPhase('ready')
        },
        GENERATE.startDelay + queue.length * GENERATE.step
      )
    )
  }

  const handleReset = () => {
    clearTimers()
    setPhase('idle')
    setCurrent(null)
    setChannels([PREVIEW.format])
    setGenerated([PREVIEW.format])
    setPinned(null)
    setHovered(null)
  }

  // The next photo is decoded before the switch, so the cross-fade never lands on a half-drawn frame
  const switchCampaign = (id: CampaignId) => {
    const next = CAMPAIGNS.find(item => item.id === id)

    if (!next || id === campaignId) return

    requestedRef.current = id

    const image = new Image()

    image.src = next.photo
    image
      .decode()
      .catch(() => undefined)
      .finally(() => {
        if (requestedRef.current !== id) return
        setCampaignId(id)
        setHasSwitched(true)
      })
  }

  // A campaign picked by hand stops the automatic cycle for good: a choice should not be moved on a timer
  const handleSelectCampaign = (id: CampaignId) => {
    setIsAutoplayOn(false)
    switchCampaign(id)
  }

  const handleToggleAutoplay = () => {
    autoplayLeftRef.current = AUTOPLAY.hold
    setIsAutoplayOn(value => !value)
  }

  const handleFocusZone = () => {
    if (isKeyboardRef.current) setHasFocusInside(true)
  }

  const handleBlurZone = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null
    const zones = sectionRef.current?.querySelectorAll('[data-cf-zone]') ?? []

    // Only ever clears, so moving within the studio keeps what the first focus set
    if (next === null || ![...zones].some(zone => zone.contains(next))) setHasFocusInside(false)
  }

  // The cycle keeps the time left in the current step, so a pause resumes where it stopped instead of starting over
  useEffect(() => {
    if (!isAutoplayRunning) return

    const started = performance.now()
    let hasFired = false

    const timer = window.setTimeout(() => {
      hasFired = true
      autoplayLeftRef.current = AUTOPLAY.hold

      const index = CAMPAIGNS.findIndex(item => item.id === campaignId)

      switchCampaign(CAMPAIGNS[(index + 1) % CAMPAIGNS.length].id)
    }, autoplayLeftRef.current)

    return () => {
      window.clearTimeout(timer)

      if (!hasFired) autoplayLeftRef.current = Math.max(0, autoplayLeftRef.current - (performance.now() - started))
    }

    // switchCampaign is rebuilt each render; the cycle restarts only when the campaign or the running state changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAutoplayRunning, campaignId])

  const handleToggleChannel = (id: FormatId) => {
    if (phase === 'generating') return

    const isOn = channels.includes(id)

    if (isOn && channels.length === 1) return

    setChannels(list => (isOn ? list.filter(item => item !== id) : [...list, id]))

    if (!isOn && phase === 'ready') setGenerated(list => (list.includes(id) ? list : [...list, id]))
    if (isOn && pinned === id) setPinned(null)
  }

  const handlePin = (id: FormatId) => {
    setPinned(value => (value === id ? null : id))
  }

  return (
    <section
      ref={sectionRef}
      data-active={isActive}
      aria-labelledby='cf-title'
      className='group/hero relative -mt-(--cf-nav-space,72px) flex min-h-dvh scroll-mt-(--cf-nav-space,72px) items-center overflow-hidden pt-(--cf-nav-space,72px)'
    >
      <HeroBackdrop campaign={campaign} />

      <div
        className={cn(
          FRAME,
          'relative grid grid-cols-1 gap-10 pt-6 pb-12 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:items-stretch lg:gap-20 lg:pt-4 lg:pb-6 xl:grid-cols-[minmax(0,430px)_minmax(0,820px)] xl:justify-between xl:gap-28 lg:[@media(max-height:820px)]:pt-2 lg:[@media(max-height:820px)]:pb-4'
        )}
      >
        <div className='flex min-w-0 flex-col lg:justify-between'>
          <div>
            <HeroHeadline campaign={campaign} heroData={heroData} />

            <p
              className={cn(
                'mt-5 max-w-[28rem] text-[16.5px] leading-[1.55] text-(--cf-subtext) [text-shadow:var(--cf-subtext-shadow)] lg:[@media(max-height:820px)]:mt-4',
                ENTRANCE.slide
              )}
              style={inDelay(0.3)}
            >
              {heroData.description}
            </p>

            <div
              className={cn('mt-7 flex flex-wrap items-center gap-3 lg:[@media(max-height:820px)]:mt-5', ENTRANCE.rise)}
              style={inDelay(0.38)}
            >
              <WipeButton link={heroData.primary} />
            </div>
          </div>

          <div
            data-cf-zone
            className={cn('mt-8 lg:mt-6 lg:[@media(max-height:820px)]:mt-4', ENTRANCE.rise)}
            style={inDelay(0.46)}
            onPointerEnter={() => setPointerOn(value => ({ ...value, composer: true }))}
            onPointerLeave={() => setPointerOn(value => ({ ...value, composer: false }))}
            onFocus={handleFocusZone}
            onBlur={handleBlurZone}
          >
            <CampaignComposer
              campaign={campaign}
              channels={channels}
              phase={phase}
              current={current}
              generatedCount={generatedCount}
              onSelectCampaign={handleSelectCampaign}
              onToggleChannel={handleToggleChannel}
              onHoverChannel={setHovered}
              focus={focus}
              onGenerate={runGeneration}
              autoplay={{ isOn: isAutoplayOn, isRunning: isAutoplayRunning, hold: AUTOPLAY.hold }}
              onToggleAutoplay={handleToggleAutoplay}
              isNudging={!hasGenerated && phase === 'idle'}
            />
          </div>
        </div>

        <div
          data-cf-zone
          data-cf-canvas
          className={cn(
            'min-w-0 lg:ml-auto lg:w-full lg:max-w-[calc((100dvh_-_var(--cf-nav-space,72px)_-_215px)*1.34)]',
            ENTRANCE.canvas
          )}
          style={inDelay(0.15)}
          onPointerEnter={() => setPointerOn(value => ({ ...value, canvas: true }))}
          onPointerLeave={() => setPointerOn(value => ({ ...value, canvas: false }))}
          onFocus={handleFocusZone}
          onBlur={handleBlurZone}
        >
          <CampaignCanvas
            campaign={campaign}
            channels={channels}
            phase={phase}
            current={current}
            generated={generated}
            focus={focus}
            pinned={pinned}
            isFirstCampaign={!hasSwitched}
            onFocusFormat={setHovered}
            onPin={handlePin}
            onToggleChannel={handleToggleChannel}
            onReplay={runGeneration}
            onReset={handleReset}
          />
        </div>
      </div>
    </section>
  )
}

const HeroSection = ({ navigationData, heroData }: { navigationData: NavigationType; heroData: HeroDataType }) => {
  return (
    <>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-70-styles' precedence='default'>
        {KEYFRAMES}
      </style>

      <LazyMotion features={domAnimation}>
        <MotionConfig reducedMotion='user'>
          <div
            id='top'
            className='bg-background text-foreground relative font-["Instrument_Sans",ui-sans-serif,system-ui,sans-serif] leading-[1.5] antialiased transition-[background-color,color] duration-300 [text-rendering:auto] motion-reduce:**:animate-none!'
          >
            <Header navigationData={navigationData} />
            <Hero heroData={heroData} />
          </div>
        </MotionConfig>
      </LazyMotion>
    </>
  )
}

export default HeroSection
