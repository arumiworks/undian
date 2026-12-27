'use client'

import { useContext, useEffect, useRef } from 'react'
import type { CSSProperties, RefObject } from 'react'

import { m, useMotionValue, useSpring, useTransform } from 'motion/react'

import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  CLASSES,
  EASE,
  IntroContext,
  WHEEL,
  buttonClass,
  useActive,
  useReducedMotion
} from '@/components/shadcn-studio/blocks/hero-section-75/data'
import type { ClassType } from '@/components/shadcn-studio/blocks/hero-section-75/data'
import RollText from '@/components/shadcn-studio/blocks/hero-section-75/roll-text'

const STEP = 360 / WHEEL.cards

// `order` is the distance from the top card, so the entrance spreads outwards from the centre
const CARDS = Array.from({ length: WHEEL.cards }, (_, index) => ({
  index,
  item: CLASSES[index % CLASSES.length],
  order: Math.min(index, WHEEL.cards - index)
}))

type PhotoWheelProps = {
  onJoin: (item: ClassType) => void

  // The hero: its scroll gestures turn the wheel
  gestureRef: RefObject<HTMLElement | null>
}

const PhotoWheel = ({ onJoin, gestureRef }: PhotoWheelProps) => {
  const rootRef = useRef<HTMLDivElement>(null)

  const isReducedMotion = useReducedMotion()
  const isReady = useContext(IntroContext)
  const isActive = useActive(rootRef)
  const drift = useMotionValue(0)
  const scrolled = useMotionValue(0)

  useEffect(() => {
    const element = gestureRef.current

    if (!element || isReducedMotion) return

    let travel = 0
    let isLocked = false
    let lastStep = 0
    let lastEvent = 0

    const step = () => scrolled.set(scrolled.get() + STEP)

    const handleWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) < Math.abs(event.deltaX)) return

      const now = performance.now()

      // A gesture ends once the wheel has been quiet for a moment and the minimum gap has passed
      if (isLocked && now - lastStep > WHEEL.lockMs && now - lastEvent > 160) isLocked = false
      lastEvent = now
      event.preventDefault()

      if (isLocked) return

      travel += event.deltaY

      if (Math.abs(travel) < WHEEL.threshold) return

      step()
      travel = 0
      isLocked = true
      lastStep = now
    }

    let startY = 0
    const handleTouchStart = (event: TouchEvent) => (startY = event.touches[0].clientY)

    const handleTouchEnd = (event: TouchEvent) => {
      if (Math.abs(event.changedTouches[0].clientY - startY) > 40) step()
    }

    element.addEventListener('wheel', handleWheel, { passive: false })
    element.addEventListener('touchstart', handleTouchStart, { passive: true })
    element.addEventListener('touchend', handleTouchEnd, { passive: true })

    return () => {
      element.removeEventListener('wheel', handleWheel)
      element.removeEventListener('touchstart', handleTouchStart)
      element.removeEventListener('touchend', handleTouchEnd)
    }
  }, [gestureRef, isReducedMotion, scrolled])

  const smoothScrolled = useSpring(scrolled, { stiffness: WHEEL.stiffness, damping: WHEEL.damping })
  const rotate = useTransform(() => drift.get() + smoothScrolled.get())

  useEffect(() => {
    if (isReducedMotion || !isActive || !isReady) return

    let frame = 0
    let last = performance.now()

    const tick = (now: number) => {
      const seconds = Math.min((now - last) / 1000, 0.1)

      last = now
      drift.set(drift.get() + WHEEL.speed * seconds)
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [isReducedMotion, isActive, isReady, drift])

  return (
    <div
      ref={rootRef}
      className='pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black_50%,transparent_74%)]'
    >
      {/* One 0×0 hub turns, so the whole wheel is a single compositor transform */}
      <m.div
        style={{ rotate: isReducedMotion ? 0 : rotate }}
        className='absolute top-[calc(var(--top)_+_var(--card-h)/2_+_var(--r))] left-1/2 size-0'
      >
        {CARDS.map(({ index, item, order }) => {
          const isCopy = index >= CLASSES.length

          return (
            <div
              key={index}
              style={{ '--a': `${index * STEP}deg` } as CSSProperties}
              className='absolute top-[calc(var(--card-h)/-2)] left-[calc(var(--card-w)/-2)] h-(--card-h) w-(--card-w) [transform:rotate(var(--a))_translateY(calc(var(--r)*-1))]'
            >
              <m.div
                initial={isReducedMotion ? false : { opacity: 0, y: 28, scale: 0.9 }}
                animate={isReady ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 28, scale: 0.9 }}
                transition={{ delay: 0.1 + order * 0.06, duration: 0.6, ease: EASE }}
                className='bg-muted relative size-full overflow-hidden rounded-[22px] shadow-[0_22px_40px_-22px_rgb(27_42_55/0.45)]'
              >
                <img
                  src={item.image}
                  alt={isCopy ? '' : item.alt}
                  width={320}
                  height={376}
                  loading={order > 3 ? 'lazy' : undefined}
                  fetchPriority={index === 0 ? 'high' : undefined}
                  decoding='async'
                  className='size-full object-cover'
                />
                {/* A blurred copy cut to the strip, drawn once: a live backdrop blur would redraw as the wheel turns */}
                <img
                  src={item.image}
                  alt=''
                  aria-hidden
                  width={320}
                  height={376}
                  loading={order > 3 ? 'lazy' : undefined}
                  decoding='async'
                  className='absolute inset-0 size-full scale-110 [mask-image:linear-gradient(to_top,black_30.2%,transparent_30.7%)] object-cover blur-lg saturate-150'
                />
                <span
                  aria-hidden
                  className='absolute inset-x-0 bottom-0 h-[28.25%] border-t border-white/40 bg-[rgb(27_42_55/0.16)]'
                />

                <span
                  aria-hidden={isCopy}
                  className='absolute inset-x-2.5 bottom-2.5 flex items-end justify-between gap-2 text-white md:inset-x-3 md:bottom-3'
                >
                  <span className='min-w-0 [text-shadow:0_1px_6px_rgb(27_42_55/0.35)]'>
                    <span className='block text-[14px] leading-tight font-medium whitespace-nowrap md:text-[16px] lg:text-[17px] lg:[@media(max-height:899px)]:text-[clamp(13px,calc(var(--card-h)*0.09),17px)]'>
                      {item.label}
                    </span>
                    <span className='mt-0.5 hidden text-[10px] whitespace-nowrap text-white/85 md:block lg:text-[11px] lg:[@media(max-height:899px)]:text-[10px]'>
                      {item.meta.split(' · ')[0]}
                    </span>
                  </span>
                  {/* On short laptops the cards get small, so the pill moves to the top corner */}
                  <Button
                    variant='ghost'
                    size='sm'
                    type='button'
                    onClick={() => onJoin(item)}
                    tabIndex={isCopy ? -1 : undefined}
                    aria-label={`Join ${item.label}`}
                    className={buttonClass(
                      'group/join focus-visible:outline-foreground pointer-events-auto hidden h-7 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-white px-2.5 text-[11px] font-semibold text-[#1b2a37] shadow-[0_8px_18px_-8px_rgb(27_42_55/0.45)] transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-95 lg:flex lg:[@media(max-height:899px)]:absolute lg:[@media(max-height:899px)]:right-0 lg:[@media(max-height:899px)]:bottom-[calc(var(--card-h)_-_3rem)] lg:[@media(max-height:899px)]:h-6 lg:[@media(max-height:899px)]:px-2 lg:[@media(max-height:899px)]:text-[10px]'
                    )}
                  >
                    <IconPlaceholder
                      lucide='PlusIcon'
                      tabler='IconPlus'
                      hugeicons='PlusSignIcon'
                      phosphor='PlusIcon'
                      remixicon='RiAddLine'
                      aria-hidden
                      className='size-3'
                      strokeWidth={2.6}
                    />
                    <RollText text='Join' rollClassName='group-hover/join:-translate-y-full' />
                  </Button>
                </span>
              </m.div>
            </div>
          )
        })}
      </m.div>
    </div>
  )
}

export default PhotoWheel
