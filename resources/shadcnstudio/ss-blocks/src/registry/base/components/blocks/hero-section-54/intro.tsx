'use client'

// React Imports
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

// Third-party Imports
import { animate } from 'motion/react'
import type { AnimationSequence } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import UproarImpactLines from '@/assets/svg/uproar-impact-lines'
import UproarMark from '@/assets/svg/uproar-mark'

const LOGO_INTRO = {
  enabled: true,
  storageKey: 'uproar-intro-seen',

  // Speed of the whole ident: every step is stretched by this. 1 is the brisk original (about 2.3s)
  pace: 2,

  // In seconds at pace 1: when the logo flies to the navbar, how long the flight takes, and when the hero shows through
  fly: 1.7,
  flight: 0.55,
  handoff: 1.85,
  fade: 0.4
}

const DISPLAY = 'font-[family-name:"Archivo","Uproar_Display_Fallback",ui-sans-serif,system-ui,sans-serif]'

// Headline sizing, in ems of the headline. fit: width of the longest line; rows: its height. Stacked is the two-halves layout tall screens use

const EASE_OUT = [0.16, 1, 0.3, 1] as const

const CENTER = { x: 17, y: 14 }

const BURST = Array.from({ length: 28 }, (_, index) => {
  const angle = (index / 28) * Math.PI * 2 - Math.PI / 2
  const radius = index % 2 === 0 ? 14 : 11.2

  return { x: CENTER.x + Math.cos(angle) * radius, y: CENTER.y + Math.sin(angle) * radius, angle }
})

