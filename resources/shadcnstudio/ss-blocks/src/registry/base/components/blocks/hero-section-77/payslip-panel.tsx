'use client'

import { useEffect, useRef } from 'react'
import type { CSSProperties, ReactNode, SVGProps } from 'react'

import { AnimatePresence, animate, m } from 'motion/react'

import { cn } from '@/lib/utils'

import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  CARD_HOVER,
  COMPANY,
  COUNTRIES,
  COUNTRY_IDS,
  EASE_OUT,
  ELEVATE,
  MONO,
  PAYS,
  PEOPLE,
  STEP,
  money,
  monthName
} from '@/components/shadcn-studio/blocks/hero-section-77/data'
import type { CountryId, PatternType, PayRunType } from '@/components/shadcn-studio/blocks/hero-section-77/data'

const EASE = [0.22, 1, 0.36, 1] as const

// Rolls like an odometer: the old value leaves the top as the new one arrives from below, never overlapping
export const Figure = ({ value }: { value: string }) => (
  <span className='relative inline-block overflow-hidden align-bottom'>
    <AnimatePresence mode='popLayout' initial={false}>
      <m.span
        key={value}
        initial={{ transform: 'translateY(100%)' }}
        animate={{ transform: 'translateY(0%)' }}
        exit={{ transform: 'translateY(-100%)' }}
        transition={{ duration: 0.28, ease: EASE }}
        className='inline-block whitespace-nowrap'
      >
        {value}
      </m.span>
    </AnimatePresence>
  </span>
)

export const CheckIcon = ({ className, strokeWidth }: { className: string; strokeWidth?: number }) => (
  <IconPlaceholder
    lucide='CheckIcon'
    tabler='IconCheck'
    hugeicons='Tick02Icon'
    phosphor='CheckIcon'
    remixicon='RiCheckLine'
    aria-hidden
    className={className}
    strokeWidth={strokeWidth}
  />
)

// Each on a 24 × 18 field
const FLAGS: Record<CountryId, ReactNode> = {
  uk: (
    <>
      <path fill='#1f3a8a' d='M0 0h24v18H0z' />
      <path stroke='#fff' strokeWidth='3.6' d='m0 0 24 18M24 0 0 18' />
      <path stroke='#d0202f' strokeWidth='1.4' d='m0 0 24 18M24 0 0 18' />
      <path stroke='#fff' strokeWidth='6' d='M12 0v18M0 9h24' />
      <path stroke='#d0202f' strokeWidth='3.4' d='M12 0v18M0 9h24' />
    </>
  ),
  de: (
    <>
      <path fill='#16181d' d='M0 0h24v6H0z' />
      <path fill='#d7192d' d='M0 6h24v6H0z' />
      <path fill='#f7c52b' d='M0 12h24v6H0z' />
    </>
  ),
  in: (
    <>
      <path fill='#f5922f' d='M0 0h24v6H0z' />
      <path fill='#fff' d='M0 6h24v6H0z' />
      <path fill='#16883e' d='M0 12h24v6H0z' />
      <circle cx='12' cy='9' r='2.2' fill='none' stroke='#1f3a8a' strokeWidth='0.9' />
      <circle cx='12' cy='9' r='0.7' fill='#1f3a8a' />
    </>
  ),
  jp: (
    <>
      <path fill='#fff' d='M0 0h24v18H0z' />
      <circle cx='12' cy='9' r='5.2' fill='#c8102e' />
    </>
  ),
  br: (
    <>
      <path fill='#1a9a4b' d='M0 0h24v18H0z' />
      <path fill='#f9d32c' d='M12 2 22 9l-10 7L2 9z' />
      <circle cx='12' cy='9' r='4' fill='#25408f' />
    </>
  )
}

export const CountryFlag = ({ country, ...props }: SVGProps<SVGSVGElement> & { country: CountryId }) => (
  <svg viewBox='0 0 24 18' preserveAspectRatio='xMidYMid slice' fill='none' aria-hidden {...props}>
    {FLAGS[country]}
  </svg>
)

