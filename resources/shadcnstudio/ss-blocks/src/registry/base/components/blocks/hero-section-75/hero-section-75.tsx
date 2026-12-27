'use client'

import { useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { SVGProps } from 'react'

import {
  AnimatePresence,
  LazyMotion,
  MotionConfig,
  animate,
  domAnimation,
  m,
  useInView,
  useMotionValue,
  useTransform
} from 'motion/react'

import { cn } from '@/lib/utils'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  EASE,
  FONTS_URL,
  FROST,
  INTRO_MS,
  IntroContext,
  ON_SKY,
  SANS,
  SERIF,
  STYLES,
  buttonClass,
  useActive,
  useReducedMotion
} from '@/components/shadcn-studio/blocks/hero-section-75/data'
import type { ClassType } from '@/components/shadcn-studio/blocks/hero-section-75/data'
import Header from '@/components/shadcn-studio/blocks/hero-section-75/header'
import type { NavigationType } from '@/components/shadcn-studio/blocks/hero-section-75/header'
import JoinModal from '@/components/shadcn-studio/blocks/hero-section-75/join-modal'
import PhotoWheel from '@/components/shadcn-studio/blocks/hero-section-75/photo-wheel'
import RollText from '@/components/shadcn-studio/blocks/hero-section-75/roll-text'

import SolaceLogo, { LOTUS_PETALS } from '@/assets/svg/solace-logo'

export type HeroDataType = {
  eyebrow: string
  headlineTop: string
  headlineLead: string

  // The accent cycles through these, starting with the first
  headlineWords: string[]
  headlineCycleMs: number
  subtext: string
  primary: { label: string; href: string }
  secondary: { label: string; href: string }
  stats: { value: string; label: string }[]
  ribbon: string[]
}

const InstagramIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth={1.8}
    strokeLinecap='round'
    aria-hidden
    {...props}
  >
    <rect x='3' y='3' width='18' height='18' rx='5' />
    <circle cx='12' cy='12' r='4' />
    <circle cx='17.4' cy='6.6' r='0.6' fill='currentColor' stroke='none' />
  </svg>
)

// Every word shares one grid cell, so the box is as wide as the longest and the line never shifts
const CycleWord = ({ words, intervalMs }: { words: string[]; intervalMs: number }) => {
  const [index, setIndex] = useState(0)

  const rootRef = useRef<HTMLSpanElement>(null)

  const isReducedMotion = useReducedMotion()
  const isActive = useActive(rootRef)

  useEffect(() => {
    if (isReducedMotion || !isActive) return

    const timer = setInterval(() => setIndex(i => (i + 1) % words.length), intervalMs)

    return () => clearInterval(timer)
  }, [isReducedMotion, isActive, words.length, intervalMs])

  // The italic leans past its own box, so the clip is padded and each padding taken back with a negative margin
  return (
    <span
      ref={rootRef}
      aria-hidden
      className='-mx-[0.2em] -mb-[0.12em] inline-grid overflow-hidden px-[0.2em] pb-[0.12em] align-bottom'
    >
      {words.map(word => (
        <em key={word} className='invisible col-start-1 row-start-1'>
          {word}
        </em>
      ))}
      <AnimatePresence initial={false}>
        <m.em
          key={index}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className='text-primary col-start-1 row-start-1 text-left'
        >
          {words[index]}
        </m.em>
      </AnimatePresence>
    </span>
  )
}

// Only the leading number climbs ('40+' runs 0+ → 40+); a value without one, like '1:1', just shows
const CountUp = ({ value, delay, isReady }: { value: string; delay: number; isReady: boolean }) => {
  const ref = useRef<HTMLSpanElement>(null)

  const isReducedMotion = useReducedMotion()
  const isInView = useInView(ref, { once: true })
  const count = useMotionValue(0)

  const match = value.match(/^(\d+)(\D*)$/)
  const hasNumber = match !== null
  const target = match ? Number(match[1]) : 0
  const suffix = match?.[2] ?? ''

  const shown = useTransform(count, latest => `${Math.round(latest)}${suffix}`)

  useEffect(() => {
    if (!hasNumber || !isInView || !isReady) return

    if (isReducedMotion) {
      count.set(target)

      return
    }

    const controls = animate(count, target, { duration: 1.6, delay, ease: [0.16, 1, 0.3, 1] })

    return () => controls.stop()
  }, [hasNumber, isInView, isReady, isReducedMotion, count, target, delay])

  return (
    <span ref={ref} aria-label={value} className='inline-grid justify-items-center tabular-nums'>
      {/* The final value holds the width, so the counting digits never nudge the layout */}
      <span aria-hidden className='invisible col-start-1 row-start-1'>
        {value}
      </span>
      {hasNumber ? (
        <m.span aria-hidden className='col-start-1 row-start-1'>
          {shown}
        </m.span>
      ) : (
        <span aria-hidden className='col-start-1 row-start-1'>
          {value}
        </span>
      )}
    </span>
  )
}