const toPoints = (points: { x: number; y: number }[]) =>
  points.map(({ x, y }) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')

const FRAGMENTS = [
  ...[0, 7, 14, 21].map((start, index) => {
    const slice = Array.from({ length: 8 }, (_, step) => BURST[(start + step) % 28])
    const mid = slice[4].angle
    const travel = 8 + (index % 2) * 5

    return {
      points: toPoints([CENTER, ...slice]),
      x: Math.cos(mid) * travel,
      y: Math.sin(mid) * travel,
      rotate: index % 2 ? 24 : -18
    }
  }),
  { points: '9,18 2,31 15,23', x: -9, y: 10, rotate: -30 }
]

type StepOptions = { duration?: number; at?: number | string }

const paced = (sequence: AnimationSequence): AnimationSequence =>
  sequence.map(step => {
    if (!Array.isArray(step) || step.length < 3) return step

    const options = step[2] as StepOptions
    const { pace } = LOGO_INTRO

    return [
      step[0],
      step[1],
      {
        ...options,
        duration: options.duration === undefined ? undefined : options.duration * pace,
        at: typeof options.at === 'number' ? options.at * pace : options.at
      }
    ] as AnimationSequence[number]
  })

const GROUPS = [
  { text: 'UP', from: -12, clip: 'inset(-30% 100% -30% 0%)' },
  { text: 'RO', from: 12, clip: 'inset(-30% 0% -30% 100%)' },
  { text: 'AR', from: -12, clip: 'inset(-30% 100% -30% 0%)' }
]

const OPEN = 'inset(-30% -20% -30% -20%)'

const UproarIntro = ({ brandName, onFinish }: { brandName: string; onFinish: () => void }) => {
  const backdropRef = useRef<HTMLDivElement>(null)
  const rowRef = useRef<HTMLDivElement>(null)
  const symbolRef = useRef<HTMLDivElement>(null)
  const pieceRefs = useRef<(SVGPolygonElement | null)[]>([])
  const markRef = useRef<HTMLDivElement>(null)
  const echoRef = useRef<SVGSVGElement>(null)
  const linesRef = useRef<HTMLDivElement>(null)
  const groupRefs = useRef<(HTMLSpanElement | null)[]>([])
  const streakRef = useRef<HTMLSpanElement>(null)
  const wordRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const backdrop = backdropRef.current
    const row = rowRef.current
    const symbol = symbolRef.current
    const mark = markRef.current
    const echo = echoRef.current
    const lines = linesRef.current
    const streak = streakRef.current
    const word = wordRef.current
    const pieces = pieceRefs.current.filter(piece => piece !== null)
    const groups = groupRefs.current.filter(group => group !== null)

    if (!backdrop || !row || !symbol || !mark || !echo || !lines || !streak || !word) return
    if (pieces.length !== FRAGMENTS.length || groups.length !== 3) return

    const flightTo = (element: HTMLElement, selector: string) => {
      const from = element.getBoundingClientRect()
      const to = document.querySelector(selector)?.getBoundingClientRect()

      if (!to) return { x: 0, y: -window.innerHeight / 2, scale: 0.3 }

      const scale = to.width / from.width

      return { x: to.left - from.left, y: to.top + to.height / 2 - (from.top + (from.height * scale) / 2), scale }
    }

    const symbolFlight = flightTo(symbol, '[data-intro-mark]')
    const wordFlight = flightTo(word, '[data-intro-word]')

    symbol.style.transformOrigin = '0 0'
    word.style.transformOrigin = '0 0'

    const sequence: AnimationSequence = [
      ...pieces.map((piece, index): AnimationSequence[number] => [
        piece,
        {
          opacity: [0, 1],
          x: [FRAGMENTS[index].x, 0],
          y: [FRAGMENTS[index].y, 0],
          rotate: [FRAGMENTS[index].rotate, 0],
          scale: [0.7, 1]
        },
        { duration: 0.26, ease: EASE_OUT, at: 0.15 + index * 0.06 }
      ]),

      [mark, { opacity: [0, 1] }, { duration: 0.01, at: 0.71 }],
      ...pieces.map((piece): AnimationSequence[number] => [piece, { opacity: 0 }, { duration: 0.01, at: 0.72 }]),
      [mark, { scale: [0.96, 1.08, 1], rotate: [3, 0] }, { duration: 0.16, ease: 'easeOut', at: 0.72 }],
      [lines, { opacity: [0, 1, 0], scale: [0.6, 1.2] }, { duration: 0.2, at: 0.72 }],
      [echo, { opacity: [0.9, 0], scale: [1, 1.35] }, { duration: 0.24, ease: EASE_OUT, at: 0.72 }],

      ...groups.map((group, index): AnimationSequence[number] => [
        group,
        { clipPath: [GROUPS[index].clip, OPEN], x: [GROUPS[index].from, 0], opacity: [0, 1] },
        { duration: 0.22, ease: EASE_OUT, at: 0.85 + index * 0.09 }
      ]),

      [row, { scaleX: [1.03, 1], y: [2, 0] }, { duration: 0.2, ease: EASE_OUT, at: 1.25 }],
      [
        streak,
        { clipPath: ['inset(0 100% 0 0)', 'inset(0 0% 0 0%)', 'inset(0 0% 0 100%)'], opacity: [1, 1, 0] },
        { duration: 0.3, ease: 'easeInOut', times: [0, 0.45, 1], at: 1.25 }
      ],

      [
        symbol,
        { x: [0, symbolFlight.x], y: [0, symbolFlight.y], scale: [1, symbolFlight.scale] },
        { duration: LOGO_INTRO.flight, ease: [0.65, 0, 0.35, 1], at: LOGO_INTRO.fly }
      ],
      [
        word,
        { x: [0, wordFlight.x], y: [0, wordFlight.y], scale: [1, wordFlight.scale] },
        { duration: LOGO_INTRO.flight, ease: [0.65, 0, 0.35, 1], at: LOGO_INTRO.fly }
      ],
      [backdrop, { opacity: [1, 0] }, { duration: LOGO_INTRO.fade, ease: 'easeOut', at: LOGO_INTRO.handoff }]
    ]

    const controls = animate(paced(sequence))
    const land = window.setTimeout(onFinish, (LOGO_INTRO.fly + LOGO_INTRO.flight) * LOGO_INTRO.pace * 1000 + 40)

    return () => {
      controls.stop()
      window.clearTimeout(land)
    }
  }, [onFinish])

  return (
    <div aria-hidden className='fixed inset-0 z-100 grid place-items-center motion-reduce:hidden'>
      <div ref={backdropRef} className='bg-background absolute inset-0' />

      {/* Close to the navbar logo's proportions (symbol 1.45× the type), so the two parts fly as one lockup */}
      <div
        ref={rowRef}
        className='text-foreground relative flex items-center gap-[0.32em] text-[length:clamp(3rem,7vw,5.5rem)]'
      >
        <div ref={symbolRef} className='relative size-[1.45em]'>
          <div ref={linesRef} className='text-primary absolute -inset-[45%] opacity-0'>
            <UproarImpactLines className='size-full' />
          </div>

          {/* The fragments; a hairline stroke in the same red closes the seams where neighbours meet */}
          <svg viewBox='0 0 34 32' className='text-primary absolute inset-0 size-full overflow-visible'>
            {FRAGMENTS.map((fragment, index) => (
              <polygon
                key={index}
                ref={node => {
                  pieceRefs.current[index] = node
                }}
                points={fragment.points}
                fill='currentColor'
                stroke='currentColor'
                strokeWidth={0.4}
                strokeLinejoin='round'
                className='origin-center opacity-0 [transform-box:fill-box]'
              />
            ))}
          </svg>

          <svg
            ref={echoRef}
            viewBox='0 0 34 32'
            className='text-primary absolute inset-0 size-full overflow-visible opacity-0'
          >
            <polygon
              points={toPoints(BURST)}
              fill='none'
              stroke='currentColor'
              strokeWidth={1.1}
              strokeLinejoin='round'
            />
          </svg>

          <div ref={markRef} className='absolute inset-0 opacity-0'>
            <UproarMark className='text-primary size-full' />
          </div>
        </div>

        <span
          ref={wordRef}
          className={cn('relative flex leading-none font-black tracking-[-0.03em] uppercase font-stretch-75%', DISPLAY)}
        >
          {GROUPS.map((group, index) => (
            <span
              key={group.text}
              ref={node => {
                groupRefs.current[index] = node
              }}
              style={{ clipPath: group.clip }}
              className='inline-block opacity-0'
            >
              {group.text}
              {index === GROUPS.length - 1 && <sup className='ml-[0.08em] text-[0.4em] font-semibold'>®</sup>}
            </span>
          ))}
          <span
            ref={streakRef}
            style={{ clipPath: 'inset(0 100% 0 0)' }}
            className='bg-primary absolute -bottom-[0.16em] left-0 h-[0.07em] w-full opacity-0'
          />
        </span>
      </div>
      <span className='sr-only'>{brandName}</span>
    </div>
  )
}

