'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from 'motion/react'

import { cn } from '@/lib/utils'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import Backdrop from '@/components/shadcn-studio/blocks/hero-section-77/backdrop'
import Dashboard from '@/components/shadcn-studio/blocks/hero-section-77/dashboard'
import {
  DONE_MS,
  FIRST_MONTH,
  FONTS_URL,
  FRAME,
  PEOPLE,
  READY_MS,
  SANS,
  SERIF,
  STEPS,
  STYLES,
  monthName,
  useActive,
  useReducedMotion
} from '@/components/shadcn-studio/blocks/hero-section-77/data'
import type { PayRunType } from '@/components/shadcn-studio/blocks/hero-section-77/data'
import Header, { ArrowIcon, CtaButton } from '@/components/shadcn-studio/blocks/hero-section-77/header'
import type { NavigationType } from '@/components/shadcn-studio/blocks/hero-section-77/header'

export type HeroDataType = {
  label: string

  // The first line's three words sit around a cluster of faces after the first
  firstLine: [string, string, string]
  secondLine: string

  // Each roll in after the last; about as wide as each other so nothing else moves
  promises: string[]
  promiseMs: number
  subtext: string
  primary: { label: string }
  secondary: { label: string; href: string }
}

const FACES = [PEOPLE[1], PEOPLE[3], PEOPLE[2], PEOPLE[6]].map(({ photo }) => photo)

// When the headline's words and faces arrive, in ms
const ENTER = { words: [80, 170, 250], faces: 400, line: 200 }

const READY = -1
const DONE = PEOPLE.length * STEPS.length

const holdOf = (beat: number) => {
  if (beat === READY) return READY_MS
  if (beat === DONE) return DONE_MS

  return STEPS[beat % STEPS.length].hold
}

// One beat after another through everyone's steps, a rest, then next month's. With motion reduced it waits to be run
const usePayRun = (isActive: boolean, isStill: boolean): [PayRunType, () => void] => {
  const [{ beat, month, start }, setRun] = useState({ beat: READY, month: FIRST_MONTH, start: 0 })

  const remainingRef = useRef(READY_MS)

  const isReady = beat === READY
  const isDone = beat === DONE
  const isWaiting = isStill && (isReady || isDone)
  const at = Math.min(Math.max(beat, 0), DONE - 1)
  const person = Math.floor(at / STEPS.length)
  const step = isReady ? 0 : at % STEPS.length

  // An interrupted hold resumes where it stopped instead of starting over
  useEffect(() => {
    if (!isActive || isWaiting) return

    const started = performance.now()
    let hasFired = false

    const timer = setTimeout(() => {
      const next = beat === DONE ? READY : beat + 1

      hasFired = true
      remainingRef.current = holdOf(next)
      setRun(run => ({ ...run, beat: next, month: beat === DONE ? (run.month + 1) % 12 : run.month }))
    }, remainingRef.current)

    return () => {
      clearTimeout(timer)

      if (!hasFired) remainingRef.current = Math.max(0, remainingRef.current - (performance.now() - started))
    }
  }, [isActive, isWaiting, beat, start])

  const run = useCallback(() => {
    setRun(({ beat: now, month: current, start: count }) => ({
      beat: 0,
      month: now === DONE ? (current + 1) % 12 : current,
      start: count + 1
    }))
    remainingRef.current = holdOf(0)
  }, [])

  const isStamped = !isReady && step === STEPS.length - 1

  return [{ month, person, step, paid: isReady ? 0 : person + (isStamped ? 1 : 0), isReady, isDone }, run]
}

const Word = ({ children, at }: { children: ReactNode; at: number }) => (
  <span
    className='inline-block motion-safe:animate-[pl-word_0.9s_cubic-bezier(0.22,1,0.36,1)_backwards]'
    style={{ animationDelay: `${at}ms` }}
  >
    {children}
  </span>
)

// Each letter turns away over the top as the next turns up from below, like a drum
const LETTER = {
  initial: { transform: 'translateY(0.6em) rotateX(-88deg)', opacity: 0 },
  animate: { transform: 'translateY(0em) rotateX(0deg)', opacity: 1 },
  exit: { transform: 'translateY(-0.6em) rotateX(88deg)', opacity: 0 }
}

type RollLineProps = {
  children: ReactNode
  promises: string[]
  promiseMs: number
  isActive: boolean
  isStill: boolean
}

const RollLine = ({ children, promises, promiseMs, isActive, isStill }: RollLineProps) => {
  const [index, setIndex] = useState(0)

  const remainingRef = useRef(promiseMs)

  useEffect(() => {
    if (!isActive || isStill) return

    const started = performance.now()
    let hasFired = false

    const timer = setTimeout(() => {
      hasFired = true
      remainingRef.current = promiseMs
      setIndex(now => (now + 1) % promises.length)
    }, remainingRef.current)

    return () => {
      clearTimeout(timer)

      if (!hasFired) remainingRef.current = Math.max(0, remainingRef.current - (performance.now() - started))
    }
  }, [isActive, isStill, index, promiseMs, promises.length])

  return (
    <span className='block whitespace-nowrap'>
      {children}{' '}
      <em
        className={cn(
          SERIF,
          'text-primary text-[1.2em] leading-none font-normal tracking-[-0.015em] motion-safe:animate-[pl-ink_0.9s_cubic-bezier(0.65,0,0.35,1)_560ms_backwards]'
        )}
      >
        <span className='inline-grid justify-items-start'>
          {promises.map(promise => (
            <span key={promise} className='invisible col-start-1 row-start-1 whitespace-pre'>
              {promise}
            </span>
          ))}
          <AnimatePresence initial={false}>
            <m.span
              key={promises[index]}
              initial='initial'
              animate='animate'
              exit='exit'
              className='col-start-1 row-start-1 whitespace-pre'
            >
              {[...promises[index]].map((letter, position) => (
                <m.span
                  key={position}
                  variants={LETTER}
                  transition={{ duration: 0.5, delay: position * 0.028, ease: [0.22, 1, 0.36, 1] }}
                  className='inline-block whitespace-pre'
                >
                  {letter}
                </m.span>
              ))}
            </m.span>
          </AnimatePresence>
        </span>
      </em>
    </span>
  )
}

