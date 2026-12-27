'use client'

import { lazy, Suspense, useRef, useState, useSyncExternalStore } from 'react'
import type { ComponentProps, CSSProperties } from 'react'

import { flushSync } from 'react-dom'

import { motion, MotionConfig, useMotionValue } from 'motion/react'
import { useTheme } from 'next-themes'

import { cn } from '@/lib/utils'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import FrameViewer from '@/components/shadcn-studio/blocks/hero-section-64/frame-viewer'
import Navbar from '@/components/shadcn-studio/blocks/hero-section-64/header'
import ServiceWord from '@/components/shadcn-studio/blocks/hero-section-64/service-word'

import {
  CLIENTS,
  EASE,
  FONTS_URL,
  HERO,
  KEYFRAMES,
  SANS,
  WORKS,
  useActive,
  useIsDark,
  useReducedMotion
} from '@/components/shadcn-studio/blocks/hero-section-64/data'
import type { FrameRectType } from '@/components/shadcn-studio/blocks/hero-section-64/data'

// TypeScript 5.5's DOM types don't include the View Transitions API
type ViewTransitionDocumentType = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void> }
}

const LazyPhotoStream = lazy(() => import('@/components/shadcn-studio/blocks/hero-section-64/photo-stream'))

const subscribe = () => () => {}

const PhotoStream = (props: ComponentProps<typeof LazyPhotoStream>) => {
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )

  return isClient ? (
    <Suspense fallback={null}>
      <LazyPhotoStream {...props} />
    </Suspense>
  ) : null
}

const SparkGlyph = ({ className }: { className?: string }) => (
  <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden className={className}>
    <path d='M12 0C12 6.6 17.4 12 24 12C17.4 12 12 17.4 12 24C12 17.4 6.6 12 0 12C6.6 12 12 6.6 12 0Z' />
  </svg>
)

const StarGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='StarIcon'
    tabler='IconStar'
    hugeicons='StarIcon'
    phosphor='StarIcon'
    remixicon='RiStarFill'
    aria-hidden
    className={className}
  />
)

const CELLS = [
  { column: 3, row: 2, delay: 0, length: 9, narrow: '@max-[144px]:hidden' },
  { column: 9, row: 1, delay: 2.5, length: 11, narrow: '@max-[432px]:hidden' },
  { column: 15, row: 3, delay: 5, length: 8.5, narrow: '@max-[720px]:hidden' },
  { column: 20, row: 2, delay: 1.5, length: 12, narrow: '@max-[960px]:hidden' },
  { column: 6, row: 6, delay: 4, length: 10, narrow: '@max-[288px]:hidden' },
  { column: 13, row: 7, delay: 7, length: 9.5, narrow: '@max-[624px]:hidden' },
  { column: 18, row: 8, delay: 3, length: 13, narrow: '@max-[864px]:hidden' },
  { column: 22, row: 5, delay: 6, length: 10.5, narrow: '@max-[1056px]:hidden' },
  { column: 2, row: 9, delay: 8, length: 12, narrow: '@max-[96px]:hidden' },
  { column: 10, row: 10, delay: 1, length: 11.5, narrow: '@max-[480px]:hidden' }
]

const SPARKS = [
  { column: 7, row: 3, delay: 2, length: 10, narrow: '@max-[331px]:hidden' },
  { column: 17, row: 6, delay: 6, length: 12, narrow: '@max-[811px]:hidden' },
  { column: 12, row: 1, delay: 9, length: 14, narrow: '@max-[571px]:hidden' }
]

const RUNS = [
  { row: 4, delay: 0, length: 14 },
  { row: 9, delay: 6, length: 18 },
  { column: 19, delay: 3, length: 16, narrow: '@max-[912px]:hidden' }
]

const LOOP = 'group-data-[active=false]/hero:[animation-play-state:paused] motion-reduce:hidden'

const timing = (delay: number, length: number) =>
  ({ animationDelay: `${delay}s`, animationDuration: `${length}s` }) as CSSProperties

const at = (column: number, row: number) => ({ '--x': column, '--y': row }) as CSSProperties