// The hero always renders in its final layout underneath. On a session's first load the logo ident plays over it and clears as the logo flies into the navbar; repeat visits, reduced motion or LOGO_INTRO.enabled = false skip it, and ?intro replays it
const IntroGate = ({ brandName, children }: { brandName: string; children: ReactNode }) => {
  const [phase, setPhase] = useState<'intro' | 'done'>('intro')

  useEffect(() => {
    const forced = new URLSearchParams(window.location.search).has('intro')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let seen = false

    try {
      seen = Boolean(window.sessionStorage.getItem(LOGO_INTRO.storageKey))
    } catch {
      // Storage blocked (private mode, strict settings): treat it as a first visit
    }

    if (!LOGO_INTRO.enabled || reduced || (seen && !forced)) setPhase('done')
  }, [])

  useEffect(() => {
    if (phase === 'done') return

    const root = document.documentElement
    const previous = root.style.overflow

    root.style.overflow = 'hidden'

    return () => {
      root.style.overflow = previous
    }
  }, [phase])

  // Marked as seen only once it has played, so a double-run effect (React Strict Mode) can never skip it
  const handleFinish = useCallback(() => {
    try {
      window.sessionStorage.setItem(LOGO_INTRO.storageKey, '1')
    } catch {
      // Storage blocked: the intro simply plays again next time
    }

    setPhase('done')
  }, [])

  return (
    <>
      <div
        data-intro={phase === 'done' ? undefined : 'on'}
        className='data-[intro=on]:[&_[data-intro-target]]:invisible'
      >
        {children}
      </div>
      {phase !== 'done' && <UproarIntro brandName={brandName} onFinish={handleFinish} />}
    </>
  )
}

export default IntroGate
