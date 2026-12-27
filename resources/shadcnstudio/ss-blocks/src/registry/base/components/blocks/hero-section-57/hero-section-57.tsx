'use client'

// React Imports
import { useEffect, useRef } from 'react'
import type { CSSProperties, ReactNode } from 'react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import SyntraFloorGrid from '@/assets/svg/syntra-floor-grid'
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import CoreVisual from '@/components/shadcn-studio/blocks/hero-section-57/core-visual'
import { FlipLabel } from '@/components/shadcn-studio/blocks/hero-section-57/header'
import type { StageType } from '@/components/shadcn-studio/blocks/hero-section-57/stages'

type MetricType = { value: string; label: string; icon: ReactNode }

type CopyType = {
  eyebrow: string
  headline: string[]
  accentWord: string
  body: string
  primaryCta: { label: string; href: string }
  secondaryCta: { label: string; href: string }
}

export type HeroContentType = {
  copy: CopyType
  metrics: MetricType[]
  stages: StageType[]
}

// Loaded with a <link> React hoists into <head>: a CSS @import in globals.css would land after Tailwind's expanded
// rules, where @import is invalid
const FONTS_URL = 'https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600&display=swap'

// Arial resized to Onest's metrics, so text keeps its size and wrapping when the real font swaps in. A <style> rather
// than registry CSS, which can't hold several @font-face rules
const FALLBACK_FACES = `
@font-face { font-family: 'Sy Sans Fallback'; src: local('Arial'); font-weight: 400 500; size-adjust: 106.81%; ascent-override: 90.81%; descent-override: 28.09%; line-gap-override: 0%; }
@font-face { font-family: 'Sy Sans Fallback'; src: local('Arial Bold'), local('Arial-BoldMT'); font-weight: 600 700; size-adjust: 99.72%; ascent-override: 97.27%; descent-override: 30.08%; line-gap-override: 0%; }
`

// The intro is CSS, not motion: the copy, nav and core play in from the first paint instead of waiting for hydration
const KEYFRAMES = `
@keyframes sy-rise{from{opacity:0;translate:0 18px}}
@keyframes sy-drop{from{opacity:0;translate:0 -12px}}
@keyframes sy-enter{from{opacity:0;scale:.97}}
@keyframes sy-float{from{transform:translateY(0)}to{transform:translateY(calc(var(--sy-float,6) * -1px))}}
@keyframes sy-seam{from{opacity:.78}to{opacity:1}}
`

const SANS = 'font-[family-name:"Onest","Sy_Sans_Fallback",ui-sans-serif,system-ui,sans-serif]'

const BARE =
  'h-auto min-h-0 gap-0 rounded-none border-0 bg-transparent p-0! text-base leading-[1.5] font-normal hover:bg-transparent active:not-aria-[haspopup]:translate-y-0'

const FOCUS = 'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid'

const RISE =
  'animate-[sy-rise_700ms_cubic-bezier(0.22,1,0.36,1)_var(--sy-delay,0s)_backwards] motion-reduce:animate-none'

const FLOOR_MASK =
  '[--sy-floor-area:radial-gradient(ellipse_75%_80%_at_72%_70%,#000_20%,transparent_100%)] [--sy-floor-edges:linear-gradient(to_left,transparent_0%,#000_22%),linear-gradient(to_top,transparent_0%,#000_28%)] [mask-image:var(--sy-floor-area),var(--sy-floor-edges)] [mask-composite:intersect] [-webkit-mask-composite:source-in] max-lg:[--sy-floor-area:radial-gradient(ellipse_90%_60%_at_50%_75%,#000_20%,transparent_100%)]'

// Diameter of the cursor spotlight, in px
const SPOT = 340

const delay = (seconds: number) => ({ '--sy-delay': `${seconds}s` }) as CSSProperties

// The floor grid, plus an orange copy seen through a round window that follows the cursor; both move by transform only
const HeroFloor = () => {
  const ref = useRef<HTMLDivElement>(null)
  const spotRef = useRef<HTMLDivElement>(null)
  const litRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    const spot = spotRef.current
    const lit = litRef.current
    const section = el?.parentElement

    if (!el || !spot || !lit || !section) return

    // The orange grid matches the section's size, so its pattern lines up with the grey one
    const resize = new ResizeObserver(([entry]) => {
      lit.style.width = `${entry.contentRect.width}px`
      lit.style.height = `${entry.contentRect.height}px`
    })

    resize.observe(section)

    let frame = 0

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return

      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const box = section.getBoundingClientRect()
        const x = event.clientX - box.left - SPOT / 2
        const y = event.clientY - box.top - SPOT / 2

        spot.style.transform = `translate3d(${x}px, ${y}px, 0)`
        lit.style.transform = `translate3d(${-x}px, ${-y}px, 0)`
        el.dataset.spot = 'on'
      })
    }

    const handlePointerLeave = () => {
      cancelAnimationFrame(frame)
      el.dataset.spot = 'off'
    }

    section.addEventListener('pointermove', handlePointerMove)
    section.addEventListener('pointerleave', handlePointerLeave)

    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      section.removeEventListener('pointermove', handlePointerMove)
      section.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden
      data-spot='off'
      className='group/floor pointer-events-none absolute inset-0 -z-10 overflow-hidden'
    >
      <SyntraFloorGrid id='sy-floor-cell' className={cn('absolute inset-0 opacity-35', FLOOR_MASK)} />
      <div
        ref={spotRef}
        style={{ width: SPOT, height: SPOT }}
        className='absolute top-0 left-0 [mask-image:radial-gradient(closest-side,#000_0%,transparent_100%)] opacity-0 transition-opacity duration-400 ease-[ease] will-change-[transform,opacity] group-data-[spot=on]/floor:opacity-70'
      >
        <div ref={litRef} className={cn('absolute top-0 left-0 will-change-transform', FLOOR_MASK)}>
          <SyntraFloorGrid id='sy-floor-cell-lit' stroke='#FF7A2F' strokeWidth={1} className='block size-full' />
        </div>
      </div>
    </div>
  )
}

