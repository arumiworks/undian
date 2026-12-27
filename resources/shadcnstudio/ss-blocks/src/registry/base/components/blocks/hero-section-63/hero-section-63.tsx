'use client'

// React Imports
import { Fragment, useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent, ReactNode, RefObject } from 'react'

// Third-party Imports
import { MotionConfig } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import AppWindow from '@/components/shadcn-studio/blocks/hero-section-63/app-window'
import Header from '@/components/shadcn-studio/blocks/hero-section-63/header'
import HorizonGlow from '@/components/shadcn-studio/blocks/hero-section-63/horizon-glow'

// Data Imports
import {
  BUTTON_BASE,
  COPY,
  FALLBACK_FACES,
  FONTS_URL,
  GLOW_DOT,
  INSET,
  KEYFRAMES,
  MONO,
  PAUSE_IDLE,
  SANS,
  TILT,
  useActive,
  useIsDark,
  useReducedMotion
} from '@/components/shadcn-studio/blocks/hero-section-63/data'

const RISE = 'animate-[mm-word_0.6s_cubic-bezier(0.22,1,0.36,1)_var(--d,0s)_both] motion-reduce:animate-none'

const LINES = [COPY.titleTop.split(' '), COPY.titleBottom.split(' ')]

const WAVE_BARS = [
  'group-[:is(:hover,:focus-visible)]/rec:animate-[mm-talk_0.7s_ease-in-out_infinite]',
  'group-[:is(:hover,:focus-visible)]/rec:animate-[mm-talk_0.7s_ease-in-out_-0.2s_infinite]',
  'group-[:is(:hover,:focus-visible)]/rec:animate-[mm-talk_0.7s_ease-in-out_-0.45s_infinite]',
  'group-[:is(:hover,:focus-visible)]/rec:animate-[mm-talk_0.7s_ease-in-out_-0.1s_infinite]'
]

const CheckGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='CheckIcon'
    tabler='IconCheck'
    hugeicons='Tick02Icon'
    phosphor='CheckIcon'
    remixicon='RiCheckLine'
    aria-hidden
    className={className}
  />
)

const ArrowGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='ArrowRightIcon'
    tabler='IconArrowRight'
    hugeicons='ArrowRight02Icon'
    phosphor='ArrowRightIcon'
    remixicon='RiArrowRightLine'
    aria-hidden
    className={className}
  />
)

const formatTime = (seconds: number) => `00:${String(seconds).padStart(2, '0')}`

