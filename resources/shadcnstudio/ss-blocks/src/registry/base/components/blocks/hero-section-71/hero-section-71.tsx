'use client'

import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m, useInView } from 'motion/react'
import type { Variants } from 'motion/react'

import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { DotField, SignalShader } from '@/components/shadcn-studio/blocks/hero-section-71/backdrop'
import {
  CHIP,
  DISPLAY_FONT,
  EASE_OUT,
  FONTS_URL,
  INTEGRATIONS,
  KEYFRAMES,
  MONO_FONT,
  MONO_LOGO,
  MONO_LOGOS,
  PRESS,
  PRIMARY,
  TIMING,
  WORD,
  buttonClass,
  usePageVisible,
  useReducedMotion
} from '@/components/shadcn-studio/blocks/hero-section-71/data'
import EventFeed from '@/components/shadcn-studio/blocks/hero-section-71/event-feed'
import Header, { SwipeLetters } from '@/components/shadcn-studio/blocks/hero-section-71/header'
import type { NavigationType } from '@/components/shadcn-studio/blocks/hero-section-71/header'
import OrbitField from '@/components/shadcn-studio/blocks/hero-section-71/orbit-field'

import RelayGithubLogo from '@/assets/svg/relay-github-logo'

type LinkType = {
  label: string
  href: string
}

type HeroDataType = {
  github?: LinkType & { stars: string }
  headline: { first: string; lead: string; rotate: string[]; tail: string }
  description: string
  primary: LinkType
  secondary: LinkType
  install: { prefix: string; command: string }
  trustLine: string
  customers: { name: string; icon: ReactNode }[]
}

// Spelled out: a literal non-breaking space is invisible in the source
const NBSP = String.fromCharCode(160)

// Phones have no room for the orbit, so the integrations collapse into one row with this many logos
const STACKED_LOGOS = 6

const delayFor = (index: number) => TIMING.textDelay + index * TIMING.stagger

// data-orbit-avoid makes the orbiting logos fade as they pass behind a row
const Arrive = ({ index, className, children }: { index: number; className?: string; children: ReactNode }) => (
  <m.div
    data-orbit-avoid
    initial={{ opacity: 0, transform: 'translateY(12px)' }}
    animate={{ opacity: 1, transform: 'translateY(0px)' }}
    transition={{ duration: TIMING.text, delay: delayFor(index), ease: EASE_OUT }}
    className={className}
  >
    {children}
  </m.div>
)

// The clip sits on the outer span, so descenders still have room
const RiseLine = ({ index, children }: { index: number; children: ReactNode }) => (
  <span className='block overflow-hidden pb-[0.06em]'>
    <m.span
      initial={{ transform: 'translateY(105%)' }}
      animate={{ transform: 'translateY(0%)' }}
      transition={{ duration: TIMING.text + 0.2, delay: delayFor(index), ease: EASE_OUT }}
      className='block'
    >
      {children}
    </m.span>
  </span>
)

const LETTER: Variants = {
  enter: { transform: 'translateY(65%)', opacity: 0, filter: 'blur(8px)' },
  rest: {
    transform: 'translateY(0%)',
    opacity: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.55, ease: EASE_OUT }
  },
  leave: {
    transform: 'translateY(-65%)',
    opacity: 0,
    filter: 'blur(8px)',
    transition: { duration: 0.32, ease: [0.4, 0, 1, 1] }
  }
}