// The security prints, each on a tile that meets itself on every side
const TILES: Record<PatternType, { size: [number, number]; art: ReactNode }> = {
  weave: { size: [8, 8], art: <path d='m0 0 8 8M8 0 0 8' strokeWidth='1.6' /> },
  waves: { size: [24, 8], art: <path d='M0 4c4-4 8-4 12 0s8 4 12 0' strokeWidth='1.8' /> },
  rosettes: {
    size: [16, 16],
    art: (
      <path
        d='M8 8h.01M8 3.4h.01M8 12.6h.01M3.4 8h.01M12.6 8h.01M4.8 4.8h.01M11.2 4.8h.01M4.8 11.2h.01M11.2 11.2h.01'
        strokeWidth='2'
        strokeLinecap='round'
      />
    )
  },
  scales: {
    size: [16, 8],
    art: (
      <path d='M1 8a7 7 0 0 1 14 0M4.5 8a3.5 3.5 0 0 1 7 0M-7 4a7 7 0 0 1 14 0M9 4a7 7 0 0 1 14 0' strokeWidth='1.3' />
    )
  },
  swell: { size: [16, 24], art: <path d='M8 0c-6 6-6 6 0 12s6 6 0 12' strokeWidth='6' /> }
}

const SecurityPattern = ({ pattern, className }: { pattern: PatternType; className: string }) => {
  const {
    size: [width, height],
    art
  } = TILES[pattern]

  return (
    <svg fill='none' stroke='currentColor' aria-hidden className={className}>
      <defs>
        <pattern id={`pl-${pattern}`} width={width} height={height} patternUnits='userSpaceOnUse'>
          {art}
        </pattern>
      </defs>
      <rect width='100%' height='100%' stroke='none' fill={`url(#pl-${pattern})`} />
    </svg>
  )
}

// What the rubber stamp leaves, with flecks where the ink didn't take
const PaidMark = ({ className }: { className: string }) => (
  <svg viewBox='0 0 100 100' fill='none' aria-hidden className={className}>
    <defs>
      <mask id='pl-flecks'>
        <path fill='#fff' d='M0 0h100v100H0z' />
        <path
          stroke='#000'
          strokeWidth='1.5'
          strokeLinecap='round'
          d='M12 30h.1M19 71h.1M30 14h.1M47 8h.1M69 12h.1M88 33h.1M91 58h.1M79 80h.1M58 92h.1M33 88h.1M28 46h.1M41 57h.1M55 44h.1M68 55h.1M74 47h.1M36 36h.1M62 69h.1M47 70h.1M8 52h.1'
        />
      </mask>
    </defs>
    <g mask='url(#pl-flecks)' transform='rotate(-12 50 50)'>
      <circle cx='50' cy='50' r='45' stroke='currentColor' strokeWidth='4.5' />
      <circle cx='50' cy='50' r='38.5' stroke='currentColor' strokeWidth='1.4' />
      <path stroke='currentColor' strokeWidth='1.8' d='M23 35.5h54M23 64.5h54' />
      <g fill='currentColor' textAnchor='middle' fontFamily="'Schibsted Grotesk', sans-serif">
        <text x='50' y='59' fontSize='25' fontWeight='800' letterSpacing='-0.5'>
          PAID
        </text>
        <text x='50' y='29.5' fontSize='8' fontWeight='700'>
          PAYLARK
        </text>
        <text x='50' y='75.5' fontSize='8' fontWeight='700'>
          ON TIME
        </text>
      </g>
    </g>
  </svg>
)

// Turned wood, a brass collar and the rubber under it, seen from a little above
const RubberStamp = ({ className }: { className: string }) => (
  <svg viewBox='0 0 120 176' fill='none' aria-hidden className={className}>
    <defs>
      <linearGradient id='pl-wood' x1='0' x2='1'>
        <stop stopColor='#6e3516' />
        <stop offset='0.3' stopColor='#b9672f' />
        <stop offset='0.45' stopColor='#d98c4f' />
        <stop offset='0.7' stopColor='#95491f' />
        <stop offset='1' stopColor='#5a2a11' />
      </linearGradient>
      <linearGradient id='pl-brass' x1='0' x2='1'>
        <stop stopColor='#8a6528' />
        <stop offset='0.28' stopColor='#f0d48f' />
        <stop offset='0.5' stopColor='#d3a958' />
        <stop offset='1' stopColor='#7d5a21' />
      </linearGradient>
      <radialGradient id='pl-knob' cx='0.38' cy='0.28' r='0.75'>
        <stop stopColor='#f0b27c' />
        <stop offset='0.35' stopColor='#bd6a32' />
        <stop offset='1' stopColor='#632e13' />
      </radialGradient>
    </defs>
    <path fill='#8d2413' d='M8 140v14c0 9 23 17 52 17s52-8 52-17v-14H8Z' />
    <path fill='url(#pl-brass)' d='M6 126v16c0 10 24 18 54 18s54-8 54-18v-16H6Z' />
    <ellipse cx='60' cy='126' rx='54' ry='18' fill='#e2bd70' />
    <ellipse cx='60' cy='125' rx='42' ry='13' fill='#a87c36' opacity='0.55' />
    <path
      fill='url(#pl-wood)'
      d='M34 122c0 6 12 11 26 11s26-5 26-11c0-13-13-17-13-38 0-14 11-18 11-28H36c0 10 11 14 11 28 0 21-13 25-13 38Z'
    />
    <ellipse cx='60' cy='38' rx='36' ry='34' fill='url(#pl-knob)' />
    <ellipse cx='48' cy='24' rx='11' ry='7' fill='#fff' opacity='0.35' transform='rotate(-24 48 24)' />
  </svg>
)

