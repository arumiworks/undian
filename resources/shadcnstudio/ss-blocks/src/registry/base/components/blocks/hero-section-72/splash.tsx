'use client'

import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'

import { animate } from 'motion/react'

import { cn } from '@/lib/utils'

import {
  HALL,
  HATCH,
  PLAN,
  ROOMS,
  SPLASH,
  STAIR,
  gridArea
} from '@/components/shadcn-studio/blocks/hero-section-72/data'

import LintelLogo from '@/assets/svg/lintel-logo'

// 'late' means the page hydrated after the CSS had already lifted the splash
export type SplashPhaseType = 'on' | 'leaving' | 'done' | 'late'

// Must match the delay of the lintel-lift and lintel-wait-* animations
const FAILSAFE = 7000

const GLIDE = [0.65, 0, 0.35, 1] as const

const PAPER =
  '[background:linear-gradient(var(--lintel-grid)_1px,transparent_1px)_-1px_-1px/28px_28px,linear-gradient(90deg,var(--lintel-grid)_1px,transparent_1px)_-1px_-1px/28px_28px,var(--lintel-panel)]'

type SplashProps = {
  brand: string
  phase: SplashPhaseType
  onPhaseChange: (phase: SplashPhaseType) => void
}

const Splash = ({ brand, phase, onPhaseChange }: SplashProps) => {
  const sheetRef = useRef<HTMLDivElement>(null)
  const paperRef = useRef<HTMLDivElement>(null)
  const planRef = useRef<HTMLDivElement>(null)
  const photosRef = useRef<HTMLDivElement>(null)
  const brandRef = useRef<HTMLDivElement>(null)
  const captionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = sheetRef.current?.closest<HTMLElement>('[data-lintel-root]')
    const plan = planRef.current
    const timers: number[] = []
    const isLate = performance.now() >= FAILSAFE

    if (!root || !plan || isLate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      timers.push(window.setTimeout(() => onPhaseChange(isLate ? 'late' : 'done'), 0))

      return () => timers.forEach(window.clearTimeout)
    }

    let isLeaving = false

    // Where the hero's plan is off screen (phones, where it sits below the copy) the splash simply fades
    const handleLeave = () => {
      if (isLeaving) return

      isLeaving = true
      onPhaseChange('leaving')

      const from = plan.getBoundingClientRect()
      const to = root.querySelector('figure [data-lintel-plan]')?.getBoundingClientRect()
      const isOnScreen = !!to && to.top >= 0 && to.bottom <= window.innerHeight

      if (photosRef.current) animate(photosRef.current, { opacity: 0 }, { duration: 0.5 })
      ;[brandRef.current, captionRef.current].forEach(node => {
        if (node) animate(node, { opacity: 0, y: -8 }, { duration: 0.3 })
      })
      if (paperRef.current) animate(paperRef.current, { opacity: 0 }, { duration: 0.7, delay: 0.2 })

      if (to && isOnScreen) {
        animate(
          plan,
          { x: to.left - from.left, y: to.top - from.top, scale: to.width / from.width },
          { duration: 0.9, ease: GLIDE }
        )
        animate(plan, { opacity: 0 }, { duration: 0.25, delay: 0.85 })
      } else {
        animate(plan, { opacity: 0, scale: 0.96 }, { duration: 0.5 })
      }

      timers.push(window.setTimeout(() => onPhaseChange('done'), 1150))
    }

    // Counted from page start, since the CSS story began at first paint, not when this code arrived
    timers.push(window.setTimeout(handleLeave, Math.max(0, SPLASH.hold - performance.now())))
    window.addEventListener('keydown', handleLeave)
    window.addEventListener('pointerdown', handleLeave)

    return () => {
      timers.forEach(window.clearTimeout)
      window.removeEventListener('keydown', handleLeave)
      window.removeEventListener('pointerdown', handleLeave)
    }
  }, [onPhaseChange])

  return (
    <div
      ref={sheetRef}
      aria-hidden
      className={cn(
        'fixed inset-0 z-[60] flex animate-[lintel-lift_0s_linear_7s_forwards] flex-col items-center justify-center motion-reduce:hidden',
        phase === 'leaving' && 'pointer-events-none'
      )}
    >
      <div ref={paperRef} className={cn('absolute inset-0', PAPER)} />

      <div ref={brandRef} className='relative flex flex-col items-center'>
        <p className='text-foreground flex animate-[lintel-rise_0.8s_cubic-bezier(0.22,1,0.36,1)_0.05s_both] items-center gap-2.5 text-[20px] font-semibold tracking-[-0.03em]'>
          <LintelLogo className='size-6' />
          {brand}
        </p>
      </div>

      {/* Same grid and walls as the plan in the hero, so it can become that plan */}
      <div ref={planRef} className='relative mt-8 w-[min(80vw,540px)] origin-top-left'>
        <div
          style={{
            gridTemplateColumns: `repeat(${PLAN.cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${PLAN.rows}, minmax(0, 1fr))`
          }}
          className='bg-foreground grid aspect-[3/2] animate-[lintel-print_1s_cubic-bezier(0.22,1,0.36,1)_0.15s_backwards] gap-[3px] p-[6px] shadow-[0_40px_80px_-40px_var(--lintel-shadow)]'
        >
          {ROOMS.map(room => (
            <div key={room.id} style={gridArea(room.col, room.row)} className='bg-card' />
          ))}
          <div style={gridArea(HALL.col, HALL.row)} className={cn('bg-card flex items-center', HATCH)}>
            <span className='flex w-1/2 justify-center'>
              <span className='bg-card text-muted-foreground rounded-[3px] px-1.5 py-0.5 text-[9px] font-semibold tracking-[0.1em] uppercase'>
                {HALL.name}
              </span>
            </span>
            <span className='border-foreground/50 bg-card relative h-[60%] w-[44%] border-y'>
              <span className={cn('absolute inset-0', STAIR)} />
              <span className='bg-foreground/70 absolute inset-x-[6%] top-1/2 h-px' />
            </span>
          </div>
        </div>

        {/* A matching grid over the walls, so the photos can fade out as one */}
        <div
          ref={photosRef}
          style={{
            gridTemplateColumns: `repeat(${PLAN.cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${PLAN.rows}, minmax(0, 1fr))`
          }}
          className='pointer-events-none absolute inset-0 grid gap-[3px] p-[6px]'
        >
          {ROOMS.map((room, index) => (
            <div key={room.id} style={gridArea(room.col, room.row)} className='relative overflow-hidden'>
              <img
                src={room.image}
                alt=''
                width={960}
                height={640}
                style={{ objectPosition: room.focus, '--lintel-i': index } as CSSProperties}
                className='absolute inset-0 size-full animate-[lintel-wipe_0.6s_cubic-bezier(0.22,1,0.36,1)_calc(1.15s_+_var(--lintel-i)*0.13s)_forwards] object-cover [clip-path:inset(0_100%_0_0)]'
              />
            </div>
          ))}
        </div>
      </div>

      <div ref={captionRef} className='relative mt-8 grid text-center'>
        <p className='text-foreground animate-[lintel-rise_0.7s_cubic-bezier(0.22,1,0.36,1)_0.35s_both,lintel-line-out_0.35s_ease_1.2s_forwards] text-[17px] font-medium tracking-[-0.01em] [grid-area:1/1] sm:text-[19px]'>
          {SPLASH.lines[0]}
        </p>
        <p className='text-foreground animate-[lintel-rise_0.7s_cubic-bezier(0.22,1,0.36,1)_1.4s_both] text-[17px] font-medium tracking-[-0.01em] [grid-area:1/1] sm:text-[19px]'>
          {SPLASH.lines[1]}
        </p>
      </div>
    </div>
  )
}

export default Splash