// Every word sits invisibly in one grid cell, so the slot holds the longest width and the line never shifts
const RotatingWord = ({ words, tail }: { words: string[]; tail: string }) => {
  const [index, setIndex] = useState(0)

  const rootRef = useRef<HTMLSpanElement>(null)

  const isInView = useInView(rootRef)
  const isReducedMotion = useReducedMotion()
  const isPageVisible = usePageVisible()

  const shown = isReducedMotion ? 0 : index

  useEffect(() => {
    if (!isInView || !isPageVisible || isReducedMotion || words.length < 2) return

    const timer = window.setTimeout(() => setIndex(value => (value + 1) % words.length), WORD.everyMs)

    return () => window.clearTimeout(timer)
  }, [index, isInView, isPageVisible, isReducedMotion, words.length])

  return (
    <span ref={rootRef} className='text-primary relative inline-grid text-left whitespace-nowrap'>
      <span className='sr-only'>
        {words[0]}
        {tail}
      </span>

      {words.map(word => (
        <span key={word} aria-hidden className='invisible col-start-1 row-start-1'>
          {word}
          {tail}
        </span>
      ))}

      <AnimatePresence initial={false}>
        <m.span
          key={shown}
          aria-hidden
          initial='enter'
          animate='rest'
          exit='leave'
          variants={{
            enter: {},
            rest: { transition: { staggerChildren: WORD.letterStagger } },
            leave: { transition: { staggerChildren: WORD.letterStagger * 0.6 } }
          }}
          className='absolute top-0 left-0'
        >
          {/* Spaces become non-breaking or the inline-blocks collapse them. The tail keeps the headline's colour */}
          {(words[shown] + tail).split('').map((char, position) => (
            <m.span
              key={position}
              className={cn('inline-block', position >= words[shown].length && 'text-foreground')}
              variants={LETTER}
            >
              {char === ' ' ? NBSP : char}
            </m.span>
          ))}
        </m.span>
      </AnimatePresence>
    </span>
  )
}

const GithubPill = ({ github }: { github: NonNullable<HeroDataType['github']> }) => (
  <Button
    variant='ghost'
    nativeButton={false}
    render={<a href={github.href} />}
    className={buttonClass(
      PRESS,
      CHIP,
      'group hover:bg-card inline-flex h-9 items-center gap-2 rounded-full px-1.5! text-[13.5px] whitespace-nowrap text-(--relay-grey) hover:text-(--relay-grey)'
    )}
  >
    <span className='bg-muted flex size-6 items-center justify-center rounded-full'>
      <RelayGithubLogo
        width={14}
        height={14}
        className={cn('size-3.5', MONO_LOGOS.has(RelayGithubLogo) && MONO_LOGO)}
      />
    </span>
    <span>
      <span className='text-foreground font-semibold tabular-nums'>{github.stars}</span> {github.label}
    </span>
    <span aria-hidden className='bg-muted flex size-6 items-center justify-center rounded-full'>
      <IconPlaceholder
        lucide='ArrowUpRightIcon'
        tabler='IconArrowUpRight'
        hugeicons='ArrowUpRight01Icon'
        phosphor='ArrowUpRightIcon'
        remixicon='RiArrowRightUpLine'
        strokeWidth={2.25}
        className='text-muted-foreground group-hover:text-primary size-3.5 transition-colors duration-200'
      />
    </span>
  </Button>
)

const InstallHint = ({ install }: { install: HeroDataType['install'] }) => {
  const [isCopied, setIsCopied] = useState(false)

  useEffect(() => {
    if (!isCopied) return

    const timer = window.setTimeout(() => setIsCopied(false), 1800)

    return () => window.clearTimeout(timer)
  }, [isCopied])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(install.command)
      setIsCopied(true)
    } catch {
      // The clipboard can be refused; the command is still on screen to select by hand
    }
  }

  return (
    <p className='text-muted-foreground flex items-center gap-2 text-[13.5px]'>
      {install.prefix}
      {/* The ::after grows the tap target to 44px without moving anything */}
      <Button
        type='button'
        variant='ghost'
        onClick={handleCopy}
        aria-label={isCopied ? 'Copied install command' : `Copy install command: ${install.command}`}
        className={buttonClass(
          PRESS,
          'group text-foreground hover:border-border hover:bg-muted relative inline-flex h-8 items-center gap-2 rounded-[10px] border border-solid border-transparent px-2! text-[13px] after:absolute after:inset-x-0 after:-inset-y-1.5',
          MONO_FONT
        )}
      >
        {install.command}
        {isCopied ? (
          <IconPlaceholder
            lucide='CheckIcon'
            tabler='IconCheck'
            hugeicons='Tick02Icon'
            phosphor='CheckIcon'
            remixicon='RiCheckLine'
            aria-hidden
            strokeWidth={2.5}
            className='text-primary size-3.5'
          />
        ) : (
          <IconPlaceholder
            lucide='CopyIcon'
            tabler='IconCopy'
            hugeicons='CopyIcon'
            phosphor='CopyIcon'
            remixicon='RiFileCopyLine'
            aria-hidden
            className='text-muted-foreground group-hover:text-foreground size-3.5 transition-colors'
          />
        )}
      </Button>
    </p>
  )
}