const RecordButton = ({ href, label, hoverLabel }: { href: string; label: string; hoverLabel: string }) => {
  const [isOn, setIsOn] = useState(false)
  const [seconds, setSeconds] = useState(0)

  const bodyRef = useRef<HTMLSpanElement>(null)
  const spotRef = useRef<HTMLSpanElement>(null)
  const rectRef = useRef({ left: 0, top: 0, scrollY: 0 })

  useEffect(() => {
    if (!isOn) return

    const timer = setInterval(() => setSeconds(count => Math.min(count + 1, 59)), 1000)

    return () => clearInterval(timer)
  }, [isOn])

  const handleStart = () => {
    const rect = bodyRef.current?.getBoundingClientRect()

    if (rect) rectRef.current = { left: rect.left, top: rect.top, scrollY: window.scrollY }

    setSeconds(0)
    setIsOn(true)
  }

  // The light is a fixed-size disc moved by transform, so following the cursor never repaints the button
  const handleMove = (event: PointerEvent<HTMLAnchorElement>) => {
    const spot = spotRef.current

    if (!spot || event.pointerType === 'touch') return

    const { left, top, scrollY } = rectRef.current
    const y = event.clientY - (top - (window.scrollY - scrollY)) - 80

    spot.style.transform = `translate3d(${event.clientX - left - 80}px, ${y}px, 0)`
  }

  return (
    <Button
      variant='ghost'
      nativeButton={false}
      render={
        <a
          href={href}
          onPointerEnter={handleStart}
          onPointerLeave={() => setIsOn(false)}
          onPointerMove={handleMove}
          onFocus={handleStart}
          onBlur={() => setIsOn(false)}
        />
      }
      className={cn(
        BUTTON_BASE,
        'group/rec relative isolate inline-flex h-14 rounded-[16px] p-[1.5px]! text-[15px] font-medium text-white transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] hover:transform-[translateY(-1px)] hover:bg-transparent hover:text-white active:transform-[translateY(1px)_scale(0.975)]',
        'leading-[1.5]'
      )}
    >
      <span
        aria-hidden
        className='pointer-events-none absolute inset-0 -z-20 rounded-[16px] opacity-0 shadow-[inset_0_0_0_2px_rgb(255_120_175/0.9),0_0_18px_rgb(255_77_148/0.35)] group-[:is(:hover,:focus-visible)]/rec:animate-[mm-ring_1.7s_cubic-bezier(0.2,0.6,0.3,1)_infinite] motion-reduce:hidden'
      />
      <span
        aria-hidden
        className='pointer-events-none absolute inset-0 -z-20 rounded-[16px] opacity-0 shadow-[inset_0_0_0_2px_rgb(255_120_175/0.9),0_0_18px_rgb(255_77_148/0.35)] group-[:is(:hover,:focus-visible)]/rec:animate-[mm-ring_1.7s_cubic-bezier(0.2,0.6,0.3,1)_0.85s_infinite] motion-reduce:hidden'
      />

      <span
        aria-hidden
        className='absolute inset-0 -z-10 overflow-hidden rounded-[16px] bg-[rgb(255_77_148/0.28)] shadow-(--mm-rec-shadow) transition-shadow duration-400 group-[:is(:hover,:focus-visible)]/rec:shadow-[0_22px_40px_-12px_rgb(0_0_0/0.85),0_12px_34px_-14px_rgb(214_31_108/0.65)]'
      >
        <span
          className={cn(
            'absolute top-1/2 left-1/2 aspect-square w-[160%] transform-[translate(-50%,-50%)_rotate(120deg)] animate-[mm-spin_3.2s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_230deg,rgb(255_77_148/0.95)_300deg,#fff0f6_335deg,transparent_360deg)] motion-reduce:animate-none',
            PAUSE_IDLE
          )}
        />
      </span>

      <span
        ref={bodyRef}
        className="relative isolate flex h-full items-center gap-3.5 overflow-hidden rounded-[14.5px] px-[6px] before:absolute before:inset-0 before:-z-20 before:bg-[linear-gradient(180deg,#2c1120_0%,#1a0a12_100%)] before:shadow-[inset_0_1px_0_rgb(255_255_255/0.12),inset_0_-1px_0_rgb(0_0_0/0.4)] before:content-[''] group-[:is(:hover,:focus-visible)]/rec:before:opacity-0 group-[:is(:hover,:focus-visible)]/rec:before:transition-opacity group-[:is(:hover,:focus-visible)]/rec:before:delay-[550ms] group-[:is(:hover,:focus-visible)]/rec:before:duration-150 group-[:is(:hover,:focus-visible)]/rec:before:ease-linear motion-reduce:group-[:is(:hover,:focus-visible)]/rec:before:transition-none"
      >
        <span
          aria-hidden
          className='absolute inset-0 -z-10 bg-[radial-gradient(110%_140%_at_18%_0%,rgb(255_150_196/0.45),rgb(255_150_196/0)_60%),linear-gradient(120deg,#f2408a_0%,#c81d68_38%,#8e0f4a_72%,#5c0830_100%)] shadow-[inset_0_1px_0_rgb(255_220_236/0.45),inset_0_-10px_18px_-10px_rgb(70_0_32/0.55)] transition-[clip-path] duration-650 ease-[cubic-bezier(0.65,0,0.2,1)] [clip-path:circle(0_at_30px_50%)] group-[:is(:hover,:focus-visible)]/rec:[clip-path:circle(160%_at_30px_50%)] motion-reduce:transition-none'
        />
        <span
          aria-hidden
          className='absolute inset-y-0 left-0 -z-10 w-1/2 transform-[translateX(-120%)] bg-[linear-gradient(105deg,transparent_25%,rgb(255_225_238/0.32)_50%,transparent_75%)] group-[:is(:hover,:focus-visible)]/rec:transform-[translateX(260%)] group-[:is(:hover,:focus-visible)]/rec:transition-transform group-[:is(:hover,:focus-visible)]/rec:delay-300 group-[:is(:hover,:focus-visible)]/rec:duration-900 group-[:is(:hover,:focus-visible)]/rec:ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:hidden'
        />
        <span
          ref={spotRef}
          aria-hidden
          className='absolute top-0 left-0 -z-10 size-40 rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.28),rgb(255_255_255/0))] opacity-0 transition-opacity duration-300 group-hover/rec:opacity-100'
        />

        <span
          aria-hidden
          className={cn(
            MONO,
            'flex h-[42px] items-center gap-2 rounded-[10px] bg-[#0e070b] px-3 text-[11.5px] tracking-[0.06em] shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_0_0_1px_rgb(255_77_148/0.18)] transition-shadow duration-300 group-[:is(:hover,:focus-visible)]/rec:shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_6px_16px_-6px_rgb(70_0_30/0.7)]'
          )}
        >
          <span className='relative grid size-4 place-items-center'>
            <span
              className={cn(
                GLOW_DOT,
                'absolute size-2.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-[:is(:hover,:focus-visible)]/rec:transform-[scale(0)]',
                PAUSE_IDLE,
                'motion-reduce:animate-none'
              )}
            />
            <span className='absolute flex h-4 items-center gap-[2px]'>
              {WAVE_BARS.map(bar => (
                <span
                  key={bar}
                  className={cn(
                    'bg-primary h-full w-[2.5px] transform-[scaleY(0)] rounded-[2px] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-[:is(:hover,:focus-visible)]/rec:transform-[scaleY(0.5)] motion-reduce:animate-none',
                    bar
                  )}
                />
              ))}
            </span>
          </span>
          <span className='w-[38px] tabular-nums'>{isOn ? formatTime(seconds) : 'REC'}</span>
        </span>

        <span className='relative grid h-6 overflow-hidden leading-6'>
          <span className='invisible whitespace-nowrap [grid-area:1/1]'>{label}</span>
          <span aria-hidden className='invisible whitespace-nowrap [grid-area:1/1]'>
            {hoverLabel}
          </span>
          <span className='absolute inset-x-0 top-0 flex flex-col transition-transform delay-50 duration-450 ease-[cubic-bezier(0.65,0,0.2,1)] group-[:is(:hover,:focus-visible)]/rec:transform-[translateY(-50%)] motion-reduce:transition-none'>
            <span className='h-6 whitespace-nowrap'>{label}</span>
            <span aria-hidden className='h-6 whitespace-nowrap'>
              {hoverLabel}
            </span>
          </span>
        </span>

        <span
          aria-hidden
          className='relative grid size-[42px] overflow-hidden rounded-[10px] bg-white/8 transition-colors duration-300 group-[:is(:hover,:focus-visible)]/rec:bg-white/20'
        >
          <ArrowGlyph className='absolute top-[13px] left-[13px] size-4 transition-transform duration-400 ease-[cubic-bezier(0.65,0,0.2,1)] group-[:is(:hover,:focus-visible)]/rec:transform-[translateX(200%)]' />
          <ArrowGlyph className='absolute top-[13px] left-[13px] size-4 transform-[translateX(-200%)] transition-transform duration-400 ease-[cubic-bezier(0.65,0,0.2,1)] group-[:is(:hover,:focus-visible)]/rec:transform-[translateX(0)]' />
        </span>
      </span>
    </Button>
  )
}