const STAGES = [
  { label: 'Calculate', from: STEP.arrive },
  { label: 'Approve', from: STEP.net },
  { label: 'Payslip', from: STEP.send },
  { label: 'Paid', from: STEP.stamp }
]

// One formatter a country, so a payslip keeps the same one while it counts
const FORMATS = Object.fromEntries(
  COUNTRY_IDS.map(id => [id, (amount: number) => money(COUNTRIES[id], amount)])
) as Record<CountryId, (amount: number) => string>

// The rubber stamp's way in, down and out again: the mark shows at the second of these moments
const STAMP = { duration: 0.95, times: [0, 0.3, 0.46, 1] }

const CountUp = ({ to, format, isStill }: { to: number; format: (amount: number) => string; isStill: boolean }) => {
  const textRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const text = textRef.current

    if (!text || isStill) return

    const controls = animate(0, to, {
      duration: 0.55,
      ease: EASE,
      onUpdate: amount => {
        text.textContent = format(amount)
      }
    })

    return () => controls.stop()
  }, [to, format, isStill])

  return <span ref={textRef}>{format(to)}</span>
}

type PayslipProps = { run: PayRunType; isStill: boolean; isBack?: boolean }

const Payslip = ({ run, isStill, isBack = false }: PayslipProps) => {
  const { month, person, step, isReady } = run
  const { name, role, photo, country: id } = PEOPLE[person]
  const country = COUNTRIES[id]
  const pay = PAYS[person]
  const rows = [{ label: 'Gross pay', amount: pay.gross }, ...pay.lines]
  const shown = isReady ? 0 : step
  const isStamped = !isReady && step >= STEP.stamp

  return (
    <div
      className={cn(
        EASE_OUT,
        'relative rounded-t-[5px] bg-(--pd-slip) text-(--pd-slip-ink) shadow-[0_14px_28px_-14px_rgb(20_33_61/0.45)] transition-[translate,rotate,box-shadow] duration-400 [--line:clamp(18px,2.3svh,21px)] group-hover/card:translate-y-1 group-hover/card:-rotate-[0.8deg] group-hover/card:shadow-[0_24px_34px_-16px_rgb(20_33_61/0.55)] after:absolute after:inset-x-0 after:top-[calc(100%-1px)] after:h-2 after:bg-[radial-gradient(circle_at_6px_8px,#0000_4.5px,var(--pd-slip)_5px)] after:bg-size-[12px_8px] motion-reduce:transition-none'
      )}
    >
      <div
        style={{ '--ink': country.ink, '--tint': country.tint } as CSSProperties}
        className='relative h-5.5 overflow-hidden rounded-t-[5px] bg-(--ink)'
      >
        <SecurityPattern pattern={country.pattern} className='absolute inset-0 size-full text-(--tint) opacity-75' />
      </div>
      {/* A slip under the top one shows only its paper, so none of its writing peeks out round the edges */}
      <div className={cn('px-4 pt-2 pb-1.5', isBack && 'invisible')}>
        <div className='flex items-center gap-2.5 border-b border-dashed border-(--pd-slip-rule) pb-2'>
          <img src={photo} alt='' width={160} height={160} className='size-8.5 rounded-[10px] object-cover' />
          <p className='min-w-0 text-[14px] leading-[18px] font-semibold whitespace-nowrap'>
            {name}
            <span className='block truncate text-[12px] leading-4 font-normal text-(--pd-slip-soft)'>
              {role}, {monthName(month)}
            </span>
          </p>
        </div>
        <dl className='pt-1'>
          {rows.map(({ label, amount }, index) => (
            <div key={label} className='flex h-(--line) items-center justify-between text-[14px]'>
              <dt className='text-(--pd-slip-soft)'>{label}</dt>
              <dd className='font-medium'>
                {index < shown ? (
                  <Figure value={amount} />
                ) : (
                  <span aria-hidden className='block h-2 w-14 rounded-full bg-(--pd-slip-blank)' />
                )}
              </dd>
            </div>
          ))}
        </dl>
        <div
          style={{ '--tint': country.tint } as CSSProperties}
          className='-mx-2 mt-0.5 flex h-8.5 items-center justify-between rounded-[10px] px-2 font-semibold'
        >
          <span
            aria-hidden
            className='absolute inset-x-2 h-8.5 rounded-[10px] bg-(--tint) opacity-60 dark:opacity-25'
          />
          <span className='relative text-[14px]'>Take-home</span>
          <span className='relative text-[18px] font-bold tracking-[-0.02em]'>
            {shown >= STEP.net ? (
              <CountUp to={pay.amount} format={FORMATS[id]} isStill={isStill} />
            ) : (
              <span aria-hidden className='block h-2.5 w-20 rounded-full bg-(--pd-slip-blank)' />
            )}
          </span>
        </div>
        <p className='mt-1.5 flex items-center gap-1.5 text-[12px] leading-4 text-(--pd-slip-soft)'>
          <span
            className={cn(
              'grid size-3.5 place-items-center rounded-full transition-colors duration-300',
              shown >= STEP.net ? 'bg-(--pd-good-soft) text-(--pd-good)' : 'bg-(--pd-slip-blank) text-transparent'
            )}
          >
            <CheckIcon className='size-2.5' strokeWidth={3.5} />
          </span>
          <Figure value={shown >= STEP.net ? `Approved by ${COMPANY.admin}` : 'Waiting for approval'} />
        </p>
      </div>

      {isStamped && !isBack && (
        <m.span
          aria-hidden
          initial={isStill ? false : { opacity: 0, transform: 'scale(1.06)' }}
          animate={{ opacity: 1, transform: 'scale(1)' }}
          transition={{ duration: 0.08, delay: STAMP.duration * STAMP.times[1] }}
          className='absolute top-1.5 right-2.5 size-19 text-[#d4371f]'
        >
          <PaidMark className='size-full' />
        </m.span>
      )}
    </div>
  )
}

