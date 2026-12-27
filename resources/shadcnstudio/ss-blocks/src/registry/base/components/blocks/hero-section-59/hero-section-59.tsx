'use client'

// React Imports
import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { ComponentProps, CSSProperties, ReactNode, RefObject } from 'react'

// Third-party Imports
import { AnimatePresence, MotionConfig, motion, useInView } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Header, { ScrambleText } from '@/components/shadcn-studio/blocks/hero-section-59/header'
import type { NavigationType } from '@/components/shadcn-studio/blocks/hero-section-59/header'
import type { SceneEventType } from '@/components/shadcn-studio/blocks/hero-section-59/hero-scene'

// Data Imports
import {
  CHAMFER,
  CORNERS,
  FOCUS,
  FONTS_URL,
  FRAME,
  INSET,
  KEYFRAMES,
  MONO,
  SANS,
  SCENE
} from '@/components/shadcn-studio/blocks/hero-section-59/data'

export type HeroContentType = {
  eyebrow: string
  headline: string[]
  subtext: string
  primary: { label: string; href: string }
  secondary: { label: string; href: string }
  updated: string
  splashStatus: string
}

const loadScene = () => import('@/components/shadcn-studio/blocks/hero-section-59/hero-scene')

if (typeof window !== 'undefined') void loadScene()

const LazyHeroScene = lazy(loadScene)

const NUMBER = new Intl.NumberFormat('en-US')
const CLOCK = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })

const BADGE: Record<SceneEventType['kind'], { label: string; className: string }> = {
  detect: { label: 'Found', className: 'text-primary' },
  contain: { label: 'Blocked', className: 'text-(--ew-amber)' }
}

const LOCKED = 600
const GONE = 1100

const CORNER_BRACKETS = [
  { className: 'top-[7%] left-[7%] border-t-2 border-l-2', sx: 1, sy: 1 },
  { className: 'top-[7%] right-[7%] border-t-2 border-r-2', sx: -1, sy: 1 },
  { className: 'bottom-[7%] left-[7%] border-b-2 border-l-2', sx: 1, sy: -1 },
  { className: 'right-[7%] bottom-[7%] border-r-2 border-b-2', sx: -1, sy: -1 }
]

const CTA =
  'group relative h-12 gap-2.5 rounded-none border-0 bg-transparent text-base leading-[1.5] font-normal transition-transform ease-[ease] focus-visible:outline-offset-4 active:not-aria-[haspopup]:translate-y-0'

const describe = (event: SceneEventType) => {
  if (event.kind === 'detect') return `${event.threat} heading for`

  return `${event.threat} destroyed${event.byYou ? ' by you' : ''} ${event.lead?.toFixed(1)} s before it reached`
}

const subscribe = () => () => {}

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

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError = () => ({ failed: true })

  render = () => (this.state.failed ? null : this.props.children)
}

const HeroStage = (props: ComponentProps<typeof LazyHeroScene>) => {
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )

  return isClient ? (
    <SceneBoundary>
      <Suspense fallback={null}>
        <LazyHeroScene {...props} />
      </Suspense>
    </SceneBoundary>
  ) : null
}