const clamp = (value: number) => Math.max(-1, Math.min(1, value))

type TiltFrameProps = { areaRef: RefObject<HTMLElement | null>; isReduced: boolean; children: ReactNode }

const TiltFrame = ({ areaRef, isReduced, children }: TiltFrameProps) => {
  const frameRef = useRef<HTMLDivElement>(null)
  const sheenRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const area = areaRef.current
    const frame = frameRef.current
    const sheen = sheenRef.current

    if (!area || !frame || !sheen || isReduced) return

    const current = { x: 0, y: 0 }
    const target = { x: 0, y: 0 }
    let rect = frame.getBoundingClientRect()
    let raf = 0

    const tick = () => {
      current.x += (target.x - current.x) * 0.1
      current.y += (target.y - current.y) * 0.1
      frame.style.transform = `perspective(1800px) rotateX(${current.x * TILT.x}deg) rotateY(${current.y * TILT.y}deg)`
      sheen.style.transform = `translateX(${current.y * 70}%)`

      const isSettled = Math.abs(target.x - current.x) + Math.abs(target.y - current.y) < 0.002

      raf = isSettled ? 0 : requestAnimationFrame(tick)
    }

    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }

    const handleMeasure = () => {
      rect = frame.getBoundingClientRect()
    }

    const handleMove = (event: globalThis.PointerEvent) => {
      if (event.pointerType === 'touch') return

      target.y = clamp((event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2))
      target.x = -clamp((event.clientY - rect.top) / 420)
      start()
    }

    const handleLeave = () => {
      target.x = 0
      target.y = 0
      start()
    }

    // The window is still rising when this runs, so measure again once its entrance has settled
    const settleTimer = window.setTimeout(handleMeasure, 1200)

    area.addEventListener('pointerenter', handleMeasure)
    area.addEventListener('pointermove', handleMove)
    area.addEventListener('pointerleave', handleLeave)
    window.addEventListener('scroll', handleMeasure, { passive: true })
    window.addEventListener('resize', handleMeasure)

    return () => {
      window.clearTimeout(settleTimer)
      cancelAnimationFrame(raf)
      area.removeEventListener('pointerenter', handleMeasure)
      area.removeEventListener('pointermove', handleMove)
      area.removeEventListener('pointerleave', handleLeave)
      window.removeEventListener('scroll', handleMeasure)
      window.removeEventListener('resize', handleMeasure)
    }
  }, [areaRef, isReduced])

  return (
    <div ref={frameRef} data-glow-ignore className='relative will-change-transform'>
      {children}
      <span aria-hidden className='pointer-events-none absolute inset-x-[18%] top-0 h-[2px] overflow-hidden'>
        <span ref={sheenRef} className='block h-full w-full bg-(image:--mm-sheen)' />
      </span>
    </div>
  )
}