const HeroContent = ({ heroData }: { heroData: HeroDataType }) => (
  <div className='relative z-20 flex flex-col items-center text-center'>
    {/* Keeps the copy legible where a ring passes behind it, while the logo chips either side stay at full strength */}
    <div
      aria-hidden
      className='pointer-events-none absolute -inset-y-10 left-1/2 -z-10 w-[min(820px,100%)] -translate-x-1/2 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--background)_96%,transparent),color-mix(in_srgb,var(--background)_90%,transparent)_70%,transparent)]'
    />

    {heroData.github && (
      <Arrive index={0}>
        <GithubPill github={heroData.github} />
      </Arrive>
    )}

    {/* The vw terms keep the second line unbroken down to 320px, so the headline never jumps as the phrase changes */}
    <h1
      id='relay-title'
      data-orbit-avoid
      className={cn(
        'text-foreground mt-[clamp(10px,2.2vh,24px)] text-[length:clamp(1.5rem,min(1.1rem_+_3.4vw,7vh,8.4vw),4.05rem)] font-semibold tracking-[-0.038em] text-balance',
        DISPLAY_FONT,
        'leading-[1.03]'
      )}
    >
      <RiseLine index={1}>{heroData.headline.first}</RiseLine>
      <RiseLine index={2}>
        {heroData.headline.lead} <RotatingWord words={heroData.headline.rotate} tail={heroData.headline.tail} />
      </RiseLine>
    </h1>

    <Arrive index={3} className='mt-[clamp(10px,2.2vh,20px)] max-w-[33rem]'>
      <p className='text-[length:clamp(1rem,0.94rem_+_0.25vw,1.125rem)] leading-[1.55] text-pretty text-(--relay-grey)'>
        {heroData.description}
      </p>
    </Arrive>

    <Arrive index={4} className='mt-[clamp(16px,3.4vh,32px)] flex flex-wrap items-center justify-center gap-3'>
      <Button
        variant='ghost'
        nativeButton={false}
        render={<a href={heroData.primary.href} />}
        className={buttonClass(
          PRESS,
          PRIMARY,
          'group group/swipe inline-flex h-12 items-center gap-2 rounded-[14px] px-5! text-[15px] font-medium'
        )}
      >
        <SwipeLetters text={heroData.primary.label} />
        <IconPlaceholder
          lucide='ArrowRightIcon'
          tabler='IconArrowRight'
          hugeicons='ArrowRight02Icon'
          phosphor='ArrowRightIcon'
          remixicon='RiArrowRightLine'
          aria-hidden
          strokeWidth={2.25}
          className='size-4 transition-transform duration-200 group-hover:translate-x-0.5'
        />
      </Button>
      <Button
        variant='ghost'
        nativeButton={false}
        render={<a href={heroData.secondary.href} />}
        className={buttonClass(
          PRESS,
          'group/swipe border-border bg-card text-foreground hover:bg-muted inline-flex h-12 items-center gap-2 rounded-[14px] border border-solid px-5! text-[15px] font-medium shadow-[0_1px_2px_rgb(var(--relay-shadow)/calc(0.05*var(--relay-shadow-strength)))] hover:border-(--relay-line-strong)'
        )}
      >
        <IconPlaceholder
          lucide='BookOpenIcon'
          tabler='IconBook'
          hugeicons='BookOpen01Icon'
          phosphor='BookOpenIcon'
          remixicon='RiBookOpenLine'
          aria-hidden
          strokeWidth={2}
          className='text-muted-foreground hidden size-4 sm:block'
        />
        <SwipeLetters text={heroData.secondary.label} />
      </Button>
    </Arrive>

    <Arrive index={5} className='mt-[clamp(6px,1.4vh,14px)]'>
      <InstallHint install={heroData.install} />
    </Arrive>
  </div>
)

const IntegrationStack = () => (
  <div aria-hidden className='flex items-center justify-center gap-3 sm:hidden'>
    <ul className='flex'>
      {INTEGRATIONS.slice(0, STACKED_LOGOS).map(item => (
        <li
          key={item.name}
          className={cn('-ml-2 flex size-9 items-center justify-center rounded-full first:ml-0', CHIP)}
        >
          <item.logo width={18} height={18} className={cn('size-1/2', MONO_LOGOS.has(item.logo) && MONO_LOGO)} />
        </li>
      ))}
    </ul>
    <p className='text-muted-foreground text-[13px]'>+{INTEGRATIONS.length - STACKED_LOGOS} more integrations</p>
  </div>
)

