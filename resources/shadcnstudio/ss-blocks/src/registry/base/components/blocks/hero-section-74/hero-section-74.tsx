'use client'

import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'

import { AnimatePresence, LazyMotion, domAnimation, m } from 'motion/react'

import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  CONTACT_HREF,
  FONTS_URL,
  STYLES,
  buttonClass,
  drainOut,
  floodIn,
  useActive,
  useReducedMotion
} from '@/components/shadcn-studio/blocks/hero-section-74/data'
import type { ViewCopyType, ViewId } from '@/components/shadcn-studio/blocks/hero-section-74/data'
import Board from '@/components/shadcn-studio/blocks/hero-section-74/board'
import Header from '@/components/shadcn-studio/blocks/hero-section-74/header'
import type { NavigationType } from '@/components/shadcn-studio/blocks/hero-section-74/header'

const Sparkle = ({ className }: { className: string }) => (
  <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden className={className}>
    <path d='M12 0C12.7 6.4 17.6 11.3 24 12C17.6 12.7 12.7 17.6 12 24C11.3 17.6 6.4 12.7 0 12C6.4 11.3 11.3 6.4 12 0Z' />
  </svg>
)

const DetailModal = lazy(() => import('@/components/shadcn-studio/blocks/hero-section-74/detail-modal'))

// Screen readers still get one word
const SparkleWord = ({ word }: { word: string }) => {
  const wordRef = useRef<HTMLSpanElement>(null)

  const isActive = useActive(wordRef)

  const sparkleAt = word.indexOf('O')

  return (
    <span ref={wordRef} data-active={isActive} className='inline-block'>
      <span className='sr-only'>{word}</span>
      {Array.from(word).map((letter, index) =>
        index === sparkleAt ? (
          <span key={index} aria-hidden className='noor-coin-stage relative inline-block'>
            <span className='noor-coin relative inline-block'>
              <span className='noor-coin-face inline-block'>{letter}</span>
              <Sparkle className='noor-coin-face noor-spark text-primary' />
            </span>
            <Sparkle className='noor-spark-mini text-primary' />
          </span>
        ) : (
          <span key={index} aria-hidden>
            {letter}
          </span>
        )
      )}
    </span>
  )
}

export type HeroDataType = {
  status: string
  meta: string
  views: Record<ViewId, ViewCopyType>
}

type HeroProps = {
  heroData: HeroDataType
  view: ViewId

  // The first screen paints its copy at once, so the headline is there from the first frame
  isIntro: boolean
}

