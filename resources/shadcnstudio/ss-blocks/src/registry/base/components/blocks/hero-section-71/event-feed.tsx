'use client'

import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'

import { AnimatePresence, m, useInView } from 'motion/react'

import { cn } from '@/lib/utils'

import { Card } from '@/components/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  EASE_OUT,
  EVENTS,
  FEED,
  MONO_FONT,
  MONO_LOGO,
  MONO_LOGOS,
  TIMING,
  usePageVisible,
  useReducedMotion
} from '@/components/shadcn-studio/blocks/hero-section-71/data'
import type { FeedEventType } from '@/components/shadcn-studio/blocks/hero-section-71/data'

import RelayLogo from '@/assets/svg/relay-logo'

// The back two cards only peek out below the front one, so the deck doesn't take three cards of height
const SLOTS = [
  { transform: 'translateY(0px) scale(1)', opacity: 1, filter: 'blur(0px)' },
  { transform: 'translateY(13px) scale(0.94)', opacity: 0.9, filter: 'blur(0px)' },
  { transform: 'translateY(26px) scale(0.88)', opacity: 0.68, filter: 'blur(0px)' }
]

const ENTER = { transform: 'translateY(-22px) scale(1.04)', opacity: 0, filter: 'blur(6px)' }
const LEAVE = { transform: 'translateY(40px) scale(0.82)', opacity: 0, filter: 'blur(0px)' }

const SETTLE = { type: 'spring', stiffness: 240, damping: 26, mass: 0.9 } as const

const Avatar = ({ event }: { event: FeedEventType }) => {
  if (event.source === 'agent') return <RelayLogo className='size-8 shrink-0' />

  if (event.source === 'person') {
    return (
      <span className='text-primary flex size-8 shrink-0 items-center justify-center rounded-full bg-(--relay-signal-soft) text-[12px] font-semibold'>
        {event.initials}
      </span>
    )
  }

  if (event.source === 'tests') {
    return (
      <span className='bg-muted text-foreground flex size-8 shrink-0 items-center justify-center rounded-full'>
        <IconPlaceholder
          lucide='FlaskConicalIcon'
          tabler='IconFlask'
          hugeicons='TestTubeIcon'
          phosphor='FlaskIcon'
          remixicon='RiFlaskLine'
          strokeWidth={2}
          className='size-4'
        />
      </span>
    )
  }

  const Logo = event.logo

  return (
    <span className='border-border bg-card flex size-8 shrink-0 items-center justify-center rounded-full border'>
      {Logo && <Logo width={16} height={16} className={cn('size-4', MONO_LOGOS.has(Logo) && MONO_LOGO)} />}
    </span>
  )
}

type FeedCardProps = {
  event: FeedEventType
  isFront: boolean
  step: number
}

const FeedCard = ({ event, isFront, step }: FeedCardProps) => {
  return (
    <Card className='bg-card relative flex flex-row items-center gap-3 overflow-hidden rounded-[14px] border border-(--relay-edge) px-3.5 py-3 text-left text-base leading-[1.5] shadow-[0_1px_2px_rgb(var(--relay-shadow)/calc(0.05*var(--relay-shadow-strength))),0_18px_36px_-18px_rgb(36_52_120/calc(0.35*var(--relay-shadow-strength)))] ring-0'>
      <m.div
        initial={false}
        animate={{ opacity: isFront ? 1 : 0 }}
        transition={{ duration: 0.3, ease: EASE_OUT }}
        className='flex min-w-0 flex-1 items-center gap-3'
      >
        <Avatar event={event} />
        <div className='min-w-0 flex-1'>
          <p className='truncate text-[13.5px] leading-snug text-(--relay-grey)'>
            <span className='text-foreground font-semibold'>{event.actor}</span> {event.action}{' '}
            <span className='text-foreground font-semibold'>{event.target}</span>
          </p>
          <p
            className={cn(
              'text-muted-foreground mt-0.5 truncate',
              event.isCode ? cn(MONO_FONT, 'text-[11.5px]') : 'text-[12px]',

              // After the font size, or cn merges the line height away
              'leading-snug'
            )}
          >
            {event.meta}
          </p>
        </div>
        <span className={cn('text-muted-foreground shrink-0 self-start text-[11px] tabular-nums', MONO_FONT)}>
          {step}/{EVENTS.length}
        </span>
      </m.div>
    </Card>
  )
}

const wrap = (step: number) => ((step % EVENTS.length) + EVENTS.length) % EVENTS.length

const EventFeed = () => {
  const [isHovered, setIsHovered] = useState(false)
  const [head, setHead] = useState(0)

  const rootRef = useRef<HTMLDivElement | null>(null)

  const isInView = useInView(rootRef)
  const isReducedMotion = useReducedMotion()
  const isPageVisible = usePageVisible()

  const isRunning = isInView && isPageVisible && !isHovered && !isReducedMotion

  // Newest first. `head` only grows, so each arrival gets a fresh key and only the back card exits
  const visible = SLOTS.map((_, slot) => {
    const step = head - slot

    return { step, event: EVENTS[wrap(step)] }
  })

  // Keyed on `head`, so each step gets its full time in front
  useEffect(() => {
    if (!isRunning) return

    const timer = window.setTimeout(() => setHead(value => value + 1), FEED.everyMs)

    return () => window.clearTimeout(timer)
  }, [head, isRunning])

  const handlePointerEnter = () => {
    setIsHovered(true)
  }

  const handlePointerLeave = () => {
    setIsHovered(false)
  }

  return (
    <m.div
      ref={rootRef}
      data-orbit-avoid
      initial={{ opacity: 0, transform: 'translateY(16px)' }}
      animate={{ opacity: 1, transform: 'translateY(0px)' }}
      transition={{ duration: 0.9, delay: TIMING.stageDelay, ease: EASE_OUT }}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className='relative mx-auto h-[92px] w-[min(var(--feed-width),100%)]'
      style={{ '--feed-width': `${FEED.width}px` } as CSSProperties}
    >
      <p className='sr-only'>
        Example run: {EVENTS.map(event => `${event.actor} ${event.action} ${event.target}`).join(', then ')}.
      </p>

      <div aria-hidden>
        <AnimatePresence initial={false}>
          {visible.map(({ step, event }, slot) => (
            <m.div
              key={step}
              initial={ENTER}
              animate={SLOTS[slot]}
              exit={LEAVE}
              transition={{ ...SETTLE, opacity: { duration: 0.4, ease: EASE_OUT }, filter: { duration: 0.4 } }}
              style={{ zIndex: SLOTS.length - slot }}
              className='absolute inset-x-0 top-0 origin-top'
            >
              <FeedCard event={event} isFront={slot === 0} step={wrap(step) + 1} />
            </m.div>
          ))}
        </AnimatePresence>
      </div>
    </m.div>
  )
}

export default EventFeed