const HeroCopy = ({ copy, metrics }: { copy: CopyType; metrics: MetricType[] }) => {
  return (
    <div className='flex flex-col justify-center'>
      <p
        style={delay(0.1)}
        className={cn(
          RISE,
          'text-muted-foreground flex items-center gap-3 text-[12px] font-medium tracking-[0.22em] uppercase'
        )}
      >
        <span aria-hidden className='bg-primary size-2 rounded-full shadow-[0_0_0_4px_rgb(255_122_47/0.14)]' />
        {copy.eyebrow}
      </p>

      <h1
        id='sy-title'
        style={delay(0.18)}
        className={cn(
          RISE,
          SANS,
          'text-foreground mt-7 text-[length:clamp(2.5rem,1.1rem+3.6vw,4.35rem)] font-normal tracking-[-0.035em]',
          'leading-[1.06]'
        )}
      >
        {copy.headline.map((line, index) => (
          <span key={line} className='block'>
            {line}
            {index === copy.headline.length - 1 && <span className='text-primary'> {copy.accentWord}</span>}
          </span>
        ))}
      </h1>

      <p
        style={delay(0.3)}
        className={cn(RISE, 'text-muted-foreground mt-7 max-w-[30rem] text-[17px] leading-[1.6] lg:text-[19px]')}
      >
        {copy.body}
      </p>

      <div style={delay(0.4)} className={cn(RISE, 'mt-9 flex flex-wrap items-center gap-3')}>
        <Button
          variant='ghost'
          size='sm'
          nativeButton={false}
          render={<a href={copy.primaryCta.href} />}
          className={cn(
            BARE,
            FOCUS,
            'bg-primary hover:bg-primary focus-visible:outline-foreground inline-flex h-13 items-center rounded-full px-7! text-[16px] font-medium text-white [perspective:600px] hover:text-white sm:h-14',
            'leading-[1.5]'
          )}
        >
          <FlipLabel className='gap-2.5'>
            {copy.primaryCta.label}
            <IconPlaceholder
              lucide='ArrowRightIcon'
              tabler='IconArrowRight'
              hugeicons='ArrowRight02Icon'
              phosphor='ArrowRightIcon'
              remixicon='RiArrowRightLine'
              strokeWidth={1.8}
              aria-hidden
              className='size-4'
            />
          </FlipLabel>
        </Button>
        <Button
          variant='ghost'
          size='sm'
          nativeButton={false}
          render={<a href={copy.secondaryCta.href} />}
          className={cn(
            BARE,
            FOCUS,
            'border-border text-foreground focus-visible:outline-primary inline-flex h-13 items-center rounded-full border bg-(--sy-ghost) px-6! text-[16px] [perspective:600px] hover:bg-(--sy-ghost) sm:h-14',
            'leading-[1.5]'
          )}
        >
          <FlipLabel className='gap-3'>
            <span className='border-foreground grid size-5 place-items-center rounded-full border'>
              <IconPlaceholder
                lucide='PlayIcon'
                tabler='IconPlayerPlay'
                hugeicons='PlayIcon'
                phosphor='PlayIcon'
                remixicon='RiPlayLine'
                strokeWidth={0}
                aria-hidden
                className='size-2.5 fill-current'
              />
            </span>
            {copy.secondaryCta.label}
          </FlipLabel>
        </Button>
      </div>

      <dl style={delay(0.58)} className={cn(RISE, 'mt-12 grid grid-cols-3 sm:flex sm:items-stretch lg:mt-20')}>
        {metrics.map(({ value, label, icon }, index) => (
          <div
            key={label}
            className={cn(
              'flex flex-col items-start gap-2 pr-3 sm:flex-row sm:items-center sm:gap-3 sm:pr-8',
              index > 0 && 'border-border border-l pl-4 sm:pl-8'
            )}
          >
            {icon}
            <div>
              <dd className='text-foreground text-[14px] leading-5 font-medium'>{value}</dd>
              <dt className='text-muted-foreground text-[13px] leading-5'>{label}</dt>
            </div>
          </div>
        ))}
      </dl>
    </div>
  )
}

const HeroSection = ({ content }: { content: HeroContentType }) => {
  return (
    <>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-57-fallback-faces' precedence='default'>
        {FALLBACK_FACES}
      </style>
      <style href='hero-section-57-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>
      <section
        id='top'
        aria-labelledby='sy-title'
        className='relative isolate min-h-[calc(100dvh-var(--sy-nav-space))] overflow-x-clip max-lg:min-h-0'
      >
        <HeroFloor />
        <div className='mx-auto grid max-w-360 items-center gap-6 px-(--sy-gutter) pt-6 pb-12 lg:min-h-[inherit] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12 lg:py-10 xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] xl:gap-20'>
          <HeroCopy copy={content.copy} metrics={content.metrics} />
          <CoreVisual stages={content.stages} />
        </div>
      </section>
    </>
  )
}

export default HeroSection
