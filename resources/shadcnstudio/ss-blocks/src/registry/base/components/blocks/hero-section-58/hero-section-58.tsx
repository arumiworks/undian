'use client'

// React Imports
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { CSSProperties, PointerEvent, RefObject } from 'react'

// Third-party Imports
import { AnimatePresence, LazyMotion, MotionConfig, domMax, m, useSpring } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import OrreryLogoClaude from '@/assets/svg/orrery-logo-claude'
import OrreryLogoFigma from '@/assets/svg/orrery-logo-figma'
import OrreryLogoFramer from '@/assets/svg/orrery-logo-framer'
import OrreryLogoNextjs from '@/assets/svg/orrery-logo-nextjs'
import OrreryLogoReact from '@/assets/svg/orrery-logo-react'
import OrreryLogoTailwind from '@/assets/svg/orrery-logo-tailwind'
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import GravityWord from '@/components/shadcn-studio/blocks/hero-section-58/gravity-word'
import Header from '@/components/shadcn-studio/blocks/hero-section-58/header'
import type { NavigationType } from '@/components/shadcn-studio/blocks/hero-section-58/header'
import PlanetStage from '@/components/shadcn-studio/blocks/hero-section-58/planet'
import SectionPreview from '@/components/shadcn-studio/blocks/hero-section-58/section-preview'

// Data Imports
import {
  DISPLAY,
  FONTS_URL,
  FRAME,
  GRAIN,
  INSET,
  KEY,
  KEYFRAMES,
  LOOP,
  MONO,
  PLANET,
  RISE,
  SANS,
  SERIF_WORD,
  TEAM,
  WIDE_LAYOUT,
  WORK,
  clamp
} from '@/components/shadcn-studio/blocks/hero-section-58/data'
import type { BoxType, PlanetHandleType } from '@/components/shadcn-studio/blocks/hero-section-58/data'

export type HeroContentType = {
  eyebrow: { lead: string; rest: string; meta: string }
  lines: [string, string]
  subtext: string
  primary: { label: string; href: string }
  secondary: { label: string; href: string }
  booking: { title: string; note: string; action: { label: string; href: string } }
  workLabel: string
  services: string[]
  library: { label: string; title: string; action: string; href: string }
  hint: string
}

type LayoutType = { radius: number; gap: number; column: number; below: number }

const ease = [0.22, 1, 0.36, 1] as const

const STACK: { name: string; Logo: typeof OrreryLogoReact }[] = [
  { name: 'Figma', Logo: OrreryLogoFigma },
  { name: 'React', Logo: OrreryLogoReact },
  { name: 'Framer', Logo: OrreryLogoFramer },
  { name: 'Next.js', Logo: OrreryLogoNextjs },
  { name: 'Claude', Logo: OrreryLogoClaude },
  { name: 'Tailwind CSS', Logo: OrreryLogoTailwind }
]

const LIBRARY_PREVIEW = [WORK[1], WORK[4], WORK[3]]

const GUTTER = 18
const BELOW = 44
const EDGE = 68

const CORNER = 'hidden min-[1280px]:[@media(min-height:800px)]:flex'

const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-solid focus-visible:outline-foreground'

const CARD =
  'group h-auto min-h-0 rounded-[18px] border-0 text-base leading-[1.5] font-normal whitespace-normal transition-transform duration-200 ease-[ease] hover:-translate-y-0.5 hover:bg-[#f3f2ee] active:not-aria-[haspopup]:translate-y-0'

const CTA =
  'group h-[52px] gap-3 rounded-[14px] border-0 px-4! text-[15px] leading-[1.5] font-medium whitespace-nowrap transition-transform duration-150 ease-[ease] hover:-translate-y-px'

const rise = (delay: number) => ({ '--or-rise-delay': `${delay}s` }) as CSSProperties

const subscribeToVisibility = (onChange: () => void) => {
  document.addEventListener('visibilitychange', onChange)

  return () => document.removeEventListener('visibilitychange', onChange)
}

const useActive = (ref: RefObject<Element | null>) => {
  const [isOnScreen, setIsOnScreen] = useState(false)

  const isTabVisible = useSyncExternalStore(
    subscribeToVisibility,
    () => !document.hidden,
    () => true
  )

  useEffect(() => {
    const element = ref.current

    if (!element) return

    const observer = new IntersectionObserver(([entry]) => setIsOnScreen(entry.isIntersecting))

    observer.observe(element)

    return () => observer.disconnect()
  }, [ref])

  return isOnScreen && isTabVisible
}