const ScanCursor = ({ areaRef, alert }: { areaRef: RefObject<HTMLDivElement | null>; alert: boolean }) => {
  const cursorRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const area = areaRef.current
    const cursor = cursorRef.current

    if (!area || !cursor || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const onField = (event: PointerEvent) =>
      event.pointerType === 'mouse' && (event.target as Element | null)?.tagName === 'CANVAS'

    const handleMove = (event: PointerEvent) => {
      const rect = area.getBoundingClientRect()

      cursor.style.transform = `translate3d(${event.clientX - rect.left}px, ${event.clientY - rect.top}px, 0)`
      cursor.dataset.show = String(onField(event))
    }

    const handleLeave = () => {
      cursor.dataset.show = 'false'
    }

    const handleDown = (event: PointerEvent) => {
      if (!onField(event)) return

      cursor.dataset.fire = 'true'
      ringRef.current?.animate(
        [
          { transform: 'scale(0.4)', opacity: 0.9 },
          { transform: 'scale(2.6)', opacity: 0 }
        ],
        { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      )
    }

    const handleUp = () => {
      cursor.dataset.fire = 'false'
    }

    area.addEventListener('pointermove', handleMove)
    area.addEventListener('pointerleave', handleLeave)
    area.addEventListener('pointerdown', handleDown)
    window.addEventListener('pointerup', handleUp)

    return () => {
      area.removeEventListener('pointermove', handleMove)
      area.removeEventListener('pointerleave', handleLeave)
      area.removeEventListener('pointerdown', handleDown)
      window.removeEventListener('pointerup', handleUp)
    }
  }, [areaRef])

  return (
    <div
      ref={cursorRef}
      data-show='false'
      className={cn(
        'group pointer-events-none absolute top-0 left-0 z-20 opacity-0 transition-[opacity,color] duration-200 data-[show=true]:opacity-100 max-md:hidden',
        alert ? 'text-primary' : 'text-(--ew-amber)'
      )}
      aria-hidden
    >
      <div className='relative size-9 -translate-x-1/2 -translate-y-1/2'>
        <span
          className={cn(
            CORNERS,
            'absolute inset-0 transition-transform duration-150 ease-out group-data-[fire=true]:scale-[0.62]'
          )}
        />
        <span className='absolute top-1/2 left-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current' />
        <span ref={ringRef} className='absolute inset-0 rounded-full border border-current opacity-0' />
        <span
          className={cn(
            MONO,
            'absolute top-full left-full mt-1 ml-1 text-[9px] tracking-[0.14em] whitespace-nowrap uppercase'
          )}
        >
          {alert ? 'Click to destroy' : 'Click to scan'}
        </span>
      </div>
    </div>
  )
}

const SplashScreen = ({
  status,
  reduceMotion,
  onDone
}: {
  status: string
  reduceMotion: boolean
  onDone: () => void
}) => {
  const [gone, setGone] = useState(false)

  const veilRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const elapsed = reduceMotion ? GONE : Number(veilRef.current?.getAnimations()[0]?.currentTime ?? 0)

    const timers = [
      setTimeout(onDone, Math.max(0, LOCKED - elapsed)),
      setTimeout(() => setGone(true), Math.max(0, GONE - elapsed))
    ]

    return () => timers.forEach(clearTimeout)
  }, [reduceMotion, onDone])

  if (gone) return null

  return (
    <div className='pointer-events-none fixed inset-0 z-[100] motion-reduce:hidden' aria-hidden>
      <div
        ref={veilRef}
        className='bg-background pointer-events-auto absolute inset-0 animate-[ew-splash-fade_0.35s_ease-in_0.66s_forwards]'
      />
      {CORNER_BRACKETS.map(corner => (
        <span
          key={corner.className}
          className={cn(
            'absolute size-4 animate-[ew-splash-lock_1.05s_cubic-bezier(0.7,0,0.3,1)_forwards] border-current',
            corner.className
          )}
          style={{ '--sx': corner.sx, '--sy': corner.sy } as CSSProperties}
        />
      ))}
      <div className='bg-primary absolute top-1/2 left-1/2 -mt-1.5 -ml-1.5 size-3 animate-[ew-splash-dot_0.95s_linear_forwards] rounded-full opacity-0' />
      <p
        className={cn(
          MONO,
          'absolute top-[calc(50%+40px)] left-1/2 -translate-x-1/2 animate-[ew-splash-note_0.75s_linear_0.32s_forwards] text-[11px] tracking-[0.18em] whitespace-nowrap text-(--ew-amber) uppercase opacity-0'
        )}
      >
        {status}
      </p>
    </div>
  )
}