const GridBackdrop = () => {
  return (
    <motion.div
      aria-hidden
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.6, delay: 0.3 }}
      className='@container pointer-events-none absolute inset-x-(--g) top-16 bottom-14 overflow-hidden bg-[linear-gradient(to_right,var(--mr-grid)_1px,transparent_1px),linear-gradient(to_bottom,var(--mr-grid)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_75%_70%_at_55%_40%,#000_35%,transparent_100%)] bg-size-[var(--cell)_var(--cell)] [--cell:48px] lg:top-[72px] lg:bottom-16 lg:[--cell:56px]'
    >
      {CELLS.map(cell => (
        <span
          key={`${cell.column}-${cell.row}`}
          style={{ ...at(cell.column, cell.row), ...timing(cell.delay, cell.length) }}
          className={cn(
            'bg-primary/[0.07] absolute top-[calc(var(--y)*var(--cell)+1px)] left-[calc(var(--x)*var(--cell)+1px)] size-[calc(var(--cell)-1px)] animate-[mr-blink_10s_ease-in-out_infinite] opacity-0',
            LOOP,
            cell.narrow
          )}
        />
      ))}

      {SPARKS.map(spark => (
        <span
          key={`${spark.column}-${spark.row}`}
          style={{ ...at(spark.column, spark.row), ...timing(spark.delay, spark.length) }}
          className={cn(
            'absolute top-[calc(var(--y)*var(--cell))] left-[calc(var(--x)*var(--cell))] size-2.5 -translate-1/2 animate-[mr-blink_10s_ease-in-out_infinite] opacity-0',
            LOOP,
            spark.narrow
          )}
        >
          <SparkGlyph className='text-primary/70 size-full' />
        </span>
      ))}

      {RUNS.map(run =>
        run.row === undefined ? (
          <span
            key={`column-${run.column}`}
            style={at(run.column ?? 0, 0)}
            className={cn('absolute inset-y-0 left-[calc(var(--x)*var(--cell))] w-px', run.narrow)}
          >
            <span
              style={timing(run.delay, run.length)}
              className={cn(
                'absolute inset-x-0 top-0 h-1/5 animate-[mr-run-down_16s_ease-in-out_infinite] bg-[linear-gradient(to_bottom,transparent,rgb(255_77_46/0.45),transparent)]',
                LOOP
              )}
            />
          </span>
        ) : (
          <span
            key={`row-${run.row}`}
            style={at(0, run.row ?? 0)}
            className='absolute inset-x-0 top-[calc(var(--y)*var(--cell))] h-px'
          >
            <span
              style={timing(run.delay, run.length)}
              className={cn(
                'absolute inset-y-0 left-0 w-1/5 animate-[mr-run-across_14s_ease-in-out_infinite] bg-[linear-gradient(to_right,transparent,rgb(255_77_46/0.45),transparent)]',
                LOOP
              )}
            />
          </span>
        )
      )}
    </motion.div>
  )
}

type ViewerType = { tile: number; frame: number; originTile: number; origin: FrameRectType }

const LINES = [
  { className: 'inset-y-0 left-(--g) w-px origin-top', scale: 'scaleY', edge: true },
  { className: 'inset-y-0 right-(--g) w-px origin-bottom', scale: 'scaleY', edge: false },
  { className: 'inset-x-0 top-16 h-px origin-left lg:top-[72px]', scale: 'scaleX', edge: false },
  { className: 'inset-x-0 bottom-14 h-px origin-right lg:bottom-16', scale: 'scaleX', edge: false }
]

const MARKS = [
  'left-(--g) top-16 -translate-x-1/2 -translate-y-1/2 lg:top-[72px]',
  'right-(--g) top-16 translate-x-1/2 -translate-y-1/2 lg:top-[72px]',
  'left-(--g) bottom-14 -translate-x-1/2 translate-y-1/2 lg:bottom-16',
  'right-(--g) bottom-14 translate-x-1/2 translate-y-1/2 lg:bottom-16'
]

const DIVIDER = 'h-3 w-px bg-(color:--mr-line)'

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease: EASE }
})

