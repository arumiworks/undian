'use client'

import { useEffect, useRef, useState } from 'react'

import { AnimatePresence, motion } from 'motion/react'

import type { Easing } from 'motion/react'

import { cn } from '@/lib/utils'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { EASE, HERO } from '@/components/shadcn-studio/blocks/hero-section-64/data'

const PointerGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='MousePointer2Icon'
    tabler='IconPointer'
    hugeicons='Cursor01Icon'
    phosphor='CursorIcon'
    remixicon='RiCursorLine'
    aria-hidden
    className={className}
  />
)

type Props = {
  active: boolean
  reduceMotion: boolean
}

type WordProps = {
  text: string

  still: boolean
}

type Stop = {
  at: number

  x: number
  y: number

  ease?: Easing
}

type Script = {
  duration: number
  stops: Stop[]

  presses: { at: number; until?: number }[]
}

const { words, hold } = HERO.headline

const DESIGNER = HERO.contact.name.split(' ')[0]

const TAG =
  'flex items-center gap-[0.35em] rounded-full bg-primary px-[0.55em] py-[0.18em] text-[0.12em] font-medium tracking-normal whitespace-nowrap normal-case text-white'

const HANDLES = [
  'top-0 left-0',
  'top-0 right-0 translate-x-full',
  'bottom-0 left-0 translate-y-full',
  'right-0 bottom-0 translate-full'
]

const PARK = { x: -2, y: 92 }

const SCRUB = { from: 0.4, to: 1.1 }
const MARK = 1.45

const CLICK = 0.32
const TYPE = { from: 0.6, step: 0.075 }

const SCRIPTS: Record<string, Script> = {
  brand: {
    duration: 2.4,
    stops: [
      { at: 0.35, x: -3, y: 50 },
      { at: SCRUB.from, x: -3, y: 50, ease: 'linear' },
      { at: SCRUB.to, x: 100, y: 50, ease: 'linear' },
      { at: 1.4, x: 104, y: 8 },
      { at: 1.75, x: 104, y: 8, ease: 'linear' }
    ],
    presses: [{ at: 0.36, until: SCRUB.to }, { at: MARK }]
  },
  select: {
    duration: 2.9,
    stops: [
      { at: 0.95, x: 101, y: 103 },
      { at: 1.1, x: 101, y: 103, ease: 'linear' },
      { at: 2.3, x: 102, y: 104, ease: 'easeInOut' }
    ],
    presses: [{ at: 1, until: 2.3 }]
  },
  code: {
    duration: 1.2,
    stops: [
      { at: 0.28, x: 2, y: 50 },
      { at: 0.45, x: 2, y: 50, ease: 'linear' }
    ],
    presses: [{ at: CLICK }]
  }
}

const toMoves = ({ duration, stops, presses }: Script) => {
  const path = [...stops, { at: duration, ...PARK }]

  const arrow = [
    [0, 1],
    ...presses.flatMap(({ at, until = at + 0.08 }) => [
      [at, 1],
      [at + 0.06, 0.8],
      [until, 0.8],
      [until + 0.1, 1]
    ]),
    [duration, 1]
  ]

  const ripple = [
    [0, 0.3, 0],
    ...presses.flatMap(({ at }) => [
      [at, 0.3, 0],
      [at + 0.04, 0.3, 0.6],
      [at + 0.5, 1.8, 0]
    ]),
    [duration, 1.8, 0]
  ]

  return {
    path: { transform: [{ at: 0, ...PARK }, ...path].map(stop => `translateX(${stop.x}%) translateY(${stop.y}%)`) },
    pathTiming: {
      duration,
      times: [0, ...path.map(stop => stop.at / duration)],
      ease: path.map(stop => stop.ease ?? EASE)
    },
    arrow: { transform: arrow.map(frame => `scale(${frame[1]})`) },
    arrowTiming: { duration, times: arrow.map(frame => frame[0] / duration) },
    ripple: { transform: ripple.map(frame => `scale(${frame[1]})`), opacity: ripple.map(frame => frame[2]) },
    rippleTiming: { duration, times: ripple.map(frame => frame[0] / duration), ease: 'easeOut' as const }
  }
}