const HeroSection = ({
  content,
  entered,
  reduceMotion
}: {
  content: HeroContentType
  entered: boolean
  reduceMotion: boolean
}) => {
  const { eyebrow, headline, subtext, primary, secondary, updated } = content

  const [ready, setReady] = useState(false)
  const [events, setEvents] = useState<SceneEventType[]>([])
  const [threat, setThreat] = useState<SceneEventType | null>(null)
  const [announcement, setAnnouncement] = useState('')

  const panelRef = useRef<HTMLDivElement>(null)
  const noteRef = useRef<HTMLDivElement>(null)
  const pulseRef = useRef<(() => void) | null>(null)

  const isCompact = useMediaQuery('(max-width: 767px)')
  const inView = useInView(panelRef, { amount: 0.05 })

  const devices = isCompact ? SCENE.mobileColumns * SCENE.mobileRows : SCENE.columns * SCENE.rows
  const threatLive = threat?.kind === 'detect'

  const hidden = { opacity: 0, transform: 'translateY(12px)', filter: 'blur(4px)' }

  const rise = (delay: number) => ({
    initial: hidden,
    animate: entered ? { opacity: 1, transform: 'translateY(0px)', filter: 'blur(0px)' } : hidden,
    transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const }
  })

  const handleEvent = (event: SceneEventType) => {
    setEvents(list => [event, ...list].slice(0, 4))
    setThreat(event)

    if (event.byYou) setAnnouncement(`${event.threat} destroyed by you before it reached ${event.host}`)
  }

  return (
    <section id='top' aria-labelledby='ew-hero-title' className={FRAME}>
      <div
        ref={panelRef}
        className='bg-background relative isolate min-h-[max(calc(100dvh_-_var(--ew-nav)),640px)] overflow-hidden rounded-t-[24px]'
      >
        <div
          className={cn(
            'absolute inset-0 -z-10 transition-opacity duration-[1400ms] [@media(hover:hover)_and_(pointer:fine)_and_(min-width:768px)]:[&_canvas]:cursor-none',
            ready ? 'opacity-100' : 'opacity-0'
          )}
        >
          <HeroStage
            isCompact={isCompact}
            reduceMotion={reduceMotion}
            active={inView && entered}
            areaRef={panelRef}
            noteRef={noteRef}
            pulseRef={pulseRef}
            onReady={() => setReady(true)}
            onEvent={handleEvent}
          />
        </div>

        <div
          className='pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(6_3_4/0.92)_0%,rgb(6_3_4/0.35)_38%,transparent_62%)] lg:bg-[radial-gradient(ellipse_34%_42%_at_88%_92%,rgb(6_3_4/0.82),transparent_100%),linear-gradient(to_top,rgb(6_3_4/0.9)_0%,rgb(6_3_4/0.2)_40%,transparent_60%),linear-gradient(to_right,rgb(6_3_4/0.72)_0%,transparent_55%)]'
          aria-hidden
        />

        <div
          ref={noteRef}
          className='group pointer-events-none absolute top-0 left-0 -z-10 opacity-0 will-change-transform max-md:hidden'
          aria-hidden
        >
          <span
            className={cn(
              'absolute -top-[3px] -left-[3px] size-1.5 rounded-full transition-colors duration-300',
              threatLive ? 'bg-primary' : 'bg-(--ew-amber)'
            )}
          />
          <span className='bg-foreground/25 absolute bottom-0 left-0 h-7 w-px group-data-[below=true]:top-0 group-data-[below=true]:bottom-auto' />
          <div className='border-border bg-background/80 absolute bottom-7 left-0 w-max max-w-[15rem] rounded-[12px] border px-3.5 py-2.5 backdrop-blur-md group-data-[below=true]:top-7 group-data-[below=true]:bottom-auto group-data-[side=left]:right-0 group-data-[side=left]:left-auto'>
            <p
              className={cn(
                MONO,
                'flex items-center gap-1.5 text-[10px] tracking-[0.14em] uppercase',
                threatLive ? 'text-primary' : 'text-(--ew-amber)'
              )}
            >
              {threatLive ? (
                <span className='relative flex size-1.5'>
                  <span className='bg-primary absolute inset-0 animate-ping rounded-full opacity-70 motion-reduce:hidden' />
                  <span className='bg-primary relative size-1.5 rounded-full' />
                </span>
              ) : (
                <IconPlaceholder
                  lucide='CheckIcon'
                  tabler='IconCheck'
                  hugeicons='Tick02Icon'
                  phosphor='CheckIcon'
                  remixicon='RiCheckLine'
                  strokeWidth={2.5}
                  aria-hidden
                  className='size-3'
                />
              )}
              {threatLive ? 'Threat found' : 'Threat destroyed'}
            </p>
            <p className='text-foreground mt-1 text-[13px] leading-snug font-medium'>{threat?.threat}</p>
            <p className='mt-0.5 text-[12px] leading-snug text-(--ew-grey)'>
              {threatLive
                ? `Heading for ${threat?.host}`
                : `${threat?.byYou ? 'Destroyed by you' : 'Stopped'} ${threat?.lead?.toFixed(1)} s before it reached ${threat?.host}`}
            </p>
          </div>
        </div>

        <ScanCursor areaRef={panelRef} alert={threatLive} />

        <motion.p
          {...rise(0.3)}
          className={cn(
            MONO,
            INSET,
            'pointer-events-none absolute top-6 right-0 hidden items-center gap-2 text-[11px] tracking-[0.12em] text-(--ew-grey) uppercase sm:flex'
          )}
        >
          <span className='size-1.5 rounded-full bg-(--ew-amber)' aria-hidden />
          Threat list updated {updated}
        </motion.p>

        <div
          className={cn(
            'pointer-events-none flex min-h-[inherit] flex-col justify-end pt-28 pb-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12 lg:pb-12',
            INSET
          )}
        >
          <div className='pointer-events-auto max-w-[44rem]'>
            <motion.p
              {...rise(0.05)}
              className={cn(
                MONO,
                'text-muted-foreground flex items-center gap-3 text-[12px] tracking-[0.14em] uppercase'
              )}
            >
              <span className='relative flex size-2' aria-hidden>
                <span className='bg-primary absolute inset-0 animate-ping rounded-full opacity-60 motion-reduce:hidden' />
                <span className='bg-primary relative size-2 rounded-full' />
              </span>
              {eyebrow}
            </motion.p>

            <h1
              id='ew-hero-title'
              className={cn(
                SANS,
                'text-foreground mt-6 text-[length:clamp(2.7rem,1.2rem_+_5vw,6rem)] leading-[0.98] font-light tracking-[-0.035em]'
              )}
            >
              {headline.map(line => (
                <span key={line} className='block'>
                  {line}
                </span>
              ))}
            </h1>

            <motion.p
              {...rise(0.15)}
              className='text-muted-foreground mt-6 max-w-[32rem] text-[16px] leading-[1.6] sm:text-[17px]'
            >
              {subtext}
            </motion.p>

            <motion.div {...rise(0.25)} className='mt-8 flex flex-wrap items-center gap-x-4 gap-y-3'>
              <Button
                variant='ghost'
                render={<a href={primary.href} aria-label={primary.label} />}
                nativeButton={false}
                className={cn(CTA, FOCUS, 'px-6! text-white active:scale-[0.97]')}
              >
                <span
                  className={cn(
                    CORNERS,
                    'text-primary absolute -inset-[5px] opacity-0 group-hover:-inset-[7px] group-hover:opacity-100 group-hover:[--ew-corner:12px]'
                  )}
                  aria-hidden
                />
                <span className={cn(CHAMFER, 'absolute inset-0 overflow-hidden bg-(--ew-action)')} aria-hidden>
                  <span className='absolute inset-0 [transform:translateX(-120%)] animate-[ew-sheen_5.5s_ease-in-out_2s_infinite] bg-[linear-gradient(100deg,transparent_30%,rgb(255_255_255/0.18)_50%,transparent_70%)] motion-reduce:animate-none' />
                </span>
                <ScrambleText
                  text={primary.label}
                  className={cn(MONO, 'relative text-[13px] font-medium tracking-[0.12em] uppercase')}
                />
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                  aria-hidden
                  className='relative size-4 transition-transform duration-200 group-hover:translate-x-1'
                />
              </Button>
              <Button
                variant='ghost'
                render={<a href={secondary.href} aria-label={secondary.label} />}
                nativeButton={false}
                className={cn(CTA, FOCUS, 'text-foreground hover:text-foreground gap-0 px-5! transition-colors')}
              >
                <span
                  className={cn(
                    CORNERS,
                    'text-foreground/35 absolute inset-0 group-hover:-inset-[3px] group-hover:text-(--ew-amber) group-hover:[--ew-corner:12px]'
                  )}
                  aria-hidden
                />
                <span
                  className='bg-foreground/0 group-hover:bg-foreground/[0.05] absolute inset-0 transition-colors'
                  aria-hidden
                />
                <ScrambleText
                  text={secondary.label}
                  className={cn(MONO, 'relative text-[13px] font-medium tracking-[0.12em] uppercase')}
                />
              </Button>
            </motion.div>
          </div>

          <motion.div {...rise(0.35)} className='pointer-events-auto mt-10 w-full max-w-[25rem] lg:mt-0'>
            <div
              className={cn(
                MONO,
                'border-border flex items-center justify-between gap-4 border-t pt-3 text-[11px] tracking-[0.1em] uppercase'
              )}
            >
              <span className='text-foreground flex items-center gap-2'>
                <span className='size-1.5 rounded-full bg-(--ew-amber)' aria-hidden />
                Live activity
              </span>
              <span className='text-(--ew-grey) tabular-nums'>{NUMBER.format(devices)} devices</span>
            </div>

            <ol
              role='log'
              aria-live='off'
              aria-label='Live activity'
              className={cn(MONO, 'mt-3 grid min-h-[132px] content-start gap-1.5 text-[11px] leading-snug')}
            >
              <AnimatePresence initial={false} mode='popLayout'>
                {events.map((event, i) => (
                  <motion.li
                    key={event.id}
                    layout
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: i === 0 ? 1 : 0.85, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className='grid grid-cols-[3.9rem_4.2rem_minmax(0,1fr)] gap-2'
                  >
                    <span className='text-(--ew-grey) tabular-nums'>{CLOCK.format(event.at)}</span>
                    <span className={cn('uppercase', BADGE[event.kind].className)}>{BADGE[event.kind].label}</span>
                    <span className='text-muted-foreground min-w-0'>
                      {describe(event)} <span className='text-foreground'>{event.host}</span>
                    </span>
                  </motion.li>
                ))}
              </AnimatePresence>
              {events.length === 0 && <li className='text-(--ew-grey)'>Checking every device…</li>}
            </ol>

            <p className='sr-only' aria-live='polite'>
              {announcement}
            </p>

            <Button
              type='button'
              variant='ghost'
              onClick={() => pulseRef.current?.()}
              aria-label={threatLive ? 'Send a pulse to destroy the incoming threat' : 'Send a scan pulse'}
              className={cn(
                MONO,
                FOCUS,
                'hover:text-foreground mt-4 h-auto min-h-0 justify-start gap-2 rounded-none border-0 bg-transparent p-0! text-left text-[11px] leading-[1.5] font-normal tracking-[0.06em] whitespace-normal transition-colors duration-300 ease-[ease] focus-visible:outline-offset-4 active:not-aria-[haspopup]:translate-y-0',
                threatLive ? 'text-primary' : 'text-(--ew-grey)'
              )}
            >
              <IconPlaceholder
                lucide='CrosshairIcon'
                tabler='IconCrosshair'
                hugeicons='Target01Icon'
                phosphor='CrosshairSimpleIcon'
                remixicon='RiCrosshairLine'
                aria-hidden
                className='size-3.5 shrink-0'
              />
              {threatLive
                ? `A threat is on its way. ${isCompact ? 'Tap' : 'Click'} the field to destroy it`
                : `${isCompact ? 'Tap' : 'Click'} anywhere on the field to send a scan pulse`}
            </Button>

            <ul
              className={cn(
                MONO,
                'mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[10px] tracking-[0.08em] text-(--ew-grey) uppercase'
              )}
            >
              <li className='flex items-center gap-2'>
                <span className='h-2 w-4 bg-(--ew-amber)/60' aria-hidden />
                Checking
              </li>
              <li className='flex items-center gap-2'>
                <span className='bg-primary size-1.5' aria-hidden />
                Threat
              </li>
              <li className='flex items-center gap-2'>
                <span className='size-2 rotate-45 bg-(--ew-amber)' aria-hidden />
                Destroyed before it landed
              </li>
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

const Emberwall = ({ navigation, content }: { navigation: NavigationType; content: HeroContentType }) => {
  const [splashDone, setSplashDone] = useState(false)

  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  const handleSplashDone = useCallback(() => setSplashDone(true), [])

  return (
    <>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-59-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>

      <MotionConfig reducedMotion='user'>
        <SplashScreen status={content.splashStatus} reduceMotion={reduceMotion} onDone={handleSplashDone} />
        <div
          data-ew-root
          className={cn('min-h-dvh antialiased [--ew-nav:64px] [text-rendering:auto] lg:[--ew-nav:72px]', SANS)}
        >
          <Header navigation={navigation} />
          <main>
            <HeroSection content={content} entered={splashDone || reduceMotion} reduceMotion={reduceMotion} />
          </main>
        </div>
      </MotionConfig>
    </>
  )
}

export default Emberwall
