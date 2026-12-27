'use client'

import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { CSSProperties, Ref } from 'react'

import { m, useAnimate, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import {
  MONO_FONT,
  PRINT_GAP,
  SKIN,
  STAGE,
  TIMING,
  useActive,
  useLatestCallback
} from '@/components/shadcn-studio/blocks/hero-section-73/data'
import type { ReceiptType } from '@/components/shadcn-studio/blocks/hero-section-73/data'
import ReceiptDocument from '@/components/shadcn-studio/blocks/hero-section-73/receipt-document'

import BillforgePaper from '@/assets/svg/billforge-paper'

// Tablets and phones: the paper keeps its proportions, 860 design px tall for a 510 px column
const STAGE_BOX = 'h-[min(860px,168.63cqw)] xl:h-auto'

// Fades the print into the curl, so a document leaving the frame doesn't slide off flat
const PRINT_MASK = '[mask-image:linear-gradient(180deg,#000_var(--bf-mask-start),transparent_var(--bf-mask-end))]'

// Housing width in design px
type ReceiptMachineProps = {
  width: number
  height: number
  isCompact: boolean
  introDelay: number
}

// The stage brightens `data-glow-boost` while it prints
const ReceiptMachine = ({ width, height, isCompact, introDelay }: ReceiptMachineProps) => {
  const glowIn = { duration: 0.7, delay: introDelay * 0.4, ease: 'easeOut' } as const

  return (
    <div aria-hidden className='absolute top-0 left-1/2 -translate-x-1/2' style={{ width, height }}>
      <div
        className={cn(
          SKIN.metal,
          'absolute inset-x-[10px] top-0 h-[64px]',

          // On tablets and phones the housing is a slice, so its body fades out instead of ending on an edge
          isCompact && '[mask-image:linear-gradient(180deg,transparent,#000_70%)]'
        )}
      />

      <div
        className={cn(
          SKIN.rim,
          'absolute inset-x-0 top-[48px] bottom-0 rounded-[18px_18px_40px_40px/12px_12px_40px_40px]'
        )}
      >
        <div
          className={cn(SKIN.rimFace, 'absolute inset-x-[4px] top-px h-[11px] rounded-[16px_16px_0_0/10px_10px_0_0]')}
        />
        <div className={cn(SKIN.recess, 'absolute inset-x-[24px] top-[14px] h-[34px] rounded-full')} />

        <m.div
          className='absolute inset-x-[24px] top-[14px] h-[34px]'
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={glowIn}
        >
          <div className={cn(SKIN.glowSpill, 'absolute inset-0 rounded-full')} />
          <div className={cn(SKIN.glowLine, 'absolute inset-x-[26px] top-[10px] h-[3px] rounded-full')} />
          <div className={cn(SKIN.recessLip, 'absolute inset-x-[18px] bottom-[2px] h-px rounded-full')} />
        </m.div>

        <div data-cutter className='absolute top-[37px] left-[24px] h-[3px] w-[46px] opacity-0'>
          <div className={cn(SKIN.spark, 'absolute top-1/2 right-[60%] h-[2px] w-[120px] -translate-y-1/2')} />
          <div className={cn(SKIN.blade, 'absolute inset-0 rounded-full')} />
        </div>

        <div data-glow-boost className='absolute inset-x-[24px] top-[14px] h-[34px] opacity-0'>
          <div className={cn(SKIN.glowSpill, 'absolute inset-0 rounded-full')} />
          <div className={cn(SKIN.glowLine, 'absolute inset-x-[20px] top-[9.5px] h-[4px] rounded-full')} />
        </div>
      </div>
    </div>
  )
}

// Travels with the print, so the paper below the receipt visibly moves on every feed
const ReceiptTail = ({ height }: { height: number }) => {
  return (
    <div aria-hidden className='w-[384px]' style={{ height }}>
      <div className='flex items-center gap-2 pt-7'>
        <span className='size-[5px] rounded-full bg-[#d4d1c7]' />
        <span className='h-px flex-1 bg-[repeating-linear-gradient(90deg,#cfccc2_0_5px,transparent_5px_9px)]' />
        <span className='size-[5px] rounded-full bg-[#d4d1c7]' />
      </div>
      <p
        className={cn(
          MONO_FONT,
          'mt-4 text-center text-[8.5px] leading-relaxed tracking-[0.06em] text-(--billforge-paper-grey)/80 uppercase'
        )}
      >
        Thank you for building with MotionUIKit
      </p>
    </div>
  )
}

export type PrintJobType = {
  id: number

  // The copy that was on the paper before; it is cut off and leaves
  previous: ReceiptType

  // Seconds the paper takes to advance one document
  duration: number
}

type ReceiptStageProps = {
  ref?: Ref<HTMLDivElement>
  receipt: ReceiptType

  job: PrintJobType | null
  totalReplay: number
  onJobDone: (id: number) => void
  className?: string
}

type FrameType = {
  scale: number

  // Stage height in design px
  height: number
  isCompact: boolean
}

// The 3D paper needs WebGL, so it loads in the browser only (three.js never reaches the server)
const PaperScene = lazy(() => import('@/components/shadcn-studio/blocks/hero-section-73/paper-scene'))

// Never changes, so there is nothing to subscribe to
const subscribe = () => () => {}

let isWebGL2Supported: boolean | undefined

const hasWebGL2 = () => {
  if (isWebGL2Supported === undefined) {
    try {
      isWebGL2Supported = !!document.createElement('canvas').getContext('webgl2')
    } catch {
      isWebGL2Supported = false
    }
  }

  return isWebGL2Supported
}

// The stage is drawn 1000 design px wide so the curl has room to spread
const STAGE_WIDTH = 1000

// Narrowest column the compact stage is drawn for; narrower columns scale it down
const COMPACT_COLUMN = 510

const DESKTOP_QUERY = '(min-width: 1280px)'

const FEED_EASE = [0.3, 0.05, 0.28, 1] as const
const INTRO_EASE = [0.33, 0, 0.12, 1] as const

// The torn edge: 10 px teeth, 5 px deep, across the stage width
const TEETH = Array.from({ length: STAGE_WIDTH / 10 + 1 }, (_, index) => index * 10)

// The torn-off sheet keeps the jagged edge along its top
const TORN_TOP = `polygon(${TEETH.map(x => `${x}px ${x % 20 ? 0 : 5}px`).join(', ')}, 100% 100%, 0 100%)`

// The paper still in the machine has the other half of the tear on its leading edge
const TORN_BOTTOM = `polygon(0 0, 100% 0, ${[...TEETH]
  .reverse()
  .map(x => `${x}px calc(100% - ${x % 20 ? 5 : 0}px)`)
  .join(', ')})`

/**
 * Server HTML: the paper starts inside the machine (the clip slid up, the paper inside it slid back down so it stays put).
 * Script alone moves these two layers from then on, so nothing declarative can restart a feed mid-print
 */
const FEED_START: CSSProperties = { clipPath: TORN_BOTTOM, transform: 'translateY(-100%)', transformOrigin: '50% 0' }
const COUNTER_START: CSSProperties = { transform: 'translateY(100%)' }

// Seconds the old sheet hangs on before it drops, then how long the drop takes
const TEAR_TUG = 0.12
const TEAR_DROP = 0.75

// The new paper starts feeding this long after the cut, while the old sheet is still falling away
const FEED_DELAY = 0.3

// The hanging paper's swing once the motor stops, in degrees about the slot: damped, never a bounce
const SWAY = [0, 0.42, -0.26, 0.12, -0.04, 0]

// Cutter blade width and the slot's inset on each side, in design px
const BLADE = 46
const SLOT_INSET = 24

const ReceiptStage = ({ ref, receipt, job, totalReplay, onJobDone, className }: ReceiptStageProps) => {
  const [frame, setFrame] = useState<FrameType>({ scale: 1, height: STAGE.compactHeight, isCompact: false })
  const [liveHeight, setLiveHeight] = useState(560)
  const [has3dFailed, setHas3dFailed] = useState(false)

  const outerRef = useRef<HTMLDivElement>(null)
  const feedRef = useRef<HTMLDivElement>(null)
  const counterRef = useRef<HTMLDivElement>(null)
  const fallRef = useRef<HTMLDivElement>(null)
  const developRef = useRef<HTMLDivElement>(null)
  const liveRef = useRef<HTMLDivElement>(null)

  const isReducedMotion = useReducedMotion()

  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )

  const isActive = useActive(outerRef)
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const finishJob = useLatestCallback((id: number) => onJobDone(id))

  // The DOM paper stays for screen readers, reduced motion and browsers without WebGL2
  const is3d = isClient && isReducedMotion === false && !has3dFailed && hasWebGL2()
  const bladeTravel = (frame.isCompact ? STAGE.compactMachineWidth : STAGE.machineWidth) - SLOT_INSET * 2 - BLADE
  const curlTop = frame.height - STAGE.curlHeight
  const contentOffset = STAGE.contentTop - STAGE.paperTop
  const maskStart = Math.max(curlTop + 34, STAGE.contentTop + liveHeight + 14) - STAGE.paperTop

  const stageStyle: CSSProperties = {
    width: STAGE_WIDTH,
    height: frame.height,
    transform: `translateX(-50%) scale(${frame.scale})`
  }

  const maskStyle = {
    '--bf-mask-start': `${maskStart}px`,
    '--bf-mask-end': `${maskStart + 110}px`
  } as CSSProperties

  useEffect(() => {
    const outer = outerRef.current

    if (!outer) return

    const desktop = window.matchMedia(DESKTOP_QUERY)

    const measure = () => {
      const { width, height } = outer.getBoundingClientRect()

      if (desktop.matches) {
        const fit = Math.min((STAGE.displayScale * window.innerWidth) / 1440, height / STAGE.designHeight)
        const scale = Math.min(STAGE.displayScale, Math.max(STAGE.minScale, fit))

        setFrame({ scale, height: height / scale, isCompact: false })
      } else {
        setFrame({ scale: Math.min(1, width / COMPACT_COLUMN), height: STAGE.compactHeight, isCompact: true })
      }
    }

    const observer = new ResizeObserver(measure)

    observer.observe(outer)
    desktop.addEventListener('change', measure)

    return () => {
      observer.disconnect()
      desktop.removeEventListener('change', measure)
    }
  }, [])

  // Where the content's fade into the curl starts depends on how many line items it prints
  useEffect(() => {
    const live = liveRef.current

    if (!live) return

    const observer = new ResizeObserver(([entry]) => setLiveHeight(entry.contentRect.height))

    observer.observe(live)

    return () => observer.disconnect()
  }, [])

  const settle = useLatestCallback((feed: HTMLElement, develop: HTMLElement) => {
    animate(develop, { opacity: 0 }, { duration: 0.7, ease: 'easeOut' })
    animate(feed, { rotate: SWAY }, { duration: TIMING.sway, ease: 'easeOut' })
  })

  // Read when a print starts; a resize mid-print shouldn't restart it
  const cutterTravel = useLatestCallback(
    () => (frame.isCompact ? STAGE.compactMachineWidth : STAGE.machineWidth) - SLOT_INSET * 2 - BLADE
  )

  useEffect(() => {
    const feed = feedRef.current
    const counter = counterRef.current

    const develop = developRef.current

    if (!feed || !counter || !develop) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      feed.style.transform = 'none'
      counter.style.transform = 'none'
      develop.style.transform = 'none'

      return
    }

    let isCancelled = false
    const options = { duration: TIMING.introFeed, delay: TIMING.introDelay, ease: INTRO_EASE }
    const feedIn = animate(feed, { y: ['-100%', '0%'] }, options)
    const counterIn = animate([counter, develop], { y: ['100%', '0%'] }, options)
    const developIn = animate(develop, { opacity: 1 }, { duration: 0.2, delay: TIMING.introDelay })

    feedIn.then(() => {
      if (isCancelled) return

      settle(feed, develop)
    })

    return () => {
      isCancelled = true
      feedIn.stop()
      counterIn.stop()
      developIn.stop()
    }
  }, [animate, settle])

  /**
   * Layout effect: the new paper has to be back inside the machine before the browser paints the new document,
   * and the torn-off copy has to be on screen in the same frame
   */
  useLayoutEffect(() => {
    const feed = feedRef.current
    const counter = counterRef.current
    const fall = fallRef.current

    if (!job || !feed || !counter || !fall || is3d) return

    if (isReducedMotion) {
      finishJob(job.id)

      return
    }

    let isCancelled = false
    const develop = developRef.current!
    const drop = fall.offsetHeight + 60
    const tugAt = TEAR_TUG / (TEAR_TUG + TEAR_DROP)
    const feedOptions = { duration: job.duration, delay: TIMING.cut + FEED_DELAY, ease: FEED_EASE }

    feed.style.transform = 'translateY(-100%)'
    counter.style.transform = 'translateY(100%)'
    develop.style.transform = 'translateY(100%)'

    const boost = animate('[data-glow-boost]', { opacity: 1 }, { duration: 0.3, ease: 'easeOut' })

    const cut = animate(
      '[data-cutter]',
      { x: [0, cutterTravel()], opacity: [0, 1, 1, 0] },
      { duration: TIMING.cut, ease: [0.65, 0, 0.35, 1], times: [0, 0.12, 0.85, 1] }
    )

    const tear = animate(
      fall,
      { y: [0, 7, drop * 0.3, drop], x: [0, 0, -6, 10], rotate: [0, 0, -1.1, 2.4] },
      {
        duration: TEAR_TUG + TEAR_DROP,
        delay: TIMING.cut * 0.8,
        times: [0, tugAt, tugAt + (1 - tugAt) * 0.45, 1],
        ease: ['easeOut', 'easeIn', 'easeIn']
      }
    )

    const feedIn = animate(feed, { y: ['-100%', '0%'], rotate: 0 }, feedOptions)
    const counterIn = animate([counter, develop], { y: ['100%', '0%'] }, feedOptions)
    const developIn = animate(develop, { opacity: 1 }, { duration: 0.2, delay: feedOptions.delay })

    feedIn.then(() => {
      if (isCancelled) return

      settle(feed, develop)
      animate('[data-glow-boost]', { opacity: 0 }, { duration: 0.6, ease: 'easeOut' })
      finishJob(job.id)
    })

    return () => {
      isCancelled = true
      boost.stop()
      cut.stop()
      tear.stop()
      feedIn.stop()
      counterIn.stop()
      developIn.stop()
    }
  }, [job, isReducedMotion, animate, is3d, cutterTravel, finishJob, settle])

  const handleCut = () => {
    animate('[data-glow-boost]', { opacity: 1 }, { duration: 0.3, ease: 'easeOut' })
    animate(
      '[data-cutter]',
      { x: [0, bladeTravel], opacity: [0, 1, 1, 0] },
      { duration: TIMING.cut, ease: [0.65, 0, 0.35, 1], times: [0, 0.12, 0.85, 1] }
    )
  }

  const handleGlowOff = () => {
    animate('[data-glow-boost]', { opacity: 0 }, { duration: 0.6, ease: 'easeOut' })
  }

  return (
    <div ref={ref} className={cn('@container relative', className)}>
      <div ref={outerRef} className={cn(STAGE_BOX, 'relative overflow-hidden xl:absolute xl:inset-0')}>
        <div ref={scope} className='absolute top-0 left-1/2 origin-top' style={stageStyle}>
          <div
            aria-hidden
            className='absolute top-[40px] left-1/2 h-[220px] w-[680px] -translate-x-1/2 bg-[radial-gradient(50%_50%_at_50%_30%,rgb(168_232_96/0.075),transparent_72%)]'
          />
          <div
            aria-hidden
            className='absolute inset-x-[150px] top-[160px] bottom-0 bg-[radial-gradient(50%_55%_at_50%_45%,rgb(236_240_226/0.07),transparent_75%)]'
          />

          <ReceiptMachine
            width={frame.isCompact ? STAGE.compactMachineWidth : STAGE.machineWidth}
            height={STAGE.machineHeight}
            isCompact={frame.isCompact}
            introDelay={TIMING.introDelay}
          />

          <div
            className={cn('absolute inset-x-0 bottom-0 overflow-hidden', is3d && 'opacity-0')}
            style={{ top: STAGE.paperTop }}
          >
            {/* Reaches 12 px past the bottom so the torn edge is out of sight once the paper has fed out */}
            <div ref={feedRef} className='absolute inset-x-0 top-0 -bottom-3 overflow-hidden' style={FEED_START}>
              <div ref={counterRef} className='absolute inset-0' style={COUNTER_START}>
                <BillforgePaper
                  className='absolute left-0'
                  style={{ top: -STAGE.paperTop }}
                  stageWidth={STAGE_WIDTH}
                  stageHeight={frame.height}
                  top={STAGE.paperTop}
                  topWidth={STAGE.paperWidth}
                  curlStartWidth={STAGE.paperWidthAtCurl}
                  curlHeight={STAGE.curlHeight}
                  curlWidth={STAGE.curlWidth}
                />
              </div>

              <div className={cn(PRINT_MASK, 'absolute inset-0')} style={maskStyle}>
                <div className='absolute left-1/2 -translate-x-1/2' style={{ top: contentOffset }}>
                  <ReceiptDocument ref={liveRef} receipt={receipt} isTotalHidden={!!job} totalReplay={totalReplay} />
                  <ReceiptTail height={PRINT_GAP} />
                </div>
              </div>

              {/* Thermal paper darkens just after the print head: a band under the slot that the print passes through */}
              <div ref={developRef} className='pointer-events-none absolute inset-0 opacity-0' style={COUNTER_START}>
                <div
                  className={cn(SKIN.develop, 'absolute top-0 left-1/2 h-[170px] -translate-x-1/2')}
                  style={{ width: STAGE.paperWidth - 6 }}
                />
              </div>
            </div>

            {job && (
              <div ref={fallRef} className='absolute inset-0 origin-[50%_0]' style={{ clipPath: TORN_TOP }}>
                <BillforgePaper
                  isLoose
                  className='absolute left-0'
                  style={{ top: -STAGE.paperTop }}
                  stageWidth={STAGE_WIDTH}
                  stageHeight={frame.height}
                  top={STAGE.paperTop}
                  topWidth={STAGE.paperWidth}
                  curlStartWidth={STAGE.paperWidthAtCurl}
                  curlHeight={STAGE.curlHeight}
                  curlWidth={STAGE.curlWidth}
                />
                <div className={cn(PRINT_MASK, 'absolute inset-0')} style={maskStyle}>
                  <div className='absolute left-1/2 -translate-x-1/2' style={{ top: contentOffset }}>
                    <ReceiptDocument receipt={job.previous} isStatic />
                    <ReceiptTail height={PRINT_GAP} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {is3d && (
          <Suspense fallback={null}>
            <PaperScene
              receipt={receipt}
              job={job}
              scale={frame.scale}
              isActive={isActive}
              onCut={handleCut}
              onGlowOff={handleGlowOff}
              onJobDone={onJobDone}
              onFail={() => setHas3dFailed(true)}
            />
          </Suspense>
        )}
      </div>
    </div>
  )
}

export default ReceiptStage