const MOVES = Object.fromEntries(Object.entries(SCRIPTS).map(([effect, script]) => [effect, toMoves(script)]))

const Cursor = ({ effect }: { effect: string }) => {
  const moves = MOVES[effect]

  return (
    <motion.span
      aria-hidden
      initial={{ transform: `translateX(${PARK.x}%) translateY(${PARK.y}%)`, opacity: 0 }}
      animate={{ ...moves.path, opacity: 1 }}
      transition={{ ...moves.pathTiming, opacity: { duration: 0.5 } }}
      className='pointer-events-none absolute inset-0 z-10'
    >
      <motion.span
        animate={moves.ripple}
        transition={moves.rippleTiming}
        className='border-primary bg-primary/15 absolute top-0 left-0 size-[0.18em] -translate-1/2 rounded-full border-[0.012em] opacity-0'
      />
      <span className='absolute top-0 left-0 -mt-[0.045em] -ml-[0.045em] flex items-start gap-[0.02em]'>
        <motion.span animate={moves.arrow} transition={moves.arrowTiming} className='block origin-[18%_18%]'>
          <PointerGlyph className='fill-foreground text-background block size-[0.26em]' />
        </motion.span>
        <span className={cn(TAG, 'mt-[0.2em]')}>{DESIGNER}</span>
      </span>
    </motion.span>
  )
}

const Brand = ({ text, still }: WordProps) => {
  const letters = text.split('')

  return (
    <span className='relative inline-block'>
      {letters.map((letter, index) => (
        <motion.span
          key={index}
          initial={still ? false : { opacity: 0, transform: 'translateY(0.25em)', fontWeight: 200 }}
          animate={{ opacity: 1, transform: 'translateY(0em)', fontWeight: [200, 900, 700] }}
          transition={{
            opacity: { duration: 0.4, delay: index * 0.025 },
            transform: { duration: 0.6, delay: index * 0.025, ease: EASE },
            fontWeight: {
              duration: 0.5,
              times: [0, 0.35, 1],
              ease: 'easeInOut',
              delay: SCRUB.from - 0.1 + ((index + 0.5) / letters.length) * (SCRUB.to - SCRUB.from)
            }
          }}
          className='inline-block'
        >
          {letter}
        </motion.span>
      ))}
      <motion.sup
        initial={still ? false : { opacity: 0, transform: 'scale(0.3)' }}
        animate={{ opacity: 1, transform: 'scale(1)' }}
        transition={{ type: 'spring', stiffness: 420, damping: 18, delay: MARK + 0.04 }}
        className='absolute top-[0.4em] left-full ml-[0.15em] text-[0.3em] leading-none font-semibold'
      >
        ®
      </motion.sup>
    </span>
  )
}

const Select = ({ text }: WordProps) => {
  return (
    <span className='relative inline-block'>
      <motion.span
        initial={{ opacity: 0, letterSpacing: '0em' }}
        animate={{ opacity: 1, letterSpacing: ['0em', '0em', '0.07em'] }}
        transition={{
          opacity: { duration: 0.4 },
          letterSpacing: { duration: 2.3, times: [0, 0.47, 1], ease: 'easeInOut' }
        }}
        className='inline-block'
      >
        {text}
      </motion.span>

      <motion.span
        aria-hidden
        initial={{ transform: 'scaleX(0)', opacity: 0 }}
        animate={{ transform: 'scaleX(1)', opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.15, ease: EASE }}
        className='border-primary pointer-events-none absolute -inset-x-[0.08em] -top-[0.02em] -bottom-[0.04em] origin-left border-[0.025em]'
      >
        {HANDLES.map((position, index) => (
          <motion.span
            key={position}
            initial={{ transform: 'scale(0)' }}
            animate={{ transform: 'scale(1)' }}
            transition={{ type: 'spring', stiffness: 380, damping: 24, delay: 0.6 + index * 0.05 }}
            className={cn(
              'border-primary bg-background absolute -mt-[0.055em] -ml-[0.055em] size-[0.11em] border-[0.022em]',
              position
            )}
          />
        ))}

        <motion.span
          initial={{ opacity: 0, transform: 'translateY(0.2em)' }}
          animate={{ opacity: 1, transform: 'translateY(0em)' }}
          transition={{ duration: 0.5, delay: 1.3, ease: EASE }}
          className={cn(TAG, 'absolute top-full left-1/2 mt-[0.22em] -translate-x-1/2')}
        >
          Tracking +70
        </motion.span>
      </motion.span>
    </span>
  )
}