const CaptionTitle = () => {
  let order = 0

  return (
    <h1
      id='mm-title'
      className={cn(
        SANS,
        'text-foreground mt-6 text-[length:clamp(2.6rem,1.2rem_+_5vw,5.4rem)] font-normal tracking-[-0.04em] lg:mt-5 lg:text-[length:min(5.4rem,5.6vw,9.2vh)]',
        'leading-[0.98]'
      )}
    >
      <span className='sr-only'>
        {COPY.titleTop} {COPY.titleBottom}
      </span>
      {LINES.map((words, lineIndex) => (
        <span key={lineIndex} aria-hidden className='block sm:whitespace-nowrap'>
          {words.map((word, wordIndex) => (
            <Fragment key={word}>
              {wordIndex > 0 && ' '}
              <span
                style={{ '--i': order++ } as CSSProperties}
                className={cn(
                  'inline-block animate-[mm-word_0.55s_cubic-bezier(0.22,1,0.36,1)_calc(0.06s_+_var(--i,0)_*_0.03s)_both] motion-reduce:animate-none',
                  lineIndex === 1 && 'bg-(image:--mm-title-fade) bg-clip-text pb-[0.08em] text-transparent'
                )}
              >
                {word}
              </span>
            </Fragment>
          ))}
        </span>
      ))}
    </h1>
  )
}

