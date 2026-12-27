'use client'

import { useEffect, useRef } from 'react'
import type { ReactNode, Ref } from 'react'

import { AnimatePresence, animate, m, useMotionValue, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import {
  DOCUMENT,
  MONO_FONT,
  TAX_RATE,
  decimalsFor,
  formatMoney
} from '@/components/shadcn-studio/blocks/hero-section-73/data'
import type { ReceiptType } from '@/components/shadcn-studio/blocks/hero-section-73/data'

import BillforgeBrandMark from '@/assets/svg/billforge-brand-mark'
import BillforgeQr from '@/assets/svg/billforge-qr'

type AnimatedAmountProps = {
  value: number

  // Change it to count up again from just below the value, as when a printed total lands
  replay?: number
  className?: string
}

// How far below the value a replayed count starts, so the change reads as settling rather than spinning
const REPLAY_FROM = 0.86

// Renders through a motion value, so a tween re-renders nothing. Keeps the target's decimals, so $412.50 never flickers
// to $412
const AnimatedAmount = ({ value, replay = 0, className }: AnimatedAmountProps) => {
  const shownRef = useRef(value)
  const replayRef = useRef(replay)

  const isReducedMotion = useReducedMotion()
  const text = useMotionValue(formatMoney(value))

  useEffect(() => {
    const decimals = decimalsFor(value)
    const isReplay = replay !== replayRef.current

    replayRef.current = replay

    if (isReducedMotion) {
      shownRef.current = value
      text.set(formatMoney(value, decimals))

      return
    }

    const controls = animate(isReplay ? value * REPLAY_FROM : shownRef.current, value, {
      duration: isReplay ? 0.6 : 0.42,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: latest => {
        shownRef.current = latest
        text.set(formatMoney(latest, decimals))
      }
    })

    return () => controls.stop()
  }, [value, replay, isReducedMotion, text])

  return <m.span className={className}>{text}</m.span>
}

type ReceiptDocumentProps = {
  ref?: Ref<HTMLDivElement>
  receipt: ReceiptType

  // A copy feeding out of frame: it never animates its own contents
  isStatic?: boolean

  // While the paper advances, the total is held back so it lands last
  isTotalHidden?: boolean
  totalReplay?: number
  className?: string
}

const swap = {
  initial: { opacity: 0, y: 3 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3, ease: 'easeOut' }
} as const

const itemMotion = {
  initial: { opacity: 0, height: 0 },
  animate: { opacity: 1, height: 'auto' },
  exit: { opacity: 0, height: 0 },
  transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
} as const

const SwapText = ({ text, isStatic }: { text: string; isStatic: boolean }) => {
  return isStatic ? (
    <span>{text}</span>
  ) : (
    <m.span key={text} className='inline-block' {...swap}>
      {text}
    </m.span>
  )
}

const Rule = ({ className }: { className?: string }) => {
  return (
    <div
      aria-hidden
      className={cn('h-px bg-[repeating-linear-gradient(90deg,#cfccc1_0_4px,transparent_4px_8px)]', className)}
    />
  )
}

const Label = ({ children, className }: { children: ReactNode; className?: string }) => {
  return (
    <span
      className={cn(
        MONO_FONT,
        'text-[8px] leading-none font-medium tracking-[0.16em] text-(--billforge-paper-grey) uppercase',
        className
      )}
    >
      {children}
    </span>
  )
}

const Amount = ({ value, isStatic, replay }: { value: number; isStatic: boolean; replay?: number }) => {
  return isStatic ? <>{formatMoney(value)}</> : <AnimatedAmount value={value} replay={replay} />
}

const ReceiptDocument = ({
  ref,
  receipt,
  isStatic = false,
  isTotalHidden = false,
  totalReplay = 0,
  className
}: ReceiptDocumentProps) => {
  return (
    <div ref={ref} className={cn('relative w-[384px] text-(--billforge-paper-ink) select-none', className)}>
      <div className='flex items-start justify-between'>
        <div className='flex items-center gap-2.5'>
          <BillforgeBrandMark brand='motionuikit' className='size-6 shrink-0' />
          <span>
            <span className='block text-[15px] leading-none font-bold tracking-[-0.03em]'>{DOCUMENT.merchant}</span>
            <Label className='mt-[5px] block'>{DOCUMENT.merchantSite}</Label>
          </span>
        </div>
        <span className='text-right'>
          <span className={cn(MONO_FONT, 'block text-[11px] leading-none font-bold tracking-[0.24em] uppercase')}>
            <SwapText text={receipt.tag} isStatic={isStatic} />
          </span>
          <Label className='mt-[5px] block'>№ {receipt.number}</Label>
        </span>
      </div>

      <div className='mt-3.5 h-[1.4px] bg-(--billforge-paper-ink)' />

      <div className='mt-7 flex items-start justify-between gap-4'>
        <div className='flex min-w-0 items-start gap-3'>
          <BillforgeBrandMark brand={receipt.showcase.mark} className='size-[46px] shrink-0' />
          <div className='min-w-0 pt-0.5'>
            <Label>{receipt.showcase.kind}</Label>
            <p className='mt-[7px] truncate text-[30px] leading-none font-bold tracking-[-0.04em]'>
              <SwapText text={receipt.showcase.name} isStatic={isStatic} />
            </p>
            <p className='mt-[7px] truncate text-[10.5px] leading-none text-(--billforge-paper-grey)'>
              {receipt.showcase.note}
            </p>
          </div>
        </div>
        <div className='shrink-0 pt-0.5 text-right'>
          <Label>
            <SwapText text={receipt.amountLabel} isStatic={isStatic} />
          </Label>
          <m.p
            className='mt-[7px] text-[30px] leading-none font-bold tracking-[-0.04em] tabular-nums'
            initial={false}
            animate={isTotalHidden ? { opacity: 0, y: 5 } : { opacity: 1, y: 0 }}
            transition={{ duration: isTotalHidden ? 0.15 : 0.35, ease: 'easeOut' }}
          >
            {isStatic ? formatMoney(receipt.total, 2) : <AnimatedAmount value={receipt.total} replay={totalReplay} />}
          </m.p>
          <p className='mt-[7px] text-[10.5px] leading-none text-(--billforge-paper-grey)'>
            {receipt.dateLabel} {receipt.dueOn}
          </p>
        </div>
      </div>

      <Rule className='mt-6' />
      <dl className='grid grid-cols-2 py-4'>
        {[
          ['Billed to', receipt.client],
          ['Issued', receipt.issuedOn]
        ].map(([term, value], index) => (
          <div key={term} className={cn('min-w-0', index === 1 && 'pl-3')}>
            <dt>
              <Label>{term}</Label>
            </dt>
            <dd className='mt-[7px] truncate text-[12.5px] leading-none font-medium'>{value}</dd>
          </div>
        ))}
      </dl>
      <Rule />

      <ol className='mt-0.5'>
        <AnimatePresence initial={false}>
          {receipt.items.map((item, index) => (
            <m.li key={item.id} className='overflow-hidden' {...(isStatic ? {} : itemMotion)}>
              {index > 0 && <Rule className='ml-[38px] opacity-45' />}
              <div className='flex gap-3 py-[9px]'>
                <BillforgeBrandMark brand={item.mark} className='size-[26px] shrink-0' />
                <span className='min-w-0 flex-1'>
                  <span className='block truncate text-[13.5px] leading-tight font-semibold tracking-[-0.02em]'>
                    {item.name}
                  </span>
                  <span className='mt-[2px] block truncate text-[10.5px] leading-tight text-(--billforge-paper-grey)'>
                    {item.plan}
                  </span>
                </span>
                <span className='shrink-0 text-right text-[13.5px] font-semibold tracking-[-0.02em] tabular-nums'>
                  <Amount value={item.amount} isStatic={isStatic} />
                </span>
              </div>
            </m.li>
          ))}
        </AnimatePresence>
      </ol>

      <Rule />

      <dl className='mt-3.5 space-y-[9px] pl-[38px] text-[12px]'>
        <div className='flex items-baseline justify-between'>
          <dt className='text-(--billforge-paper-ink)/78'>Subtotal</dt>
          <dd className='font-semibold tabular-nums'>
            <Amount value={receipt.subtotal} isStatic={isStatic} />
          </dd>
        </div>
        <AnimatePresence initial={false}>
          {receipt.discountLabel && (
            <m.div
              key='discount'
              className='flex items-baseline justify-between overflow-hidden'
              {...(isStatic ? {} : itemMotion)}
            >
              <dt className='text-(--billforge-paper-ink)/78'>{receipt.discountLabel}</dt>
              <dd className='font-semibold tabular-nums'>−{formatMoney(receipt.discount)}</dd>
            </m.div>
          )}
        </AnimatePresence>
        {receipt.tax > 0 && (
          <div className='flex items-baseline justify-between'>
            <dt className='text-(--billforge-paper-ink)/78'>Tax · {Math.round(TAX_RATE * 100)}%</dt>
            <dd className='font-semibold tabular-nums'>{formatMoney(receipt.tax)}</dd>
          </div>
        )}
      </dl>

      <div className='mt-4 flex h-[46px] items-center justify-between rounded-[10px] bg-(--billforge-paper-lime) px-3.5 shadow-[inset_0_0_0_1px_rgb(150_180_90/0.22)]'>
        <Label className='text-[#56663a]'>
          <SwapText text={receipt.totalLabel} isStatic={isStatic} />
        </Label>
        <span className='text-[22px] leading-none font-bold tracking-[-0.03em] tabular-nums'>
          {formatMoney(receipt.total, 2)}
        </span>
      </div>

      <div className='mt-6 flex items-start gap-4'>
        <BillforgeQr code={receipt.payUrl} className='size-[52px] shrink-0 text-[#202019]' />
        <div className='min-w-0 pt-0.5'>
          <p className={cn(MONO_FONT, 'text-[9.5px] leading-none font-bold tracking-[0.16em] uppercase')}>
            {receipt.payCall}
          </p>
          <p className='mt-[7px] truncate text-[12.5px] leading-none font-medium'>{receipt.payUrl}</p>
          <p
            className={cn(
              MONO_FONT,
              'mt-[8px] text-[7.5px] leading-none font-medium tracking-[0.45em] text-(--billforge-paper-grey) uppercase'
            )}
          >
            Powered by BillForge
          </p>
        </div>
      </div>
    </div>
  )
}

export default ReceiptDocument