const Hero = () => {
  const [viewer, setViewer] = useState<ViewerType | null>(null)
  const [isClosing, setIsClosing] = useState(false)

  const sectionRef = useRef<HTMLElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLDivElement>(null)

  const { setTheme } = useTheme()
  const isDark = useIsDark()
  const isActive = useActive(sectionRef)
  const reduceMotion = useReducedMotion()
  const pillX = useMotionValue(0)
  const pillY = useMotionValue(0)

  const handleOpen = (tile: number, frame: number, origin: FrameRectType) => {
    setIsClosing(false)
    setViewer({ tile, frame, originTile: tile, origin })
  }

  const handleClose = () => {
    setIsClosing(true)
  }

  const handleClosed = () => {
    setViewer(null)
    setIsClosing(false)
  }

  const handleTheme = (origin: HTMLElement) => {
    const section = sectionRef.current

    const viewDocument = document as ViewTransitionDocumentType

    if (!section || reduceMotion || !viewDocument.startViewTransition) {
      setTheme(isDark ? 'light' : 'dark')

      return
    }

    const box = section.getBoundingClientRect()
    const button = origin.getBoundingClientRect()
    const x = button.left + button.width / 2 - box.left
    const y = button.top + button.height / 2 - box.top
    const radius = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y))

    const transition = viewDocument.startViewTransition(() => flushSync(() => setTheme(isDark ? 'light' : 'dark')))

    transition.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 750, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(mr-hero)' }
        )
      })
      .catch(() => {})
  }

  const handleStep = (direction: number) => {
    setViewer(current =>
      current ? { ...current, tile: (current.tile + direction + WORKS.length) % WORKS.length } : current
    )
  }

  return (
    <section
      ref={sectionRef}
      data-active={isActive && !viewer}
      className='group/hero bg-background text-foreground h-dvh min-h-[640px] [view-transition-name:mr-hero]'
    >
      <div
        ref={panelRef}
        className='relative grid h-full grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden [--g:16px] sm:[--g:32px] lg:[--g:max(40px,calc((100%-1480px)/2))]'
      >
        {LINES.map(line => (
          <motion.span
            key={line.className}
            aria-hidden
            data-stream={line.edge ? 'edge' : undefined}
            initial={{ transform: `${line.scale}(0)` }}
            animate={{ transform: `${line.scale}(1)` }}
            transition={{ duration: 1.4, ease: EASE }}
            className={cn('pointer-events-none absolute bg-(--mr-line)', line.className)}
          />
        ))}

        {MARKS.map((position, index) => (
          <motion.span
            key={position}
            aria-hidden
            initial={{ opacity: 0, transform: 'rotate(-90deg)' }}
            animate={{ opacity: 1, transform: 'rotate(0deg)' }}
            transition={{ duration: 1, delay: 0.9 + index * 0.08, ease: EASE }}
            className={cn('pointer-events-none absolute size-3.5', position)}
          >
            <SparkGlyph className='text-foreground/25 size-full' />
          </motion.span>
        ))}

        <GridBackdrop />

        <PhotoStream
          panelRef={panelRef}
          pillRef={pillRef}
          pillX={pillX}
          pillY={pillY}
          active={isActive}
          reduceMotion={reduceMotion}
          paused={viewer !== null}
          hiddenFrame={viewer && viewer.tile === viewer.originTile ? viewer.frame : -1}
          locked={viewer !== null}
          onOpen={handleOpen}
          dark={isDark}
        />

        <Navbar active={isActive} dark={isDark} onTheme={handleTheme} />

        <div
          data-stream='field'
          className='relative z-10 grid min-h-0 touch-pan-y grid-cols-[minmax(0,1fr)] grid-rows-[minmax(180px,1fr)_auto]'
        >
          <div data-stream='stage' />

          <div
            data-stream='copy'
            className='w-fit max-w-full px-[calc(var(--g)+1.25rem)] pb-10 sm:pb-12 lg:px-[calc(var(--g)+2rem)] lg:pb-14'
          >
            <h1 className='text-foreground font-[family-name:Geist,ui-sans-serif,system-ui,sans-serif] text-[clamp(2.5rem,min(5.4vw,8.6dvh),5.4rem)] leading-[1.06] font-bold tracking-[-0.045em] uppercase'>
              <span className='block animate-[mr-rise_1s_cubic-bezier(0.22,1,0.36,1)_0.15s_both] motion-reduce:animate-none'>
                {HERO.headline.lead}
              </span>
              <span className='block animate-[mr-rise_1s_cubic-bezier(0.22,1,0.36,1)_0.25s_both] whitespace-nowrap motion-reduce:animate-none'>
                {HERO.headline.bridge}{' '}
                <span className='block sm:inline'>
                  <ServiceWord active={isActive && !viewer} reduceMotion={reduceMotion} />
                </span>
              </span>
              <span className='sr-only'>{HERO.headline.words.map(word => word.text).join(', ')}</span>
            </h1>

            <p className='text-muted-foreground mt-6 max-w-[40rem] animate-[mr-rise_0.9s_cubic-bezier(0.22,1,0.36,1)_0.4s_both] text-[17px] leading-[1.6] text-balance [--mr-rise:12px] motion-reduce:animate-none lg:text-[19px]'>
              {HERO.subtext}
            </p>
          </div>
        </div>

        <motion.footer
          {...rise(0.6)}
          className='relative z-20 flex h-14 items-center justify-between gap-6 px-[calc(var(--g)+1.25rem)] text-[12.5px] text-(--mr-grey) lg:h-16 lg:px-[calc(var(--g)+2rem)]'
        >
          <div className='flex min-w-0 items-center gap-4'>
            <span className='flex items-center gap-2'>
              <span aria-hidden className='text-primary flex'>
                {Array.from({ length: HERO.rating.stars }, (_, index) => (
                  <StarGlyph key={index} className='size-3 fill-current' />
                ))}
              </span>
              <span className='text-foreground'>{HERO.rating.score}</span>
              <span className='hidden sm:inline'>{HERO.rating.label}</span>
            </span>
            <span className={DIVIDER} />
            <span className='shrink-0'>{HERO.count}</span>
            <span className={cn(DIVIDER, 'hidden md:block')} />
            <span className='hidden truncate md:inline'>
              {HERO.trusted} <span className='text-muted-foreground'>{CLIENTS.join(' · ')}</span>
            </span>
          </div>

          <a
            href={HERO.contact.href}
            className='hover:text-foreground focus-visible:text-foreground hidden shrink-0 items-center gap-2.5 outline-none lg:flex'
          >
            <span className='size-1.5 rounded-full bg-[#22c55e]' />
            {HERO.contact.status}
            <span className='text-(--mr-line)'>—</span>
            <span className='text-foreground'>
              {HERO.contact.name}, {HERO.contact.role}
            </span>
          </a>
        </motion.footer>

        <motion.div
          ref={pillRef}
          aria-hidden
          data-mode='off'
          style={{ x: pillX, y: pillY }}
          className={cn(
            'group/pill pointer-events-none absolute top-0 left-0 z-30 hidden pointer-fine:block',
            viewer && 'invisible'
          )}
        >
          <span className='bg-foreground group-data-[mode=open]/pill:bg-primary text-background mt-4 ml-4 flex h-7 origin-top-left scale-75 items-center rounded-full px-3 text-[12px] font-medium opacity-0 shadow-[0_8px_20px_-8px_rgb(17_17_17/0.5)] transition-[opacity,scale,background-color] duration-200 group-data-[mode=drag]/pill:scale-100 group-data-[mode=drag]/pill:opacity-100 group-data-[mode=open]/pill:scale-100 group-data-[mode=open]/pill:opacity-100'>
            <span className='group-data-[mode=open]/pill:hidden'>{HERO.pill.drag}</span>
            <span className='hidden group-data-[mode=open]/pill:inline'>{HERO.pill.open} ↗</span>
          </span>
        </motion.div>

        {viewer && (
          <FrameViewer
            tile={viewer.tile}
            origin={viewer.origin}
            originTile={viewer.originTile}
            isClosing={isClosing}
            onClose={handleClose}
            onClosed={handleClosed}
            onStep={handleStep}
          />
        )}
      </div>
    </section>
  )
}

const HeroSection64 = () => {
  return (
    <>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-64-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>

      <MotionConfig reducedMotion='user'>
        <div className={cn('bg-background text-foreground antialiased', SANS)}>
          <Hero />
        </div>
      </MotionConfig>
    </>
  )
}

export default HeroSection64