// Phones show the first four wordmarks, which keeps the hero inside one screen
const TrustStrip = ({ label, customers }: { label: string; customers: HeroDataType['customers'] }) => (
  <m.div
    initial={{ opacity: 0 }}
    whileInView={{ opacity: 1 }}
    viewport={{ once: true, margin: '0px 0px -8% 0px' }}
    transition={{ duration: 0.8, ease: EASE_OUT }}
    className='relative z-20 flex flex-col items-center gap-[clamp(10px,2vh,20px)]'
  >
    <p className='text-muted-foreground text-[13px]'>{label}</p>
    <ul className='grid grid-cols-2 items-center gap-x-8 gap-y-4 sm:grid-cols-3 sm:gap-x-12 lg:flex lg:flex-wrap lg:justify-center lg:gap-x-11'>
      {customers.map((customer, order) => (
        <li
          key={customer.name}
          className={cn(
            'items-center justify-center gap-1.5 text-[17px] font-semibold tracking-[-0.02em] text-(--relay-strip) sm:text-[19px]',
            DISPLAY_FONT,
            order > 3 ? 'hidden sm:flex' : 'flex'
          )}
        >
          {customer.icon}
          {customer.name}
        </li>
      ))}
    </ul>
  </m.div>
)

const HeroSection = ({ navigationData, heroData }: { navigationData: NavigationType; heroData: HeroDataType }) => {
  return (
    <>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-71-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>

      <LazyMotion features={domAnimation}>
        <MotionConfig reducedMotion='user'>
          {/* The bar has a fixed height, so the space it needs is known in CSS and nothing jumps on hydration */}
          <div className='text-foreground selection:text-foreground w-full bg-(--relay-page) font-["Funnel_Sans",ui-sans-serif,system-ui,sans-serif] leading-[1.5] antialiased [--relay-bar:56px] [--relay-nav-side:12px] [--relay-nav-space:calc(var(--relay-nav-top)_+_var(--relay-bar))] [--relay-nav-top:10px] [text-rendering:auto] selection:bg-(--relay-signal-soft) sm:[--relay-nav-side:20px] sm:[--relay-nav-top:14px] lg:[--relay-bar:58px] lg:[--relay-nav-top:18px]'>
            <Header navigationData={navigationData} />

            {/* The vh-based gaps let the one-screen layout fit short laptops */}
            <section
              id='top'
              aria-labelledby='relay-title'
              className='bg-background relative isolate flex min-h-dvh flex-col overflow-hidden pt-(--relay-nav-space)'
            >
              <div
                aria-hidden
                className='absolute inset-0 -z-10 hidden [background:radial-gradient(22%_18%_at_50%_72%,rgb(47_91_255/0.2),transparent_70%),radial-gradient(30%_24%_at_54%_76%,rgb(170_140_255/0.18),transparent_72%)] in-data-no-webgl:block'
              />
              <SignalShader />
              <DotField />
              <OrbitField />

              <p className='sr-only'>Connects with {INTEGRATIONS.map(item => item.name).join(', ')}.</p>

              <div className='flex flex-1 flex-col justify-center pt-[clamp(12px,3.2vh,48px)]'>
                <div className='relative px-5 sm:px-8'>
                  <HeroContent heroData={heroData} />
                </div>

                <div className='relative mt-[clamp(14px,3vh,40px)] px-5'>
                  {/* The shader and rings centre on this point. It sits outside every animated wrapper */}
                  <div data-signal-anchor className='absolute top-[32px] left-1/2 size-0' />
                  <EventFeed />
                </div>

                <div className='relative mt-5 px-5 sm:hidden max-sm:[@media(max-height:680px)]:hidden'>
                  <IntegrationStack />
                </div>
              </div>

              <div className='px-5 pt-[clamp(12px,2.4vh,36px)] pb-[clamp(14px,2.8vh,36px)] max-sm:[@media(max-height:740px)]:hidden'>
                <TrustStrip label={heroData.trustLine} customers={heroData.customers} />
              </div>
            </section>
          </div>
        </MotionConfig>
      </LazyMotion>
    </>
  )
}

export default HeroSection