const MarqueeBand = ({ words }: { words: string[] }) => {
  const rootRef = useRef<HTMLDivElement>(null)

  const isActive = useActive(rootRef)

  // Laid twice side by side, so sliding by exactly one run loops without a jump
  const run = (isCopy: boolean) => (
    <span aria-hidden={isCopy || undefined} className='flex shrink-0 items-center'>
      {[...words, ...words].map((word, index) => (
        <span key={index} className='flex items-center'>
          <span className='px-5'>{word}</span>
          <span aria-hidden className='text-white/70'>
            ✦
          </span>
        </span>
      ))}
    </span>
  )

  return (
    <div
      ref={rootRef}
      className={cn(
        ON_SKY,
        'relative z-10 mt-auto w-full overflow-hidden bg-(image:--solace-sky) py-3 shadow-[inset_0_1px_0_rgb(255_255_255/0.5)]'
      )}
    >
      <div
        className={cn(
          'flex w-max animate-[solace-marquee_40s_linear_infinite] text-xs font-semibold tracking-[0.22em] uppercase motion-reduce:animate-none',
          !isActive && '[animation-play-state:paused]'
        )}
      >
        {run(false)}
        {run(true)}
      </div>
    </div>
  )
}

// Plays on every load, about 2.4 s to the hero with the lift; a click or a key skips it
const Intro = ({ brand, eyebrow, onDone }: { brand: string; eyebrow: string; onDone: () => void }) => {
  const [isLeaving, setIsLeaving] = useState(false)
  const [isGone, setIsGone] = useState(false)

  const isReducedMotion = useReducedMotion()

  useEffect(() => {
    if (isReducedMotion) {
      onDone()

      return
    }

    const timer = setTimeout(() => setIsLeaving(true), INTRO_MS)
    const handleKey = () => setIsLeaving(true)

    window.addEventListener('keydown', handleKey)

    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', handleKey)
    }
  }, [isReducedMotion, onDone])

  if (isGone || isReducedMotion) return null

  return (
    <m.div
      role='presentation'
      onClick={() => setIsLeaving(true)}
      initial={false}
      animate={isLeaving ? { y: '-130%' } : { y: 0 }}
      transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
      onAnimationStart={() => isLeaving && onDone()}
      onAnimationComplete={() => {
        if (isLeaving) setIsGone(true)
      }}
      className='fixed inset-0 z-50 cursor-pointer'
    >
      {/* The panel travels past the top, so this swelling curve on its lifting edge leaves with it */}
      <m.svg
        aria-hidden
        viewBox='0 0 100 100'
        preserveAspectRatio='none'
        initial={false}
        animate={isLeaving ? { scaleY: [0, 1, 0.55] } : { scaleY: 0 }}
        transition={{ duration: 1.1, ease: 'easeInOut', times: [0, 0.55, 1] }}
        className='text-background absolute top-[calc(100%-1px)] left-0 h-[28vh] w-full origin-top'
      >
        <path d='M0 0H100C100 0 78 100 50 100S0 0 0 0Z' fill='currentColor' />
      </m.svg>

      <div className='bg-background absolute inset-0 grid place-items-center overflow-hidden bg-(image:--solace-backdrop)'>
        <div className='relative flex flex-col items-center text-center'>
          <svg viewBox='0 0 32 32' fill='none' aria-hidden className='text-primary size-24 sm:size-28'>
            {LOTUS_PETALS.map((d, index) => (
              <m.path
                key={d}
                d={d}
                stroke='currentColor'
                strokeWidth={1.1}
                strokeLinejoin='round'
                strokeLinecap='round'
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.1 + (index === 0 ? 0 : 0.25), ease: 'easeInOut' }}
              />
            ))}
          </svg>

          <p
            aria-label={brand}
            className={cn(
              SERIF,
              'text-foreground mt-5 flex overflow-hidden text-[length:clamp(2.75rem,2rem+3vw,4.25rem)] leading-[1.1]'
            )}
          >
            {brand.split('').map((letter, index) => (
              <m.span
                key={index}
                aria-hidden
                initial={{ y: '110%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.55, delay: 0.5 + index * 0.04, ease: EASE }}
                className='inline-block'
              >
                {letter}
              </m.span>
            ))}
          </p>

          <m.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.8, ease: EASE }}
            className='text-muted-foreground mt-3 text-[11px] font-semibold tracking-[0.3em] uppercase'
          >
            {eyebrow}
          </m.p>
        </div>

        <span className='text-muted-foreground/70 absolute bottom-6 text-xs'>Click to skip</span>
      </div>
    </m.div>
  )
}