const useMediaQuery = (query: string) =>
  useSyncExternalStore(
    onChange => {
      const list = window.matchMedia(query)

      list.addEventListener('change', onChange)

      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => false
  )

const LogoOrbit = ({ tileRefs }: { tileRefs: RefObject<(HTMLDivElement | null)[]> }) => {
  return (
    <div className='pointer-events-none absolute inset-0' aria-hidden>
      {STACK.map(({ name, Logo }, index) => (
        <div
          key={name}
          ref={node => {
            tileRefs.current[index] = node
          }}
          className='absolute top-0 left-0 opacity-0 will-change-transform'
        >
          <div
            className={cn(
              'grid size-[52px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[15px]',
              'bg-[linear-gradient(170deg,#ffffff_0%,#f3f2ee_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/1),0_0_0_1px_rgb(17_17_20/0.08),0_12px_24px_-12px_rgb(10_12_30/0.45)]'
            )}
          >
            <Logo className='h-[24px] w-auto max-w-[28px]' />
          </div>
        </div>
      ))}
    </div>
  )
}

const BookingCard = ({ booking, className }: { booking: HeroContentType['booking']; className?: string }) => (
  <Button
    variant='ghost'
    render={<a href={booking.action.href} />}
    nativeButton={false}
    className={cn(CARD, KEY, FOCUS, 'justify-start gap-3 py-2.5 pr-3! pl-3! sm:gap-3.5 sm:pr-2.5!', className)}
  >
    <span className='flex shrink-0 -space-x-3 sm:-space-x-2.5'>
      {TEAM.map(person => (
        <img
          key={person.name}
          src={person.photo}
          alt={person.name}
          width={120}
          height={120}
          loading='lazy'
          decoding='async'
          className='size-8 rounded-full object-cover ring-2 ring-white sm:size-9'
        />
      ))}
    </span>
    <span className='min-w-0 text-left leading-tight'>
      <span className='flex items-center gap-1.5 text-[13.5px] font-medium text-balance sm:text-[14px] sm:whitespace-nowrap'>
        <span className='relative flex size-1.5 shrink-0' aria-hidden>
          <span
            className={cn(
              'absolute inset-0 animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:hidden',
              LOOP
            )}
          />
          <span className='relative size-1.5 rounded-full bg-emerald-500' />
        </span>
        {booking.title}
      </span>
      <span className='mt-0.5 block text-[12px] text-(--or-grey)'>{booking.note}</span>
    </span>
    <span className='bg-foreground text-primary-foreground ml-1 hidden h-9 shrink-0 items-center gap-1 rounded-[11px] px-4 text-[13px] font-medium whitespace-nowrap sm:inline-flex'>
      {booking.action.label}
      <IconPlaceholder
        lucide='ArrowUpRightIcon'
        tabler='IconArrowUpRight'
        hugeicons='ArrowUpRight01Icon'
        phosphor='ArrowUpRightIcon'
        remixicon='RiArrowRightUpLine'
        aria-hidden
        className='size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
      />
    </span>
  </Button>
)

const HeroSection = ({ content, active }: { content: HeroContentType; active: boolean }) => {
  const { eyebrow, lines, subtext, primary, secondary, booking, workLabel, services, library, hint } = content

  const [heroSize, setHeroSize] = useState({ width: 0, height: 0 })
  const [layout, setLayout] = useState<LayoutType | null>(null)
  const [front, setFront] = useState(0)
  const [hovered, setHovered] = useState<number | null>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [openedFrom, setOpenedFrom] = useState<BoxType | null>(null)

  const sectionRef = useRef<HTMLElement>(null)
  const canvasBoxRef = useRef<HTMLDivElement>(null)
  const planetRef = useRef<PlanetHandleType | null>(null)
  const logoRefs = useRef<(HTMLDivElement | null)[]>([])

  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)')
  const cursorX = useSpring(0, { stiffness: 520, damping: 42 })
  const cursorY = useSpring(0, { stiffness: 520, damping: 42 })

  const work = WORK[front]
  const cursorLabel = hovered === null ? null : `View ${WORK[hovered].name}`
  const leftWords = lines[0].split(' ')
  const rightWords = lines[1].split(' ')
  const accentWord = rightWords[rightWords.length - 1]

  const layoutVars = (
    layout
      ? {
          '--or-gap': `${layout.gap}px`,
          '--or-col': `${layout.column}px`,
          '--or-side': `${Math.max(160, layout.column - EDGE)}px`,
          '--or-word': `${clamp(layout.column / 4.3, 40, 156)}px`,
          '--or-below': `${layout.below}px`
        }
      : {}
  ) as CSSProperties

  useEffect(() => {
    const section = sectionRef.current
    const box = canvasBoxRef.current

    if (!section || !box) return

    const observer = new ResizeObserver(() => {
      const wide = window.matchMedia('(min-width: 1024px)').matches
      const width = box.clientWidth
      const height = box.clientHeight
      const radius = Math.min(width * (wide ? PLANET.width : 0.32), height * PLANET.height)
      const gap = radius * PLANET.clear + GUTTER

      setHeroSize({ width: section.clientWidth, height: section.clientHeight })
      setLayout({ radius, gap, column: width / 2 - gap, below: height / 2 + radius + BELOW })
    })

    observer.observe(section)
    observer.observe(box)

    return () => observer.disconnect()
  }, [])

  const handleOpen = (index: number, box: BoxType) => {
    const section = sectionRef.current?.getBoundingClientRect()
    const canvas = canvasBoxRef.current?.getBoundingClientRect()
    const dx = section && canvas ? canvas.left - section.left : 0
    const dy = section && canvas ? canvas.top - section.top : 0

    setOpenedFrom({ ...box, left: box.left + dx, top: box.top + dy })
    setHovered(null)
    setOpen(index)
    planetRef.current?.turnTo(index)
  }

  const handleClose = useCallback(() => setOpen(null), [])

  const handleStep = useCallback(
    (direction: 1 | -1) => {
      if (open === null) return

      const next = (open + direction + WORK.length) % WORK.length

      planetRef.current?.turnTo(next)
      setOpen(next)
    },
    [open]
  )

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!finePointer) return

    const rect = event.currentTarget.getBoundingClientRect()

    cursorX.set(event.clientX - rect.left)
    cursorY.set(event.clientY - rect.top)
  }

  return (
    <section
      ref={sectionRef}
      id='top'
      aria-labelledby='or-title'
      onPointerMove={handlePointerMove}
      className={cn(
        'relative isolate flex min-h-[max(calc(100dvh_-_var(--or-nav)),640px)] flex-col overflow-hidden lg:block',
        WIDE_LAYOUT
      )}
      style={layoutVars}
    >
      <div className={cn('relative z-30 order-1 lg:absolute lg:inset-x-0 lg:top-0', FRAME)}>
        <div
          className={cn(
            'flex flex-col items-center gap-5 pt-9 lg:flex-row lg:items-start lg:justify-between lg:pt-7',
            INSET
          )}
        >
          <p className={cn('flex items-center gap-3.5 lg:h-14', RISE)} style={rise(0.1)}>
            <span
              className={cn(
                'relative grid h-12 w-[54px] shrink-0 animate-[or-float_5.5s_ease-in-out_0s_infinite_alternate] place-items-center motion-reduce:animate-none',
                LOOP
              )}
              aria-hidden
            >
              <span className='border-foreground/55 absolute inset-x-[3px] inset-y-[10px] rotate-[-30deg] rounded-[50%] border-[1.5px] shadow-[0_0_4px_rgb(254_254_254/0.9)]' />
              <span className='relative size-[30px] rounded-full bg-[radial-gradient(circle_at_34%_30%,#b4c1ff_0%,#6b82ff_28%,var(--primary)_58%,#2534c4_100%)] shadow-[inset_-3px_-4px_8px_rgb(18_26_110/0.35),0_6px_14px_-6px_rgb(61_90_254/0.7)]' />
              <span className='border-foreground/55 absolute inset-x-[3px] inset-y-[10px] rotate-[-30deg] rounded-[50%] border-[1.5px] shadow-[0_0_4px_rgb(254_254_254/0.9)] [clip-path:inset(50%_0_0_0)]' />
            </span>
            <span className='flex flex-col gap-1.5'>
              <span className='text-foreground text-[15px] leading-none font-medium tracking-[-0.01em] sm:text-[16px]'>
                {eyebrow.lead}{' '}
                <span className={cn(SERIF_WORD, 'text-muted-foreground text-[1.18em]')}>{eyebrow.rest}</span>
              </span>
              <span
                className={cn(MONO, 'text-muted-foreground text-[10.5px] leading-none tracking-[0.14em] uppercase')}
              >
                {eyebrow.meta}
              </span>
            </span>
          </p>

          <div className={cn(RISE, CORNER)} style={rise(0.55)}>
            <BookingCard booking={booking} />
          </div>
        </div>
      </div>

      <div className='pointer-events-none relative z-30 order-2 lg:absolute lg:inset-x-0 lg:top-0 lg:bottom-[19%]'>
        <h1
          id='or-title'
          className={cn(
            DISPLAY,
            INSET,
            'mt-5 text-center text-[clamp(2.6rem,11vw,4.5rem)] leading-[0.9] font-bold tracking-[-0.05em] lg:mt-0 lg:px-0 lg:text-(length:--or-word)'
          )}
        >
          <span
            style={rise(0.15)}
            className={cn(
              'block lg:absolute lg:top-1/2 lg:right-[calc(50%_+_var(--or-gap))] lg:w-(--or-col) lg:-translate-y-1/2 lg:text-right',
              RISE
            )}
          >
            {leftWords.map((word, index) => (
              <span key={word} className={cn('lg:block', index > 0 && SERIF_WORD)}>
                {word}{' '}
              </span>
            ))}
          </span>
          <span
            style={rise(0.25)}
            className={cn(
              'block lg:absolute lg:top-1/2 lg:left-[calc(50%_+_var(--or-gap))] lg:w-(--or-col) lg:-translate-y-1/2 lg:text-left',
              RISE
            )}
          >
            {rightWords.slice(0, -1).map(word => (
              <span key={word} className={cn(SERIF_WORD, 'lg:block')}>
                {word}{' '}
              </span>
            ))}
            <span className='lg:block'>
              <GravityWord word={accentWord} interactive={finePointer && !reduceMotion} />
            </span>
          </span>
        </h1>

        <ol
          style={rise(0.35)}
          className={cn(
            MONO,
            'text-muted-foreground absolute top-[calc(50%_+_var(--or-word)_*_0.9_+_30px)] right-[calc(50%_+_var(--or-gap))] hidden w-(--or-side) text-right text-[12px] tracking-[0.12em] uppercase xl:block',
            RISE
          )}
          aria-label='What we make'
        >
          {services.map((service, index) => (
            <li key={service} className='border-border flex items-center justify-end gap-3 border-b py-2 last:border-0'>
              {service}
              <span className='text-primary tabular-nums'>{String(index + 1).padStart(2, '0')}</span>
            </li>
          ))}
        </ol>
        <p
          style={rise(0.4)}
          className={cn(
            'text-muted-foreground absolute top-[calc(50%_+_var(--or-word)_*_0.9_+_34px)] left-[calc(50%_+_var(--or-gap))] hidden max-w-[22rem] text-[16px] leading-[1.6] text-pretty xl:block xl:w-(--or-side)',
            RISE
          )}
        >
          {subtext}
        </p>
      </div>

      <div
        ref={canvasBoxRef}
        className={cn(
          'relative z-20 order-3 mx-auto aspect-square w-full max-w-[520px] lg:absolute lg:inset-x-0 lg:top-0 lg:bottom-[19%] lg:mx-0 lg:aspect-auto lg:w-auto lg:max-w-none',
          hovered !== null && finePointer && 'cursor-none'
        )}
      >
        {layout && (
          <div
            className='bg-foreground/20 pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-[50%] blur-2xl'
            style={{
              top: `calc(50% + ${layout.radius * 1.02}px)`,
              width: layout.radius * 1.3,
              height: layout.radius * 0.16
            }}
            aria-hidden
          />
        )}
        {layout && (
          <PlanetStage
            active={active}
            handleRef={planetRef}
            logoRefs={logoRefs}
            radius={layout.radius}
            paused={open !== null}
            reduceMotion={reduceMotion}
            onFront={setFront}
            onHover={setHovered}
            onOpen={handleOpen}
          />
        )}
        <LogoOrbit tileRefs={logoRefs} />
      </div>

      <div
        style={rise(0.4)}
        className={cn(
          'relative z-30 order-4 mx-auto flex max-w-[42rem] flex-col items-center text-center max-sm:mx-3 lg:absolute lg:inset-x-0 lg:top-(--or-below)',
          INSET,
          RISE
        )}
      >
        <p className='text-muted-foreground mb-6 text-[16px] leading-[1.6] text-balance sm:text-[17px] xl:hidden'>
          {subtext}
        </p>
        <div className='flex w-full max-w-[22rem] flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center sm:justify-center'>
          <Button
            render={<a href={primary.href} />}
            nativeButton={false}
            className={cn(
              CTA,
              FOCUS,
              'bg-foreground text-primary-foreground shadow-[0_14px_28px_-14px_rgb(17_17_20/0.75)] active:translate-y-px'
            )}
          >
            {primary.label}
            <span className='bg-primary grid size-8 place-items-center rounded-[9px] text-white'>
              <IconPlaceholder
                lucide='ArrowRightIcon'
                tabler='IconArrowRight'
                hugeicons='ArrowRight02Icon'
                phosphor='ArrowRightIcon'
                remixicon='RiArrowRightLine'
                aria-hidden
                className='size-4 transition-transform duration-300 group-hover:translate-x-0.5'
              />
            </span>
          </Button>
          <Button
            variant='ghost'
            render={<a href={secondary.href} />}
            nativeButton={false}
            className={cn(
              CTA,
              KEY,
              FOCUS,
              'text-foreground gap-0 hover:bg-[#f3f2ee] active:not-aria-[haspopup]:translate-y-0'
            )}
          >
            {secondary.label}
          </Button>
        </div>
      </div>

      <div
        className={cn('relative z-30 order-5 mt-8 lg:absolute lg:bottom-0 lg:left-0 lg:mt-0', FRAME, RISE)}
        style={rise(0.55)}
      >
        <div
          className={cn(
            'flex justify-center pb-6 lg:hidden lg:pb-8 min-[1280px]:[@media(min-height:800px)]:flex',
            INSET
          )}
        >
          <div
            className={cn(
              KEY,
              'flex w-full max-w-[22rem] items-center gap-3 rounded-[18px] p-2.5 pr-4 sm:gap-3.5 sm:pr-5 lg:w-auto lg:max-w-none'
            )}
          >
            <div className='relative h-[46px] w-[66px] shrink-0 overflow-hidden rounded-[11px] bg-white sm:h-[52px] sm:w-[84px]'>
              <AnimatePresence initial={false} mode='popLayout'>
                <m.img
                  key={work.slug}
                  src={work.image}
                  alt=''
                  width={960}
                  height={600}
                  loading='lazy'
                  decoding='async'
                  className='absolute inset-0 size-full object-cover object-top'
                  initial={{ opacity: 0, scale: 1.08 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease }}
                />
              </AnimatePresence>
            </div>
            <div className='min-w-0 flex-1'>
              <p className={cn(MONO, 'text-[10.5px] tracking-[0.16em] text-(--or-grey) uppercase')}>{workLabel}</p>
              <div className='relative mt-0.5 h-6 w-full overflow-hidden lg:w-[13.5rem]'>
                <AnimatePresence initial={false}>
                  <m.p
                    key={work.slug}
                    className='absolute inset-0 truncate text-[15px] leading-6'
                    initial={{ y: 16, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -16, opacity: 0 }}
                    transition={{ duration: 0.35, ease }}
                  >
                    <span
                      className='mr-1.5 inline-block size-1.5 -translate-y-0.5 rounded-full bg-(--tint)'
                      style={{ '--tint': work.tint } as CSSProperties}
                      aria-hidden
                    />
                    <span className={cn(DISPLAY, 'font-bold')}>{work.name}</span>
                    <span className='text-(--or-grey) max-[400px]:hidden'> · {work.kind}</span>
                  </m.p>
                </AnimatePresence>
              </div>
              <p className={cn(MONO, 'text-[10.5px] leading-snug text-(--or-grey)')}>{hint}</p>
            </div>
          </div>
        </div>
      </div>

      <div className={cn('absolute right-0 bottom-0 z-30', FRAME, RISE)} style={rise(0.6)}>
        <div className={cn('pb-8', CORNER, INSET)}>
          <Button
            variant='ghost'
            render={<a href={library.href} />}
            nativeButton={false}
            className={cn(CARD, KEY, FOCUS, 'gap-4 p-2.5! pr-5!')}
          >
            <span className='relative h-[52px] w-[96px] shrink-0'>
              {LIBRARY_PREVIEW.map((item, index) => (
                <img
                  key={item.slug}
                  src={item.image}
                  alt=''
                  width={960}
                  height={600}
                  loading='lazy'
                  decoding='async'
                  className='absolute top-1/2 h-[42px] w-[66px] rounded-[8px] object-cover object-top shadow-[0_0_0_1px_rgb(17_17_20/0.08),0_6px_14px_-8px_rgb(17_17_20/0.5)] transition-transform duration-300 ease-out'
                  style={{
                    left: index * 15,
                    translate: `0 -50%`,
                    rotate: `${(index - 1) * 6}deg`,
                    zIndex: index
                  }}
                />
              ))}
            </span>
            <span className='text-left leading-tight'>
              <span className={cn(MONO, 'block text-[10.5px] tracking-[0.16em] text-(--or-grey) uppercase')}>
                {library.label}
              </span>
              <span className='mt-1 block text-[15px]'>
                <span className={cn(DISPLAY, 'font-bold')}>{WORK.length}</span> {library.title}
              </span>
              <span className='text-primary mt-0.5 flex items-center gap-1 text-[12.5px] font-medium'>
                {library.action}
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                  aria-hidden
                  className='size-3.5 transition-transform duration-300 group-hover:translate-x-0.5'
                />
              </span>
            </span>
          </Button>
        </div>
      </div>

      <div className={cn('relative z-30 order-6 pb-9 lg:hidden', FRAME)}>
        <div className={cn('flex justify-center', INSET)}>
          <BookingCard booking={booking} className='w-full max-w-[22rem] sm:w-auto sm:max-w-none' />
        </div>
      </div>

      <AnimatePresence>
        {finePointer && cursorLabel && open === null && (
          <m.div
            key='cursor'
            className='pointer-events-none absolute top-0 left-0 z-[250]'
            style={{ x: cursorX, y: cursorY }}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.18 }}
            aria-hidden
          >
            <span className='bg-foreground text-primary-foreground flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-medium whitespace-nowrap shadow-[0_10px_24px_-10px_rgb(17_17_20/0.6)]'>
              <span className='bg-primary size-1.5 rounded-full' />
              {cursorLabel}
            </span>
          </m.div>
        )}
      </AnimatePresence>

      <SectionPreview
        index={open}
        from={openedFrom}
        to={openedFrom}
        width={heroSize.width}
        height={heroSize.height}
        onClose={handleClose}
        onStep={handleStep}
      />
    </section>
  )
}