const Hero = ({ heroData }: { heroData: HeroDataType }) => {
  const sectionRef = useRef<HTMLElement>(null)

  const isActive = useActive(sectionRef)
  const isStill = useReducedMotion()
  const [run, startRun] = usePayRun(isActive, isStill)

  const [first, second, third] = heroData.firstLine

  return (
    <section
      ref={sectionRef}
      aria-label={heroData.label}
      data-active={isActive}
      className='group/hero relative flex min-h-svh flex-col overflow-clip pt-16 lg:pt-25 lg:max-[1440px]:pt-18'
    >
      <Backdrop sectionRef={sectionRef} paid={run.paid} isActive={isActive} isStill={isStill} />

      <div
        className={cn(
          FRAME,
          'relative flex flex-1 flex-col items-center justify-center pt-8 pb-9 text-center lg:pt-5 lg:pb-6'
        )}
      >
        <h1
          className={cn(
            SANS,
            'text-[length:clamp(22px,7.1vw,64px)] leading-[1.1] font-bold tracking-[-0.045em] [word-spacing:0.05em]'
          )}
        >
          <span className='sr-only'>
            {`${first} ${second} ${third} ${heroData.secondLine} `}
            {heroData.promises[0]}
          </span>
          <span aria-hidden>
            <span className='block whitespace-nowrap'>
              <Word at={ENTER.words[0]}>{first}</Word>{' '}
              <span className='mx-[0.05em] inline-flex -space-x-[0.22em] align-[-0.1em]'>
                {FACES.map((photo, index) => (
                  <img
                    key={photo}
                    src={photo}
                    alt=''
                    width={160}
                    height={160}
                    className='dark:ring-background block size-[0.8em] rounded-full object-cover ring-[0.05em] ring-white motion-safe:animate-[pl-pop_0.6s_cubic-bezier(0.34,1.56,0.64,1)_backwards]'
                    style={{ animationDelay: `${ENTER.faces + index * 70}ms` }}
                  />
                ))}
              </span>{' '}
              <Word at={ENTER.words[1]}>{second}</Word> <Word at={ENTER.words[2]}>{third}</Word>
            </span>
            <RollLine promises={heroData.promises} promiseMs={heroData.promiseMs} isActive={isActive} isStill={isStill}>
              <Word at={ENTER.line}>{heroData.secondLine}</Word>
            </RollLine>
          </span>
        </h1>
        <p className='text-muted-foreground mt-5 max-w-[46ch] text-[16px] leading-[1.55] font-normal tracking-[-0.01em] text-balance motion-safe:animate-[pl-focus_0.9s_cubic-bezier(0.22,1,0.36,1)_430ms_backwards] sm:text-[18px] lg:max-w-none'>
          {heroData.subtext}
        </p>
        <div className='mt-6.5 flex flex-wrap items-center justify-center gap-x-3.5 gap-y-3 motion-safe:animate-[pl-rise_0.6s_cubic-bezier(0.22,1,0.36,1)_540ms_backwards]'>
          <CtaButton
            label={heroData.primary.label}
            onClick={startRun}
            icon={
              <IconPlaceholder
                lucide='StampIcon'
                tabler='IconRubberStamp'
                hugeicons='Certificate01Icon'
                phosphor='StampIcon'
                remixicon='RiVerifiedBadgeLine'
                aria-hidden
                className='size-5'
              />
            }
          />
          <CtaButton
            tone='light'
            label={heroData.secondary.label}
            href={heroData.secondary.href}
            icon={<ArrowIcon />}
          />
        </div>
      </div>

      <div
        className={cn(
          FRAME,
          'relative origin-bottom motion-safe:animate-[pl-land_1.3s_cubic-bezier(0.16,1,0.3,1)_300ms_backwards] lg:-mb-3.5'
        )}
      >
        <Dashboard run={run} isStill={isStill} />
      </div>

      <p className='sr-only' role='status'>
        {run.isDone ? `${monthName(run.month)} payroll is done: ${PEOPLE.length} people paid` : ''}
      </p>
    </section>
  )
}

const HeroSection = ({ navigationData, heroData }: { navigationData: NavigationType; heroData: HeroDataType }) => (
  <>
    <link rel='preconnect' href='https://fonts.googleapis.com' />
    <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
    <link rel='stylesheet' href={FONTS_URL} precedence='default' />
    <style href='hero-section-77-styles' precedence='default'>
      {STYLES}
    </style>
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion='user'>
        {/* Whole-pixel strips: 8 across on a phone, 12 on a tablet, then 16 of at most 80px */}
        <div
          id='top'
          data-pl-root
          className={cn(
            SANS,
            'bg-background text-foreground relative leading-[1.5] antialiased [--strip:round(down,calc((100vw-32px)/8),1px)] [--strips:8] [text-rendering:auto] sm:[--strip:round(down,calc((100vw-48px)/12),1px)] sm:[--strips:12] lg:[--strip:round(down,min(80px,calc((100vw-64px)/16)),1px)] lg:[--strips:16]'
          )}
        >
          <Header navigationData={navigationData} />
          <Hero heroData={heroData} />
        </div>
      </MotionConfig>
    </LazyMotion>
  </>
)

export default HeroSection