const BANK = {
  queued: { label: 'Queued', look: 'bg-(--pd-canvas) text-muted-foreground' },
  sending: { label: 'Sending', look: 'bg-(--pd-busy-soft) text-(--pd-busy)' },
  arrived: { label: 'Arrived', look: 'bg-(--pd-good-soft) text-(--pd-good)' }
}

const BankTransfer = ({ run: { person, step, isReady } }: { run: PayRunType }) => {
  const { account, country } = PEOPLE[person]
  const state = isReady || step < STEP.send ? 'queued' : step < STEP.stamp ? 'sending' : 'arrived'

  return (
    <div className='bg-card relative flex items-center gap-2.5 overflow-hidden rounded-[14px] px-3 py-2'>
      <span className='bg-foreground text-background grid size-8.5 shrink-0 place-items-center rounded-[10px] text-[14px] font-bold'>
        {COUNTRIES[country].symbol}
      </span>
      <p className='min-w-0 truncate text-[14px] leading-[18px] font-semibold'>
        {COUNTRIES[country].rail}
        <span className='text-muted-foreground block truncate text-[12px] leading-4 font-normal'>
          <span className='max-sm:hidden'>Account ending </span>
          <span className='sm:hidden'>•••• </span>
          {account}
        </span>
      </p>
      <Badge
        className={cn(
          'ml-auto h-auto shrink-0 overflow-visible rounded-full border-0 px-2.5 py-1 text-[12px] leading-4 font-semibold transition-colors duration-300',
          BANK[state].look
        )}
      >
        <Figure value={BANK[state].label} />
      </Badge>
      <span
        aria-hidden
        className={cn(
          'absolute inset-x-0 bottom-0 h-0.75 origin-left transition-[scale,opacity]',
          state === 'queued' && 'scale-x-0 opacity-0',
          state === 'sending' && 'scale-x-85 bg-(--pd-busy) duration-700',
          state === 'arrived' && 'bg-(--pd-good) duration-300'
        )}
      />
    </div>
  )
}