const Hero = ({ heroData, view, isIntro }: HeroProps) => {
  const [sheet, setSheet] = useState<{ id: string; isFromList: boolean } | null>(null)

  const statusRef = useRef<HTMLParagraphElement>(null)

  const isReducedMotion = useReducedMotion()
  const isStatusActive = useActive(statusRef)

  const copy = heroData.views[view]

  const reveal = (delay: number) => (isIntro ? {} : floodIn(delay, isReducedMotion))

  // The email card copies its address in the tile itself
  const handleOpen = (id: string) => {
    setSheet({ id, isFromList: false })
  }

  return (
    <section
      aria-labelledby='noor-title'
      className='relative mx-auto max-w-[1760px] overflow-clip px-4 sm:px-6 lg:px-8'
    >
      <div className='relative flex flex-col pt-4 pb-10 lg:grid lg:h-[calc(100dvh-var(--noor-nav-space))] lg:min-h-[640px] lg:grid-cols-[repeat(7,minmax(0,1fr))] lg:grid-rows-[repeat(4,minmax(0,1fr))] lg:pt-3 lg:pb-7 xl:grid-cols-[repeat(8,minmax(0,1fr))]'>
        <Board view={view} onOpen={handleOpen}>
          <m.p
            ref={statusRef}
            data-active={isStatusActive}
            {...reveal(0.05)}
            className='text-muted-foreground flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.88rem] leading-none font-medium tracking-[-0.01em] lg:text-[clamp(0.85rem,0.9vw,0.98rem)]'
          >
            <span aria-hidden className='noor-pulse relative size-2 rounded-full bg-(--noor-live)' />
            <span className='font-semibold text-(--noor-live)'>{heroData.status}</span>
            <Separator
              orientation='vertical'
              aria-hidden
              render={<span />}
              className='bg-foreground/20 data-vertical:h-3 data-vertical:w-px data-vertical:self-center'
            />
            {heroData.meta}
          </m.p>

          <AnimatePresence mode='wait'>
            <m.div
              key={view}
              exit={drainOut(isReducedMotion)}
              className='flex flex-col gap-7 lg:gap-[clamp(0.9rem,2.4dvh,1.75rem)]'
            >
              <div className='flex flex-col'>
                <h1
                  id='noor-title'
                  className='font-["Inter_Tight",ui-sans-serif,system-ui,sans-serif] text-[length:clamp(3.4rem,17vw,7rem)] leading-[0.95] font-extrabold tracking-[-0.045em] uppercase lg:text-[length:clamp(4rem,min(9vw,14.5dvh),11rem)] lg:leading-[0.95]'
                >
                  {copy.titleLines.map((line, index) => (
                    <span key={line} className='block pb-[0.04em]'>
                      <m.span {...reveal(0.12 + index * 0.1)} className='noor-title-line block'>
                        {index === copy.sparkleLine ? <SparkleWord word={line} /> : line}
                      </m.span>
                    </span>
                  ))}
                </h1>
              </div>

              <m.div {...reveal(0.3)} className='flex max-w-[30rem] flex-col gap-5 xl:max-w-[min(30rem,72%)]'>
                <p className='text-[1.05rem] leading-[1.5] tracking-[-0.01em] text-pretty text-(--noor-soft) lg:text-[clamp(0.98rem,1.1vw,1.12rem)]'>
                  {copy.subtext}
                </p>
                <div className='flex flex-wrap items-center gap-x-6 gap-y-3'>
                  {copy.primary.action ? (
                    <Button
                      variant='ghost'
                      size='sm'
                      type='button'
                      onClick={() => setSheet({ id: 'all-work', isFromList: false })}
                      className={buttonClass(
                        'bg-foreground text-background group hover:text-primary-foreground focus-visible:text-primary-foreground relative isolate inline-flex min-h-[3.25rem] items-center gap-3 overflow-hidden rounded-full pr-2 pl-6 text-[1rem] font-semibold tracking-[-0.01em] transition-[color,transform] duration-300 active:scale-[0.97]'
                      )}
                    >
                      <span aria-hidden className='noor-fill bg-primary absolute inset-0 -z-10' />
                      {copy.primary.label}
                      <span className='bg-primary text-primary-foreground group-hover:bg-primary-foreground group-hover:text-primary group-focus-visible:bg-primary-foreground group-focus-visible:text-primary inline-flex size-9 items-center justify-center rounded-full transition-[color,background-color,transform] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5'>
                        <IconPlaceholder
                          lucide='ArrowRightIcon'
                          tabler='IconArrowRight'
                          hugeicons='ArrowRight02Icon'
                          phosphor='ArrowRightIcon'
                          remixicon='RiArrowRightLine'
                          aria-hidden
                          className='size-4'
                          strokeWidth={2.4}
                        />
                      </span>
                    </Button>
                  ) : (
                    <Button
                      variant='ghost'
                      size='sm'
                      nativeButton={false}
                      render={<a href={copy.primary.href} />}
                      className={buttonClass(
                        'bg-foreground text-background group hover:text-primary-foreground focus-visible:text-primary-foreground relative isolate inline-flex min-h-[3.25rem] items-center gap-3 overflow-hidden rounded-full pr-2 pl-6 text-[1rem] font-semibold tracking-[-0.01em] transition-[color,transform] duration-300 active:scale-[0.97]'
                      )}
                    >
                      <span aria-hidden className='noor-fill bg-primary absolute inset-0 -z-10' />
                      {copy.primary.label}
                      <span className='bg-primary text-primary-foreground group-hover:bg-primary-foreground group-hover:text-primary group-focus-visible:bg-primary-foreground group-focus-visible:text-primary inline-flex size-9 items-center justify-center rounded-full transition-[color,background-color,transform] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5'>
                        <IconPlaceholder
                          lucide='ArrowRightIcon'
                          tabler='IconArrowRight'
                          hugeicons='ArrowRight02Icon'
                          phosphor='ArrowRightIcon'
                          remixicon='RiArrowRightLine'
                          aria-hidden
                          className='size-4'
                          strokeWidth={2.4}
                        />
                      </span>
                    </Button>
                  )}
                  <Button
                    variant='ghost'
                    size='sm'
                    nativeButton={false}
                    render={<a href={copy.secondary.href} />}
                    className={buttonClass(
                      'text-foreground decoration-foreground/30 hover:decoration-foreground inline-flex min-h-11 items-center text-[1rem] font-semibold underline decoration-2 underline-offset-[6px] transition-colors duration-200'
                    )}
                  >
                    {copy.secondary.label}
                  </Button>
                </div>
              </m.div>
            </m.div>
          </AnimatePresence>
        </Board>
      </div>

      <AnimatePresence>
        {sheet && (
          <Suspense key='noor-modal' fallback={null}>
            <DetailModal
              id={sheet.id}
              isFromList={sheet.isFromList}
              onClose={() => setSheet(null)}
              onSelect={id => setSheet({ id, isFromList: true })}
              onBack={() => setSheet({ id: 'all-work', isFromList: false })}
            />
          </Suspense>
        )}
      </AnimatePresence>
    </section>
  )
}