const Code = ({ text, still }: WordProps) => {
  const [typed, setTyped] = useState(0)

  const typingEnds = TYPE.from + text.length * TYPE.step

  useEffect(() => {
    if (still || typed >= text.length) return

    const timer = window.setTimeout(() => setTyped(typed + 1), (typed === 0 ? TYPE.from : TYPE.step) * 1000)

    return () => window.clearTimeout(timer)
  }, [still, typed, text])

  return (
    <span className='relative inline-block font-[family-name:"Geist_Mono",ui-monospace,SFMono-Regular,monospace] font-bold tracking-[-0.02em]'>
      <span className={cn(!still && 'invisible')}>{text}</span>

      {!still && (
        <span className='absolute inset-y-0 left-0 flex items-center whitespace-pre'>
          {text.slice(0, typed)}
          <motion.span
            initial={{ transform: 'scaleY(0)', opacity: 0 }}
            animate={{ transform: 'scaleY(1)', opacity: 1 }}
            transition={{ type: 'spring', stiffness: 520, damping: 22, delay: CLICK + 0.04 }}
            className='ml-[0.04em] block'
          >
            <motion.span
              animate={{ opacity: [1, 1, 0, 0] }}
              transition={{ duration: 0.9, times: [0, 0.5, 0.55, 1], repeat: 3, delay: typingEnds + 0.2 }}
              className='bg-primary block h-[0.8em] w-[0.06em] rounded-full'
            />
          </motion.span>
        </span>
      )}
    </span>
  )
}

const EFFECTS = { brand: Brand, select: Select, code: Code }

const ServiceWord = ({ active, reduceMotion }: Props) => {
  const [index, setIndex] = useState(0)

  const remainingRef = useRef(hold * 1000)

  const word = words[index]
  const Effect = EFFECTS[word.effect as keyof typeof EFFECTS]

  useEffect(() => {
    if (!active || reduceMotion) return

    const started = performance.now()
    let hasFired = false

    const timer = window.setTimeout(() => {
      hasFired = true
      remainingRef.current = hold * 1000
      setIndex(current => (current + 1) % words.length)
    }, remainingRef.current)

    return () => {
      window.clearTimeout(timer)

      if (!hasFired) remainingRef.current = Math.max(0, remainingRef.current - (performance.now() - started))
    }
  }, [active, reduceMotion, index])

  return (
    <span aria-hidden className='text-primary relative inline-block'>
      <AnimatePresence mode='popLayout'>
        <motion.span
          key={word.text}
          exit={{
            opacity: [1, 0],
            transform: ['translateY(0em)', 'translateY(-0.35em)'],
            filter: ['blur(0px)', 'blur(4px)']
          }}
          transition={{ duration: 0.45, ease: EASE }}
          className='relative inline-block'
        >
          <Effect text={word.text} still={reduceMotion} />
        </motion.span>
      </AnimatePresence>

      {!reduceMotion && <Cursor effect={word.effect} />}
    </span>
  )
}

export default ServiceWord