// The slip of whoever's turn it is slides out like a printout, fills in line by line and is stamped
const PayslipPanel = ({ run, isStill }: { run: PayRunType; isStill: boolean }) => {
  const { month, person, step, isReady, isDone } = run
  const { name, country } = PEOPLE[person]
  const isPressing = !isStill && !isReady && step === STEP.stamp

  // The two people paid last, apart from whoever is on top now
  const behind = [run.paid - 1, run.paid - 2]
    .filter(index => index >= 0 && index !== person)
    .slice(0, 2)
    .reverse()

  const stage = isReady ? -1 : STAGES.findLastIndex(({ from }) => step >= from)

  return (
    <Card
      className={cn(
        CARD_HOVER,
        ELEVATE,
        'bg-card relative flex min-h-[416px] flex-col gap-0 overflow-hidden rounded-[18px] py-0 text-base leading-[1.5] ring-0 lg:min-h-[392px]'
      )}
    >
      <div className='bg-card relative z-20 px-4 pt-3.5 pb-3'>
        <div className='flex items-center gap-2'>
          <p className='text-[16px] leading-6 font-semibold tracking-[-0.015em]'>
            <Figure value={isDone ? 'Everyone is paid' : `${name.split(' ')[0]}’s payslip`} />
          </p>
          <CountryFlag country={country} className='ring-border ml-auto h-3.5 w-4.5 rounded-[3px] ring-1' />
          <span className={cn(MONO, 'text-muted-foreground text-[12px]')}>{COUNTRIES[country].short}</span>
        </div>
        <ol className='mt-2 grid grid-cols-4 gap-1.5'>
          {STAGES.map(({ label }, index) => (
            <li key={label}>
              <span className='bg-border block h-1 overflow-hidden rounded-full'>
                <span
                  className={cn(
                    EASE_OUT,
                    'block size-full origin-left transition-transform duration-400',
                    index === STAGES.length - 1 ? 'bg-(--pd-good)' : 'bg-foreground',
                    index > stage && 'scale-x-0'
                  )}
                />
              </span>
              <span
                className={cn(
                  'mt-1 block text-[12px] leading-4 transition-colors duration-300',
                  index === stage ? 'text-foreground font-semibold' : 'text-muted-foreground'
                )}
              >
                {label}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className='bg-card relative flex flex-1 flex-col p-3 pt-0'>
        <div
          aria-hidden
          style={{ '--wall': COUNTRIES[country].tint } as CSSProperties}
          className='absolute inset-0 bg-(--wall) opacity-(--pd-wall-opacity) transition-colors duration-700'
        />
        <div className='relative flex-1'>
          {behind.map((index, depth) => (
            <div
              key={`${month}-${index}`}
              aria-hidden
              className={cn(
                'absolute inset-x-1 top-3 origin-bottom',
                depth
                  ? 'translate-y-[4px] rotate-[2.2deg] brightness-[0.97]'
                  : 'translate-y-[7px] -rotate-[2.6deg] brightness-[0.93]'
              )}
            >
              <Payslip run={{ ...run, person: index, step: STEP.stamp, isReady: false }} isStill isBack />
            </div>
          ))}
          <AnimatePresence>
            <m.div
              key={`${month}-${person}`}
              initial={{ transform: 'translate(0px, -104%) rotate(0deg)' }}
              animate={{ transform: 'translate(0px, 0%) rotate(0deg)', transition: { duration: 0.62, ease: EASE } }}
              exit={{
                transform: 'translate(46px, 30px) rotate(5deg)',
                opacity: 0,
                transition: { duration: 0.3, ease: 'easeIn' }
              }}
              className='absolute inset-x-0 top-3'
            >
              <Payslip run={run} isStill={isStill} />
            </m.div>
          </AnimatePresence>

          {/* Outside the paper, so its handle can stand over the stages above */}
          {isPressing && (
            <m.span
              key={`${month}-${person}`}
              aria-hidden
              initial={{ transform: 'translate(70px, -20px) rotate(24deg)', opacity: 0 }}
              animate={{
                transform: [
                  'translate(70px, -20px) rotate(24deg)',
                  'translate(0px, 0px) rotate(0deg)',
                  'translate(0px, 0px) rotate(0deg)',
                  'translate(96px, -46px) rotate(20deg)'
                ],
                opacity: [0, 1, 1, 0]
              }}
              transition={{ ...STAMP, ease: ['easeIn', 'linear', EASE] }}
              className='pointer-events-none absolute -top-10 right-2.5 z-30 block w-19 origin-bottom'
            >
              <RubberStamp className='h-auto w-full drop-shadow-[0_10px_10px_rgb(20_33_61/0.35)]' />
            </m.span>
          )}
        </div>
        <div className='relative z-10'>
          <BankTransfer run={run} />
        </div>
      </div>
    </Card>
  )
}

export default PayslipPanel