// The scheduler loads the first time someone asks to talk, and is fetched quietly once the page is idle
const loadBookingModal = () => import('@/components/shadcn-studio/blocks/hero-section-74/booking-modal')
const BookingModal = lazy(loadBookingModal)

const HeroSection = ({ navigationData, heroData }: { navigationData: NavigationType; heroData: HeroDataType }) => {
  const [view, setView] = useState<ViewId>('home')

  // False until the first view change: the first screen paints its copy at once, later views reveal it
  const [hasNavigated, setHasNavigated] = useState(false)
  const [isBooking, setIsBooking] = useState(false)

  const handleView = (next: ViewId) => {
    setHasNavigated(true)
    setView(next)
  }

  useEffect(() => {
    const prefetch = () => {
      loadBookingModal()
      import('@/components/shadcn-studio/blocks/hero-section-74/detail-modal')
    }

    if (typeof window.requestIdleCallback === 'function') {
      const handle = window.requestIdleCallback(prefetch, { timeout: 4000 })

      return () => window.cancelIdleCallback(handle)
    }

    const timer = window.setTimeout(prefetch, 2500)

    return () => window.clearTimeout(timer)
  }, [])

  const handleClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    const link = (event.target as HTMLElement).closest(`a[href='${CONTACT_HREF}']`)

    if (!link) return

    event.preventDefault()
    setIsBooking(true)
  }

  return (
    <LazyMotion features={domAnimation} strict>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-74-styles' precedence='default'>
        {STYLES}
      </style>
      {/* Headings inherit the block's face rather than the page's heading font */}
      <div
        data-noor-root
        onClickCapture={handleClickCapture}
        className='bg-background text-foreground relative min-h-dvh overflow-x-clip font-["Inter_Tight",ui-sans-serif,system-ui,sans-serif] leading-[1.5] antialiased [--noor-nav-space:73px] [text-rendering:auto] [transition:background-color_0.3s_ease,color_0.3s_ease] [&_:is(h2,h3)]:font-[inherit]'
      >
        <Header navigationData={navigationData} views={heroData.views} view={view} onViewChange={handleView} />
        <Hero heroData={heroData} view={view} isIntro={!hasNavigated} />
        <AnimatePresence>
          {isBooking && (
            <Suspense key='noor-booking' fallback={null}>
              <BookingModal onClose={() => setIsBooking(false)} />
            </Suspense>
          )}
        </AnimatePresence>
      </div>
    </LazyMotion>
  )
}

export default HeroSection