const Orrery = ({ navigation, content }: { navigation: NavigationType; content: HeroContentType }) => {
  const rootRef = useRef<HTMLDivElement>(null)

  const active = useActive(rootRef)

  return (
    <>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-58-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>

      <LazyMotion features={domMax} strict>
        <MotionConfig reducedMotion='user'>
          <div
            ref={rootRef}
            data-active={active}
            className={cn(
              'group/hero relative isolate min-h-dvh antialiased [text-rendering:auto]',
              '[--or-centre:calc(var(--or-nav)_+_178px_+_50vw)] [--or-nav:76px] sm:[--or-nav:80px] lg:[--or-centre:calc(var(--or-nav)_+_max(100dvh_-_var(--or-nav),640px)_*_0.405)]',
              SANS
            )}
          >
            <div className='pointer-events-none absolute inset-0 overflow-hidden' aria-hidden>
              <div className='absolute inset-0 bg-[linear-gradient(to_bottom,#dce6f4_0%,#ecf0f6_34%,#f7f3ec_68%,#f2ebe1_100%)]' />
              <div
                className={cn(
                  'absolute top-(--or-centre) left-1/2 size-[110vmin] [translate:-50%_-50%] animate-[or-breathe_10s_ease-in-out_infinite_alternate] rounded-full bg-[radial-gradient(circle,#fffdf7_0%,rgb(255_250_238/0.85)_28%,rgb(255_246_230/0.35)_48%,transparent_68%)] motion-reduce:animate-none',
                  LOOP
                )}
              />
              <div className='absolute inset-x-0 bottom-0 h-[38%] bg-[linear-gradient(to_top,rgb(240_220_196/0.45),transparent)]' />
              <div className={cn('absolute inset-0 opacity-5 mix-blend-multiply', GRAIN)} />
            </div>
            <Header navigation={navigation} active={active} />
            <main>
              <HeroSection content={content} active={active} />
            </main>
          </div>
        </MotionConfig>
      </LazyMotion>
    </>
  )
}

export default Orrery