const HeroSection = () => {
  const areaRef = useRef<HTMLElement>(null)
  const anchorRef = useRef<HTMLDivElement>(null)

  const isReduced = useReducedMotion()
  const isDark = useIsDark()
  const isActive = useActive(areaRef)

  return (
    <section
      ref={areaRef}
      aria-labelledby='mm-title'
      data-active={isActive}
      className='group/hero bg-background relative isolate overflow-hidden pt-(--mm-nav-space) lg:h-dvh lg:min-h-[640px]'
    >
      <HorizonGlow
        areaRef={areaRef}
        anchorRef={anchorRef}
        isReduced={isReduced}
        isDark={isDark}
        className='absolute inset-0 -z-10'
      />

      <div
        className={cn(
          INSET,
          'flex flex-col items-center pt-[clamp(52px,8vh,92px)] text-center lg:pt-[clamp(24px,4.5vh,60px)]'
        )}
      >
        <Badge
          render={<p />}
          style={{ '--d': '0.05s' } as CSSProperties}
          className={cn(
            RISE,
            'text-foreground/90 relative isolate h-auto gap-2.5 overflow-hidden rounded-[10px] border-0 bg-(--mm-badge) px-3.5 py-[7px] text-[13px] leading-[1.5] font-normal shadow-(--mm-badge-shadow)'
          )}
        >
          <span
            aria-hidden
            className={cn(
              'absolute top-1/2 left-1/2 -z-20 aspect-square w-[140%] transform-[translate(-50%,-50%)_rotate(200deg)] animate-[mm-spin_3.6s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_250deg,rgb(255_77_148/0.9)_310deg,#ffe3ef_336deg,transparent_360deg)] motion-reduce:animate-none',
              PAUSE_IDLE
            )}
          />
          <span aria-hidden className='absolute inset-px -z-10 rounded-[9px] bg-(image:--mm-badge-fill)' />
          <span aria-hidden className={cn(GLOW_DOT, 'size-[7px]', PAUSE_IDLE, 'motion-reduce:animate-none')} />
          {COPY.eyebrow}
        </Badge>

        <CaptionTitle />

        <p
          style={{ '--d': '0.2s' } as CSSProperties}
          className={cn(
            RISE,
            'mt-5 max-w-[34rem] text-[16px] leading-[1.6] text-(--mm-lede) text-shadow-[(--mm-lede-shadow)] sm:text-[17px]'
          )}
        >
          {COPY.subtext}
        </p>

        <div
          style={{ '--d': '0.28s' } as CSSProperties}
          className={cn(
            RISE,
            "relative isolate mt-8 flex flex-col items-center gap-3.5 before:pointer-events-none before:absolute before:top-[-48px] before:left-1/2 before:z-[-1] before:h-[200px] before:w-[min(760px,140%)] before:-translate-x-1/2 before:bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--background)_72%,transparent),color-mix(in_srgb,var(--background)_40%,transparent)_60%,transparent)] before:content-[''] lg:mt-7"
          )}
        >
          <RecordButton href='#start' label={COPY.primary} hoverLabel={COPY.primaryHover} />
          <ul className='flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[13.5px] text-(--mm-note) text-shadow-[(--mm-note-shadow)]'>
            <li className='flex items-center gap-2'>
              <span
                aria-hidden
                className='bg-primary grid size-4 place-items-center rounded-full text-white shadow-[0_0_10px_rgb(255_77_148/0.6)]'
              >
                <CheckGlyph className='size-2.5' />
              </span>
              {COPY.note}
            </li>
            <li className='flex items-center gap-2'>
              <span
                aria-hidden
                className='bg-primary grid size-4 place-items-center rounded-full text-white shadow-[0_0_10px_rgb(255_77_148/0.6)]'
              >
                <CheckGlyph className='size-2.5' />
              </span>
              Works with {COPY.works.join(', ')}
            </li>
          </ul>
        </div>
      </div>

      <div
        ref={anchorRef}
        className={cn(
          INSET,
          'mx-auto mt-[clamp(110px,15vh,170px)] max-w-[1240px] perspective-[1600px] lg:mt-[clamp(52px,7.5vh,100px)]'
        )}
      >
        <div className='origin-top animate-[mm-window-in_0.8s_cubic-bezier(0.22,1,0.36,1)_0.25s_both] motion-reduce:animate-none'>
          <TiltFrame areaRef={areaRef} isReduced={isReduced}>
            <AppWindow isReduced={isReduced} />
          </TiltFrame>
        </div>
      </div>

      <div
        aria-hidden
        className='pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(0deg,var(--background)_10%,transparent)] lg:h-24'
      />
    </section>
  )
}

const HeroSection63 = () => (
  <MotionConfig reducedMotion='user'>
    <link rel='preconnect' href='https://fonts.googleapis.com' />
    <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
    <link rel='stylesheet' href={FONTS_URL} precedence='default' />
    <style href='hero-section-63-fallback-faces' precedence='default'>
      {FALLBACK_FACES}
    </style>
    <style href='hero-section-63-keyframes' precedence='default'>
      {KEYFRAMES}
    </style>
    <div
      id='top'
      className={cn(
        SANS,
        'bg-background text-foreground relative min-h-dvh w-full antialiased [--mm-nav-space:72px] lg:[--mm-nav-space:80px] [&_:is(a,button)]:touch-manipulation [&_:is(a,button)]:[-webkit-tap-highlight-color:transparent]',
        'leading-[1.5]'
      )}
    >
      <Header />
      <main id='main' className='-mt-(--mm-nav-space)'>
        <HeroSection />
      </main>
    </div>
  </MotionConfig>
)

export default HeroSection63
