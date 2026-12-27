'use client'

import { useEffect, useRef, useState } from 'react'

import { LazyMotion, MotionConfig, domAnimation, m, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import {
  DEFAULTS,
  DOCUMENT,
  FONTS_URL,
  FRAME,
  KEYFRAMES,
  RISE,
  TIMING,
  buildReceipt,
  findProduct
} from '@/components/shadcn-studio/blocks/hero-section-73/data'
import type { SelectionType } from '@/components/shadcn-studio/blocks/hero-section-73/data'
import DocumentPanel from '@/components/shadcn-studio/blocks/hero-section-73/document-panel'
import type { IssuedType } from '@/components/shadcn-studio/blocks/hero-section-73/document-panel'
import Header, { PillLink } from '@/components/shadcn-studio/blocks/hero-section-73/header'
import type { NavigationType } from '@/components/shadcn-studio/blocks/hero-section-73/header'
import { downloadReceipt } from '@/components/shadcn-studio/blocks/hero-section-73/paper-texture'
import ReceiptStage from '@/components/shadcn-studio/blocks/hero-section-73/receipt-stage'
import type { PrintJobType } from '@/components/shadcn-studio/blocks/hero-section-73/receipt-stage'

import type { ProductId } from '@/assets/svg/billforge-brand-mark'

type HeroDataType = {
  headline: { lead: string; main: string; accent: string }
  description: string
  action: { label: string; href: string }
}

// What a till's wheels show while they spin; picked by position, never at random, so server and browser agree
const SPIN_GLYPHS = ['$', '0', '%', '7', '#', '3', '&', '9', '1', '5']

const ROLL_EASE = [0.2, 0.9, 0.25, 1] as const

type WheelProps = {
  character: string
  delay: number

  // How many glyphs the wheel passes before it lands (0 just rolls the letter up into place)
  spins: number
  duration: number
}

// The invisible copy sizes the wheel; padding cancelled by negative margins keeps descenders and italic slant unclipped
const Wheel = ({ character, delay, spins, duration }: WheelProps) => {
  const column = [
    ...Array.from({ length: spins }, (_, index) => SPIN_GLYPHS[(index * 3 + character.charCodeAt(0)) % 10]),
    character
  ]

  const cell = 100 / column.length

  return (
    <span className='relative -mx-[0.12em] -mt-[0.14em] -mb-[0.32em] inline-block overflow-hidden px-[0.12em] pt-[0.14em] pb-[0.32em] align-top'>
      <span className='invisible'>{character}</span>
      <m.span
        className='absolute inset-x-[0.12em] top-[0.14em] flex flex-col'
        initial={{ y: `${cell}%` }}
        animate={{ y: `-${(column.length - 1) * cell}%` }}
        transition={{ duration, delay, ease: ROLL_EASE }}
      >
        {/* Spaced well apart, so the glyph before the letter is clear of the window when the wheel stops */}
        {column.map((glyph, index) => (
          <span key={index} className='block pb-[0.6em]'>
            {glyph}
          </span>
        ))}
      </m.span>
    </span>
  )
}

type RollTextProps = {
  text: string
  delay: number
  stagger: number
  spins?: number
  duration?: number
  className?: string
}

const RollText = ({ text, delay, stagger, spins = 0, duration = 0.6, className }: RollTextProps) => {
  return (
    <span aria-hidden className={cn('inline-block whitespace-nowrap', className)}>
      {[...text].map((character, index) =>
        character === ' ' ? (
          <span key={index}> </span>
        ) : (
          <Wheel
            key={index}
            character={character}
            delay={delay + index * stagger}
            spins={spins}
            duration={duration + spins * 0.06}
          />
        )
      )}
    </span>
  )
}

const HeroCopy = ({ heroData, className }: { heroData: HeroDataType; className?: string }) => {
  return (
    <div className={cn('relative', className)}>
      <h1
        aria-label={`${heroData.headline.lead} ${heroData.headline.main} ${heroData.headline.accent}`}
        className='font-[family-name:"Inter",ui-sans-serif,system-ui,sans-serif] [font-variation-settings:"opsz"_32]'
      >
        <span className='text-foreground/55 block text-[clamp(28px,2.8vw,40px)] leading-none font-bold tracking-[-0.035em]'>
          <RollText text={heroData.headline.lead} delay={0.08} stagger={0.03} />
        </span>
        <span className='text-foreground mt-3 block text-[clamp(58px,6.4vw,92px)] leading-[0.9] font-extrabold tracking-[-0.06em]'>
          <RollText text={heroData.headline.main} delay={0.22} stagger={0.03} />
          <br />
          <RollText
            text={heroData.headline.accent}
            delay={0.46}
            stagger={0.07}
            spins={6}
            duration={0.55}
            className='pr-[0.08em] text-(--billforge-lime-text) italic'
          />
        </span>
      </h1>

      {/* The description and the action rise in from CSS at first paint, without waiting for JavaScript (LCP) */}
      <p
        className={cn(
          'text-foreground/60 mt-8 max-w-[400px] text-[clamp(16px,1.2vw,18px)] leading-[1.55] tracking-[-0.012em]',
          RISE.copy
        )}
      >
        {heroData.description}
      </p>

      <div className={cn('mt-10', RISE.action)}>
        <PillLink href={heroData.action.href}>{heroData.action.label}</PillLink>
      </div>
    </div>
  )
}

const DESKTOP_QUERY = '(min-width: 1280px)'

const initialSelection = (): SelectionType => ({
  ...DEFAULTS,
  addOnIds: findProduct(DEFAULTS.productId).defaultAddOns
})

const Hero = ({ heroData }: { heroData: HeroDataType }) => {
  const [selection, setSelection] = useState(initialSelection)
  const [sequence, setSequence] = useState(DOCUMENT.firstNumber)
  const [issued, setIssued] = useState<IssuedType | null>(null)
  const [job, setJob] = useState<PrintJobType | null>(null)
  const [totalReplay, setTotalReplay] = useState(0)

  const stageRef = useRef<HTMLDivElement>(null)
  const jobIdRef = useRef(0)
  const issuingRef = useRef<IssuedType | null>(null)
  const downloadTimerRef = useRef(0)

  const isReducedMotion = useReducedMotion()

  const receipt = buildReceipt(selection, sequence, null)

  const isPrinting = job !== null

  // Any change makes a new draft, which the downloaded copy no longer describes
  const update = (patch: Partial<SelectionType>) => {
    setSelection(current => ({ ...current, ...patch }))
    setIssued(null)
  }

  // On tablets and phones the paper sits above the builder, out of view while you use it, so bring it back before it prints
  const revealStage = () => {
    const stage = stageRef.current

    if (!stage || window.matchMedia(DESKTOP_QUERY).matches) return

    const { top, bottom } = stage.getBoundingClientRect()

    if (top < 0 || bottom > window.innerHeight)
      stage.scrollIntoView({ behavior: isReducedMotion ? 'auto' : 'smooth', block: 'start' })
  }

  const handleDownload = () => {
    if (isPrinting) return

    const handedOver = receipt
    const delay = isReducedMotion ? 0 : (TIMING.nudge + TIMING.cut) * 1000

    jobIdRef.current += 1
    issuingRef.current = { number: handedOver.number }
    downloadTimerRef.current = window.setTimeout(() => downloadReceipt(handedOver), delay)

    setJob({ id: jobIdRef.current, previous: receipt, duration: TIMING.printFeed })
    setSequence(sequence + 1)
    setIssued(null)
    revealStage()
  }

  useEffect(() => () => window.clearTimeout(downloadTimerRef.current), [])

  const handleJobDone = (id: number) => {
    if (id !== jobIdRef.current) return

    setJob(null)
    setTotalReplay(id)
    setIssued(issuingRef.current)
  }

  const handleProduct = (productId: ProductId) => {
    update({ productId, addOnIds: findProduct(productId).defaultAddOns })
  }

  const handleToggleAddOn = (id: string) => {
    update({
      addOnIds: selection.addOnIds.includes(id)
        ? selection.addOnIds.filter(addOnId => addOnId !== id)
        : [...selection.addOnIds, id]
    })
  }

  return (
    <section
      aria-label='BillForge quote and invoice generator'
      className='relative isolate overflow-hidden xl:h-[max(720px,100svh)]'
    >
      <div
        aria-hidden
        className='absolute inset-0 -z-10 bg-[radial-gradient(120%_90%_at_50%_30%,transparent_55%,rgb(0_0_0/0.45))]'
      />

      <div className={cn(FRAME, 'relative pt-[112px] pb-14 sm:pt-[128px] xl:h-full xl:pt-0 xl:pb-0')}>
        <HeroCopy
          heroData={heroData}
          className='z-10 max-w-[560px] xl:flex xl:h-full xl:max-w-[520px] xl:flex-col xl:justify-center xl:pt-[86px] xl:pb-[60px]'
        />

        <div className='mt-12 grid gap-10 md:mt-14 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:items-start xl:contents'>
          <ReceiptStage
            ref={stageRef}
            className='-mx-4 scroll-mt-20 sm:-mx-6 md:mx-0 xl:absolute xl:inset-0 xl:z-0'
            receipt={receipt}
            job={job}
            totalReplay={totalReplay}
            onJobDone={handleJobDone}
          />

          <DocumentPanel
            className='relative z-10 xl:absolute xl:top-[calc(50%-270px)] xl:right-[clamp(28px,2.23vw,32px)] xl:w-[clamp(372px,26vw,440px)]'
            selection={selection}
            isPrinting={isPrinting}
            printDuration={(job?.duration ?? TIMING.printFeed) + TIMING.nudge + TIMING.cut + 0.3}
            issued={issued}
            onProduct={handleProduct}
            onToggleAddOn={handleToggleAddOn}
            onPromo={(hasPromo: boolean) => update({ hasPromo })}
            onDownload={handleDownload}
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
      <style href='hero-section-73-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>

      <LazyMotion features={domAnimation}>
        <MotionConfig reducedMotion='user'>
          <div
            id='top'
            className='bg-background text-foreground relative min-h-svh font-["Inter",ui-sans-serif,system-ui,sans-serif] leading-[1.5] antialiased [text-rendering:auto]'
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