const Hero = ({ heroData, onJoin }: { heroData: HeroDataType; onJoin: (item: ClassType) => void }) => {
  const sectionRef = useRef<HTMLElement>(null)

  const isReducedMotion = useReducedMotion()
  const isReady = useContext(IntroContext)

  const reveal = (delay: number) => ({
    initial: isReducedMotion ? false : { opacity: 0, y: 18 },
    animate: isReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
    transition: { delay, duration: 0.6, ease: EASE }
  })

  // The headline only rises, never fades: it is painted under the intro from the first frame, so it counts as the LCP
  const rise = (delay: number) => ({
    initial: isReducedMotion ? false : { y: 18 },
    animate: { y: isReady ? 0 : 18 },
    transition: { delay, duration: 0.6, ease: EASE }
  })

  return (
    <section ref={sectionRef} className='relative h-dvh min-h-[600px]'>
      {/* --top counts the floating navbar's height, so the cards and copy start below it */}
      <div className='relative isolate flex h-dvh min-h-[600px] flex-col items-center overflow-clip bg-(image:--solace-backdrop) [--card-h:clamp(92px,26vh_-_64px,124px)] [--card-w:calc(var(--card-h)*0.84)] [--gap:clamp(10px,2vh,56px)] [--r:calc(var(--card-h)*2.78)] [--top:calc(var(--nav-space)+clamp(6px,1.2vh,24px))] md:[--card-h:166px] md:[--gap:clamp(14px,3vh,56px)] md:[--r:520px] lg:[--card-h:clamp(110px,44vh_-_190px,212px)] lg:[--card-w:calc(var(--card-h)*0.85)] lg:[--gap:clamp(18px,10vh_-_45px,56px)] lg:[--r:calc(var(--card-h)*3.4)] lg:[--top:calc(var(--nav-space)+clamp(12px,10vh_-_50px,40px))]'>
        <PhotoWheel onJoin={onJoin} gestureRef={sectionRef} />

        {/* Its top padding lies over the cards, so it lets clicks through to their Join pills */}
        <div className='pointer-events-none relative z-10 flex max-w-2xl flex-col items-center px-5 pt-[calc(var(--top)_+_var(--card-h)_+_var(--gap))] pb-3 text-center *:pointer-events-auto max-lg:mt-auto lg:pb-1'>
          <m.div {...reveal(0.15)}>
            <Badge
              render={<p />}
              className={cn(
                FROST,
                'text-foreground h-auto gap-2 overflow-visible rounded-full border-0 py-1 pr-3.5 pl-1 text-base leading-[1.5] font-normal'
              )}
            >
              <span
                className={cn(ON_SKY, 'grid size-7 shrink-0 place-items-center rounded-full bg-(image:--solace-sky)')}
              >
                <SolaceLogo className='size-4' />
              </span>
              <span className='text-[11px] font-semibold tracking-[0.12em] text-(--solace-clay-deep) uppercase'>
                {heroData.eyebrow}
              </span>
            </Badge>
          </m.div>

          <m.h1
            aria-label={`${heroData.headlineTop} ${heroData.headlineLead} ${heroData.headlineWords[0]}`}
            {...rise(0.22)}
            className={cn(
              SERIF,
              'mt-[clamp(12px,2.2vh,20px)] text-[length:clamp(2.5rem,min(1.4rem+4.2vw,0.6rem+7vh),4.6rem)] leading-[1.02] font-normal tracking-[-0.015em] text-balance'
            )}
          >
            {heroData.headlineTop}
            <br />
            {heroData.headlineLead} <CycleWord words={heroData.headlineWords} intervalMs={heroData.headlineCycleMs} />
          </m.h1>

          <m.p
            {...reveal(0.3)}
            className='text-muted-foreground mt-[clamp(10px,2.2vh,20px)] max-w-md text-[14px] leading-relaxed text-pretty sm:text-[15px] md:text-base'
          >
            {heroData.subtext}
          </m.p>

          <m.div
            {...reveal(0.38)}
            className='mt-[clamp(14px,3.2vh,28px)] flex flex-wrap items-center justify-center gap-2.5 sm:gap-3'
          >
            <Button
              variant='ghost'
              size='sm'
              nativeButton={false}
              render={<a href={heroData.primary.href} />}
              className={buttonClass(
                'group/cta focus-visible:outline-foreground relative isolate flex min-h-11 items-center gap-3 overflow-hidden rounded-full bg-white py-1 pr-1 pl-5 text-[15px] font-semibold text-[#1b2a37] shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_14px_30px_-14px_rgb(38_101_154/0.75)] transition-transform duration-300 hover:-translate-y-0.5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 active:translate-y-0 active:scale-[0.98] sm:min-h-13 sm:py-1.5 sm:pr-1.5 sm:pl-6'
              )}
            >
              {/* A sky circle grows out from behind the arrow until it floods the white pill */}
              <span
                aria-hidden
                className='absolute top-1/2 right-1.5 -z-10 size-10 -translate-y-1/2 scale-0 rounded-full bg-(image:--solace-sky) transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cta:scale-[9]'
              />
              <RollText text={heroData.primary.label} rollClassName='group-hover/cta:-translate-y-full' />
              <span className='relative flex size-9 items-center justify-center overflow-hidden rounded-full bg-(image:--solace-sky) text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.5)] transition-colors duration-300 group-hover/cta:bg-white group-hover/cta:bg-none group-hover/cta:text-(--solace-clay-deep) sm:size-10'>
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                  aria-hidden
                  className='size-4 transition-transform duration-300 ease-out group-hover/cta:translate-x-8'
                />
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                  aria-hidden
                  className='absolute size-4 -translate-x-8 transition-transform duration-300 ease-out group-hover/cta:translate-x-0'
                />
              </span>
            </Button>
            <Button
              variant='ghost'
              size='sm'
              nativeButton={false}
              render={<a href={heroData.secondary.href} />}
              className={buttonClass(
                'group/social text-foreground bg-card/60 ring-border focus-visible:outline-foreground relative isolate flex min-h-11 items-center gap-2.5 overflow-hidden rounded-full px-5 text-[15px] font-semibold shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_18px_40px_-22px_rgb(27_42_55/0.35)] ring-1 transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 active:translate-y-0 active:scale-[0.98] sm:min-h-13 sm:px-6'
              )}
            >
              <span
                aria-hidden
                className='bg-muted absolute inset-0 -z-10 translate-y-full transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/social:translate-y-0'
              />
              <InstagramIcon className='text-primary size-[18px] transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/social:scale-110 group-hover/social:-rotate-12' />
              <RollText text={heroData.secondary.label} rollClassName='group-hover/social:-translate-y-full' />
            </Button>
          </m.div>
        </div>

        {/* The wheel takes every scroll over the hero, so all of it must fit one screen */}
        <m.dl
          {...reveal(0.46)}
          className='relative z-10 mx-4 mt-[clamp(6px,2vh,40px)] mb-[clamp(8px,2vh,18px)] grid w-[calc(100%-32px)] max-w-3xl grid-cols-4 py-1 sm:py-2 md:mt-[clamp(8px,3vh,40px)] lg:mt-[clamp(4px,6vh_-_32px,40px)]'
        >
          {heroData.stats.map((stat, index) => (
            <div
              key={stat.label}
              className={cn(
                'border-border flex flex-col-reverse items-center justify-end gap-1 px-1 text-center',
                index > 0 && 'border-l'
              )}
            >
              <dt className='text-muted-foreground text-[11px] leading-tight text-balance sm:text-[13px]'>
                {stat.label}
              </dt>
              <dd
                className={cn(SERIF, 'text-[length:clamp(1.3rem,min(1rem+1.6vw,0.5rem+3.4vh),2.25rem)] leading-none')}
              >
                <CountUp value={stat.value} delay={0.5 + index * 0.12} isReady={isReady} />
              </dd>
            </div>
          ))}
        </m.dl>

        <MarqueeBand words={heroData.ribbon} />
      </div>
    </section>
  )
}

