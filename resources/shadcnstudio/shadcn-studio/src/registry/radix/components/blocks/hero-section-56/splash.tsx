'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

// Third-party Imports
import { animate, motion, useMotionTemplate, useMotionValue, useTransform } from 'motion/react'
import type { AnimationPlaybackControls, MotionValue } from 'motion/react'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

// Component Imports
import PathstudioPathMark from '@/assets/svg/pathstudio-path-mark'

export type SplashType = {
  from: string
  to: string
  line: string
  skip: string

  // The breath before the traveller sets off, and how long it takes to walk the path, in seconds
  start: number
  walk: number

  // The pause on arrival before the destination opens, and how long the opening takes, in seconds
  arrive: number
  open: number
}

type PhaseType = 'splash' | 'opening' | 'done'

type StageType = 'waiting' | 'walking' | 'arrived' | 'opening'

type DrawingProps = {
  layout: keyof typeof LAYOUTS
  splash: SplashType
  progress: MotionValue<number>
  arrival: MotionValue<number>
  isWaiting: boolean
  onRing: (ring: SVGCircleElement | null) => void
}

type HeroSplashProps = {
  brandName: string
  splash: SplashType
  onOpen: () => void
  onDone: () => void
}

type HeroIntroProps = { brandName: string; splash: SplashType; children: ReactNode }

const EASE = [0.22, 1, 0.36, 1] as const

const SERIF = 'font-[family-name:"Newsreader","Ps_Serif_Fallback",ui-serif,Georgia,serif]'

const CAPS =
  'font-[family-name:"Inter","Ps_Sans_Fallback",ui-sans-serif,system-ui,sans-serif] font-medium tracking-[0.24em] uppercase'

const WRAP = 'mx-auto w-[min(100%_-_2*var(--ps-gutter),1280px)]'

const FOCUS =
  'focus-visible:outline-[1.5px] focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-primary'

const SPLASH_WORD =
  'font-[family-name:"Imbue","Ps_Display_Fallback","Didot",ui-serif,Georgia,serif] text-[66px] font-extrabold tracking-[0.06em] uppercase [font-variation-settings:"opsz"_60]'

const GRID = { cell: 44, strength: 0.045 }

const LAYOUTS = {
  wide: {
    viewBox: '0 0 1000 580',
    path: 'M150 430C150 300 400 330 500 280S700 150 850 150',
    start: { x: 150, y: 430 },
    end: { x: 850, y: 150 },
    className: 'hidden h-auto max-h-[60svh] w-[min(1080px,100%)] sm:block'
  },
  tall: {
    viewBox: '0 0 600 860',
    path: 'M140 690C140 540 330 570 300 430S460 300 460 175',
    start: { x: 140, y: 690 },
    end: { x: 460, y: 175 },
    className: 'h-full max-h-[62svh] w-auto max-w-full sm:hidden'
  }
}

const prefersReducedMotion = () => globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches

const SplashDrawing = ({ layout, splash, progress, arrival, isWaiting, onRing }: DrawingProps) => {
  const pathRef = useRef<SVGPathElement>(null)

  const { viewBox, path, start, end, className } = LAYOUTS[layout]

  const pointAt = (value: number) => {
    const line = pathRef.current

    return line ? line.getPointAtLength(line.getTotalLength() * value) : start
  }

  const travellerX = useTransform(progress, value => pointAt(value).x)
  const travellerY = useTransform(progress, value => pointAt(value).y)
  const travellerOpacity = useTransform(progress, [0, 0.02], [0, 1])
  const clarityFilter = useTransform(arrival, [0, 1], ['blur(7px)', 'blur(0px)'])
  const clarityOpacity = useTransform(arrival, [0, 1], [0.25, 1])

  return (
    <svg viewBox={viewBox} className={cn('overflow-visible', className)} fill='none' aria-hidden>
      <path d={path} stroke='var(--primary)' strokeOpacity={0.14} strokeWidth={2} vectorEffect='non-scaling-stroke' />
      <motion.path
        ref={pathRef}
        d={path}
        stroke='var(--primary)'
        strokeWidth={2.5}
        strokeLinecap='round'
        vectorEffect='non-scaling-stroke'
        style={{ pathLength: progress }}
      />

      {isWaiting && (
        <motion.circle
          cx={start.x}
          cy={start.y}
          fill='none'
          stroke='var(--primary)'
          strokeWidth={1.5}
          vectorEffect='non-scaling-stroke'
          r={10}
          style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
          initial={{ transform: 'scale(1)', opacity: 0.4 }}
          animate={{ transform: 'scale(3.4)', opacity: 0 }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
        />
      )}
      <circle cx={start.x} cy={start.y} r={10} fill='var(--ps-dim)' />

      <motion.circle
        ref={onRing}
        cx={end.x}
        cy={end.y}
        r={14}
        stroke='var(--primary)'
        strokeWidth={2.5}
        vectorEffect='non-scaling-stroke'
        fill='var(--primary)'
        fillOpacity={arrival}
      />

      <motion.circle r={7} fill='var(--primary)' cx={travellerX} cy={travellerY} opacity={travellerOpacity} />

      <text x={start.x} y={start.y + 92} textAnchor='middle' className={SPLASH_WORD} fill='var(--ps-dim)'>
        {splash.from}
      </text>
      <motion.text
        x={end.x}
        y={end.y - 50}
        textAnchor='middle'
        className={SPLASH_WORD}
        fill='var(--primary)'
        style={{ filter: clarityFilter, opacity: clarityOpacity }}
      >
        {splash.to}
      </motion.text>
    </svg>
  )
}

const HeroSplash = ({ brandName, splash, onOpen, onDone }: HeroSplashProps) => {
  const [stage, setStage] = useState<StageType>('waiting')

  const ringsRef = useRef<(SVGCircleElement | null)[]>([])
  const walkRef = useRef<AnimationPlaybackControls | null>(null)
  const isLeavingRef = useRef(false)

  const progress = useMotionValue(0)
  const arrival = useMotionValue(0)
  const radius = useMotionValue(0)
  const reach = useMotionValue(1)
  const centerX = useMotionValue(0)
  const centerY = useMotionValue(0)
  const fade = useMotionValue(1)

  const edgeSize = useTransform(radius, value => value * 2)

  const edgeOpacity = useTransform([radius, reach], ([value, max]: number[]) =>
    value < 2 ? 0 : 1 - (value / max) ** 3
  )

  const opening = useMotionTemplate`radial-gradient(circle at ${centerX}px ${centerY}px, transparent ${radius}px, #000 calc(${radius}px + 1px))`

  const gridDials = { '--ps-grid-cell': `${GRID.cell}px`, '--ps-grid-strength': GRID.strength } as CSSProperties

  // Opens a window onto the hero from the destination ring (or the middle of the screen when skipped); with reduced motion it just fades
  const openOnto = (from?: { x: number; y: number }) => {
    if (isLeavingRef.current) return

    isLeavingRef.current = true
    walkRef.current?.stop()

    const width = globalThis.innerWidth
    const height = globalThis.innerHeight
    const x = from?.x ?? width / 2
    const y = from?.y ?? height / 2

    centerX.set(x)
    centerY.set(y)
    setStage('opening')
    onOpen()

    if (prefersReducedMotion()) {
      animate(fade, 0, { duration: 0.5, ease: EASE }).then(onDone)

      return
    }

    const farthest = Math.hypot(Math.max(x, width - x), Math.max(y, height - y))

    reach.set(farthest)
    animate(radius, farthest, { duration: splash.open, ease: [0.65, 0, 0.35, 1] }).then(onDone)
  }

  const arrive = () => {
    if (isLeavingRef.current) return

    setStage('arrived')
    animate(arrival, 1, { duration: 0.6, ease: EASE })

    setTimeout(() => {
      // Of the two drawings only one is on screen; the opening grows from its ring
      const ring = ringsRef.current.map(element => element?.getBoundingClientRect()).find(box => box && box.width > 0)

      openOnto(ring ? { x: ring.left + ring.width / 2, y: ring.top + ring.height / 2 } : undefined)
    }, splash.arrive * 1000)
  }

  useEffect(() => {
    const start = setTimeout(() => {
      if (isLeavingRef.current) return

      setStage('walking')

      const walk = animate(progress, 1, { duration: splash.walk, ease: [0.65, 0, 0.35, 1] })

      walkRef.current = walk
      walk.then(arrive)
    }, splash.start * 1000)

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') openOnto()
    }

    globalThis.addEventListener('keydown', handleKeyDown)

    return () => {
      clearTimeout(start)
      walkRef.current?.stop()
      globalThis.removeEventListener('keydown', handleKeyDown)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the sequence plays once, on mount; its steps only touch refs and motion values
  }, [])

  const handleRing = (index: number) => (ring: SVGCircleElement | null) => {
    ringsRef.current[index] = ring
  }

  return (
    <>
      <motion.div
        role='dialog'
        aria-modal='true'
        aria-label={`${brandName} introduction`}
        className={cn(
          'bg-background fixed inset-0 z-50 grid min-h-svh grid-rows-[auto_1fr_auto] overflow-x-clip select-none',
          stage === 'opening' && 'pointer-events-none'
        )}
        style={{
          opacity: fade,
          maskImage: stage === 'opening' ? opening : undefined,
          WebkitMaskImage: stage === 'opening' ? opening : undefined
        }}
      >
        <span
          aria-hidden
          className='pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,rgb(var(--ps-grid-line)/var(--ps-grid-strength))_1px,transparent_1px),linear-gradient(to_bottom,rgb(var(--ps-grid-line)/var(--ps-grid-strength))_1px,transparent_1px)] [mask-image:var(--ps-grid-fade)] [background-size:var(--ps-grid-cell)_var(--ps-grid-cell)] [background-position:center_top]'
          style={gridDials}
        />

        <div className={cn(WRAP, 'relative flex h-16 items-center justify-between lg:h-[74px]')}>
          <span
            className={cn(
              SERIF,
              'text-primary flex items-center gap-2 text-[26px] font-medium tracking-[-0.02em] [font-variation-settings:"opsz"_48] lg:text-[28px]'
            )}
          >
            <PathstudioPathMark className='size-[27px] shrink-0 lg:size-[30px]' />
            {brandName}
          </span>
          <button
            type='button'
            onClick={() => openOnto()}
            className={cn(
              CAPS,
              FOCUS,
              'hover:text-primary -mr-2 rounded-full px-2 py-3 text-[10.5px] tracking-[0.24em] text-(--ps-sage) transition-colors duration-300'
            )}
          >
            {splash.skip}
          </button>
        </div>

        <div className='relative grid min-h-0 place-items-center px-5'>
          {(['wide', 'tall'] as const).map((layout, index) => (
            <SplashDrawing
              key={layout}
              layout={layout}
              splash={splash}
              progress={progress}
              arrival={arrival}
              isWaiting={stage === 'waiting'}
              onRing={handleRing(index)}
            />
          ))}
        </div>

        <div className='relative flex flex-col items-center px-5 pb-[max(40px,env(safe-area-inset-bottom))] text-center lg:pb-16'>
          <p
            className={cn(
              SERIF,
              'text-muted-foreground text-[clamp(17px,1.6vw,21px)] italic [font-variation-settings:"opsz"_18]'
            )}
          >
            {splash.line}
          </p>
        </div>
      </motion.div>

      {stage === 'opening' && (
        <motion.span
          aria-hidden
          className='border-primary pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px]'
          style={{ left: centerX, top: centerY, width: edgeSize, height: edgeSize, opacity: edgeOpacity }}
        />
      )}
    </>
  )
}

// The hero renders underneath from the start; when the splash begins to open the hero is remounted, so its entrance plays in the window that opens onto it
const HeroIntro = ({ brandName, splash, children }: HeroIntroProps) => {
  const [phase, setPhase] = useState<PhaseType>('splash')

  const isDone = phase === 'done'

  useEffect(() => {
    if (isDone) return

    const root = document.documentElement
    const previous = root.style.overflow

    root.style.overflow = 'hidden'

    return () => {
      root.style.overflow = previous
    }
  }, [isDone])

  return (
    <>
      <div key={phase === 'splash' ? 'waiting' : 'live'} className='contents'>
        {children}
      </div>
      {!isDone && (
        <HeroSplash
          brandName={brandName}
          splash={splash}
          onOpen={() => setPhase('opening')}
          onDone={() => setPhase('done')}
        />
      )}
    </>
  )
}

export default HeroIntro
