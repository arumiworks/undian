'use client'

import { useEffect, useRef, useState } from 'react'

import { AnimatePresence, animate, motion } from 'motion/react'
import { useMedia } from 'react-use'

import { cn } from '@/lib/utils'

import { Card } from '@/components/ui/card'

import { EASE_OUT, LAST_STEP, LEDGER, TIMING, formatUsd } from '@/components/shadcn-studio/blocks/hero-section-68/data'
import type { PaymentType } from '@/components/shadcn-studio/blocks/hero-section-68/data'

const MONO = 'font-["Geist_Mono",ui-monospace,SFMono-Regular,Menlo,monospace]'

const DOT_IDLE = 'bg-card shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--foreground)_22%,transparent)]'
const DOT_REACHED = 'bg-primary'

const DOT_CURRENT =
  'bg-card shadow-[inset_0_0_0_2px_var(--primary),0_0_0_4px_color-mix(in_srgb,var(--primary)_12%,transparent)]'

// "09:41:02" plus whole seconds: each step stamps a second after the last
const stamp = (time: string, plus: number) => {
  const [hours, minutes, seconds] = time.split(':').map(Number)
  const total = hours * 3600 + minutes * 60 + seconds + plus

  return [Math.floor(total / 3600) % 24, Math.floor(total / 60) % 60, total % 60]
    .map(part => String(part).padStart(2, '0'))
    .join(':')
}

const formatCredit = (value: number) => `+${formatUsd(value)}`

const summary = (step: number, payment: PaymentType) => {
  if (step === 0) return `Received via ${payment.via}`
  if (step === 1) return 'Identity, fraud and limit checks passed'

  return `Routed to ${payment.account} · ${payment.rule}`
}

// Writes the text node directly: React renders the first string once, so it never snaps to the final value
const CountingAmount = ({ value, className }: { value: number; className?: string }) => {
  const [initial] = useState(() => formatCredit(value))

  const ref = useRef<HTMLSpanElement>(null)
  const current = useRef(value)

  const isReducedMotion = useMedia('(prefers-reduced-motion: reduce)', false)

  useEffect(() => {
    const node = ref.current

    if (!node) return

    if (isReducedMotion) {
      current.current = value
      node.textContent = formatCredit(value)

      return
    }

    node.textContent = formatCredit(current.current)

    const controls = animate(current.current, value, {
      duration: 0.7,
      ease: EASE_OUT,
      onUpdate: latest => {
        current.current = latest
        node.textContent = formatCredit(latest)
      }
    })

    return () => controls.stop()
  }, [value, isReducedMotion])

  return (
    <span ref={ref} className={className}>
      {initial}
    </span>
  )
}

// A fixed-height box, so swapping the line never moves anything around it
const Swap = ({ id, children, className }: { id: string; children: string; className?: string }) => (
  <span className={cn('relative block overflow-hidden', className)}>
    <AnimatePresence initial={false}>
      <motion.span
        key={id}
        initial={{ opacity: 0, y: '70%' }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: '-70%' }}
        transition={{ duration: 0.35, ease: EASE_OUT }}
        className='absolute inset-0 truncate'
      >
        {children}
      </motion.span>
    </AnimatePresence>
  </span>
)

type ProcessCardProps = {
  step: number
  payment: PaymentType
}

// The shader reads this card's centre (data-stream-waist), so every region keeps a fixed size
const ProcessCard = ({ step, payment }: ProcessCardProps) => {
  const isDone = step === LAST_STEP

  return (
    <motion.article
      data-ui
      data-stream-waist
      data-arc-reveal
      aria-label={`${payment.label}, ${LEDGER.steps[step]}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: TIMING.cardDelay, ease: EASE_OUT }}
      className='w-full max-w-[460px] text-left'
    >
      <Card className='gap-0 rounded-[14px] border border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] bg-[color-mix(in_srgb,var(--card)_97%,transparent)] py-0 text-base leading-[1.5] shadow-[inset_0_1px_0_color-mix(in_srgb,var(--foreground)_5%,transparent),0_24px_48px_-24px_rgb(0_0_0/0.9)] ring-0'>
        <header className='px-5 pt-4 pb-4'>
          <div className={cn(MONO, 'text-muted-foreground flex items-center justify-between gap-3 text-[11px]')}>
            <Swap id={payment.id} className='h-4 flex-1'>
              {`${payment.id} · ${payment.via}`}
            </Swap>
            <Swap id={`${payment.id}-time`} className='h-4 w-[64px] shrink-0 text-right'>
              {payment.time}
            </Swap>
          </div>

          <div className='mt-2 flex items-baseline justify-between gap-4'>
            <Swap id={payment.label} className='h-6 flex-1 text-[16px] font-medium tracking-[-0.01em]'>
              {payment.label}
            </Swap>
            <CountingAmount
              value={payment.amount}
              className='block w-[124px] shrink-0 text-right text-[20px] font-semibold tracking-[-0.02em] tabular-nums'
            />
          </div>
        </header>

        <div className='border-t border-white/[0.07] px-5 pt-4 pb-3.5'>
          <div className='relative mx-[5px] h-px bg-white/10'>
            <motion.div
              initial={false}
              animate={{ scaleX: step / LAST_STEP }}
              transition={{ duration: LEDGER.stepSeconds * 0.7, ease: [0.45, 0, 0.25, 1] }}
              className='bg-primary absolute inset-0 origin-left'
            />
            {LEDGER.steps.map((label, index) => (
              <span
                key={label}
                className={cn(
                  'absolute top-1/2 size-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-[background-color,box-shadow] duration-350 ease-[ease]',
                  index === step && !isDone ? DOT_CURRENT : index <= step ? DOT_REACHED : DOT_IDLE
                )}
                style={{ left: `${(index / LAST_STEP) * 100}%` }}
              />
            ))}
          </div>

          <ol className='mt-3.5 grid grid-cols-3'>
            {LEDGER.steps.map((label, index) => {
              const isReached = index <= step

              return (
                <li
                  key={label}
                  aria-current={index === step ? 'step' : undefined}
                  className={cn(index === 0 ? 'text-left' : index === LAST_STEP ? 'text-right' : 'text-center')}
                >
                  <span
                    className={cn(
                      'block text-[13px] font-medium transition-colors duration-300',
                      isReached ? 'text-foreground' : 'text-muted-foreground/55'
                    )}
                  >
                    {label}
                  </span>
                  <span
                    className={cn(
                      MONO,
                      'mt-0.5 block text-[11px] tabular-nums transition-colors duration-300',
                      isReached ? 'text-muted-foreground' : 'text-muted-foreground/35'
                    )}
                  >
                    {isReached ? stamp(payment.time, index) : '--:--:--'}
                  </span>
                </li>
              )
            })}
          </ol>
        </div>

        <footer className='flex items-center justify-between gap-4 border-t border-white/[0.07] px-5 py-3 text-[12.5px]'>
          <Swap id={`${payment.id}-${step}`} className='text-muted-foreground h-[18px] flex-1'>
            {summary(step, payment)}
          </Swap>
          <span
            className={cn(
              'shrink-0 text-[12px] font-medium tabular-nums transition-colors duration-300',
              isDone ? 'text-primary' : 'text-muted-foreground/70'
            )}
          >
            {isDone ? 'Settled' : `Step ${step + 1} of ${LEDGER.steps.length}`}
          </span>
        </footer>
      </Card>
    </motion.article>
  )
}

export default ProcessCard