const HeroSection = ({ navigationData, heroData }: { navigationData: NavigationType; heroData: HeroDataType }) => {
  const [isReady, setIsReady] = useState(false)
  const [joining, setJoining] = useState<ClassType | null>(null)

  const handleIntroDone = useCallback(() => setIsReady(true), [])
  const handleCloseJoin = useCallback(() => setJoining(null), [])

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion='user'>
        <link rel='preconnect' href='https://fonts.googleapis.com' />
        <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
        <link rel='stylesheet' href={FONTS_URL} precedence='default' />
        <style href='hero-section-75-styles' precedence='default'>
          {STYLES}
        </style>
        <div
          data-solace-root
          className={cn(
            SANS,
            'bg-background text-foreground min-h-dvh leading-[1.5] antialiased [--nav-space:64px] [text-rendering:auto] lg:[--nav-space:80px]'
          )}
        >
          <IntroContext.Provider value={isReady}>
            <Header navigationData={navigationData} />
            <Hero heroData={heroData} onJoin={setJoining} />
            <Intro brand={navigationData.brand} eyebrow={heroData.eyebrow} onDone={handleIntroDone} />
          </IntroContext.Provider>
          <JoinModal item={joining} onClose={handleCloseJoin} />
        </div>
      </MotionConfig>
    </LazyMotion>
  )
}

export default HeroSection
