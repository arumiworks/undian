'use client'

import { useEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'

import { AnimatePresence, m } from 'motion/react'

import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { BOOKING, PIECES, buttonClass, useReducedMotion } from '@/components/shadcn-studio/blocks/hero-section-74/data'

const EASE = [0.23, 1, 0.32, 1] as const

const FOCUSABLE = 'a[href], button:not([disabled]), input, textarea'

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

const PORTRAIT = PIECES.hello.kind === 'image' ? PIECES.hello.image : ''

type Step = 'time' | 'details' | 'done'

// Midnight of a date, so days compare by value
const dayStart = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

const sameDay = (a: Date, b: Date) => a.getTime() === dayStart(b).getTime()

// The slots one date offers: a fixed pick per date, so the calendar looks booked in places without a backend
const slotsFor = (date: Date) => {
  const seed = date.getDate() * 7 + date.getMonth() * 3

  return BOOKING.slots.filter((_, index) => (seed + index * 5) % 3 !== 0)
}

// Monday-first grid of a month: blanks before the 1st, then every day
const monthGrid = (month: Date) => {
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const blanks = (first.getDay() + 6) % 7
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()

  return [
    ...Array.from({ length: blanks }, () => null),
    ...Array.from({ length: days }, (_, index) => new Date(month.getFullYear(), month.getMonth(), index + 1))
  ]
}

// Reads the wall clock in the studio's time zone, so a New York time can be turned into a real instant
const STUDIO_CLOCK = new Intl.DateTimeFormat('en-US', {
  timeZone: BOOKING.timeZone,
  hourCycle: 'h23',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric'
})

// How far the studio's clock is ahead of UTC at an instant, in ms (negative for New York)
const studioOffset = (instant: number) => {
  const parts = Object.fromEntries(STUDIO_CLOCK.formatToParts(instant).map(part => [part.type, Number(part.value)]))

  return (
    Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute) - Math.floor(instant / 60000) * 60000
  )
}

// The instant a slot happens: `time` on `date` in New York, daylight saving included
const slotInstant = (date: Date, time: string) => {
  const [hours, minutes] = time.split(':').map(Number)
  const wall = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), hours, minutes)
  const guess = wall - studioOffset(wall)

  return new Date(wall - studioOffset(guess))
}

/**
 * Formatters built once and shared: making an Intl formatter is the costly part, and the calendar formats dozens of
 * dates every time it opens
 */
const ET_TIME = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: BOOKING.timeZone })
const LOCAL_TIME = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit', weekday: 'short' })
const DAY = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
const MONTH = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' })

const formatTime = (date: Date, time: string) => `${ET_TIME.format(slotInstant(date, time))} ET`

// The same slot on the visitor's own clock, or null when they're already on Eastern Time
const formatLocal = (date: Date, time: string, visitorZone: string) => {
  if (visitorZone === BOOKING.timeZone) return null

  return LOCAL_TIME.format(slotInstant(date, time))
}

const formatDay = (date: Date) => DAY.format(date)

const icsHref = (date: Date, time: string, name: string) => {
  const start = slotInstant(date, time)
  const end = new Date(start.getTime() + 30 * 60 * 1000)

  const stamp = (value: Date) =>
    value
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}/, '')

  const body = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//noor.studio//booking//EN',
    'BEGIN:VEVENT',
    `UID:${stamp(start)}-noor-studio`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:Intro call with Noor Haddad${name ? ` and ${name}` : ''}`,
    `LOCATION:${BOOKING.place}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n')

  return `data:text/calendar;charset=utf-8,${encodeURIComponent(body)}`
}

const Chip = ({ label, isOn, onClick }: { label: string; isOn: boolean; onClick: () => void }) => (
  <Button
    variant='ghost'
    size='sm'
    type='button'
    aria-pressed={isOn}
    onClick={onClick}
    className={buttonClass(
      'focus-visible:outline-foreground inline-flex min-h-10 items-center justify-center rounded-full border px-3.5 text-[0.88rem] font-medium tracking-[-0.01em] transition-colors duration-200 focus-visible:outline-2',
      isOn
        ? 'bg-foreground border-foreground text-background'
        : 'border-foreground/15 text-foreground hover:border-foreground/50'
    )}
  >
    {label}
  </Button>
)

// The studio field's own height, shadow and focus ring are switched off
const FIELD_CLASS =
  'border-foreground/15 bg-background text-foreground placeholder:text-muted-foreground focus:border-foreground focus-visible:outline-foreground dark:bg-background h-auto w-full rounded-[14px] border px-3.5 py-3 text-[0.98rem] shadow-none transition-colors duration-200 focus-visible:ring-0 focus-visible:outline-solid focus-visible:outline-2 md:text-[0.98rem] leading-[1.5] md:leading-[1.5]'

// Runs entirely in the browser; wire `handleSubmit` to a real booking API to ship it
const BookingModal = ({ onClose }: { onClose: () => void }) => {
  const [today] = useState(() => dayStart(new Date()))
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [day, setDay] = useState<Date | null>(null)
  const [time, setTime] = useState<string | null>(null)
  const [step, setStep] = useState<Step>('time')
  const [topic, setTopic] = useState<string | null>(null)
  const [budget, setBudget] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  const panelRef = useRef<HTMLDivElement>(null)

  const isReducedMotion = useReducedMotion()

  const lastDay = new Date(today.getTime() + BOOKING.daysAhead * 24 * 60 * 60 * 1000)
  const [visitorZone] = useState(() => Intl.DateTimeFormat().resolvedOptions().timeZone)
  const visitorLabel = visitorZone.split('/').pop()?.replace(/_/g, ' ') ?? visitorZone
  const isAbroad = visitorZone !== BOOKING.timeZone
  const isFirstMonth = month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth()
  const isLastMonth = month.getFullYear() === lastDay.getFullYear() && month.getMonth() === lastDay.getMonth()

  const isOpen = (date: Date) => {
    const weekday = date.getDay()

    return date > today && date <= lastDay && weekday !== 0 && weekday !== 6
  }

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const root = document.documentElement
    const overflow = root.style.overflow

    root.style.overflow = 'hidden'

    return () => {
      root.style.overflow = overflow

      // Hand focus back only if nothing else took it (another dialog opening from this one keeps its focus)
      if (!document.activeElement || document.activeElement === document.body) opener?.focus({ preventScroll: true })
    }
  }, [])

  // Focus the dialog itself on open and on every step (the close button differs by width), so Escape and Tab work at once
  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true })
    panelRef.current?.scrollTo({ top: 0 })
  }, [step])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation()
      onClose()

      return
    }

    if (event.key !== 'Tab' || !panelRef.current) return

    const items = panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)
    const first = items[0]
    const last = items[items.length - 1]

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const handleMonth = (offset: number) => {
    setMonth(current => new Date(current.getFullYear(), current.getMonth() + offset, 1))
  }

  const handleDay = (date: Date) => {
    setDay(date)
    setTime(null)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStep('done')
  }

  const fade = {
    initial: isReducedMotion ? { opacity: 0 } : { opacity: 0, x: 12 },
    animate: { opacity: 1, x: 0 },
    exit: isReducedMotion ? { opacity: 0 } : { opacity: 0, x: -12 },
    transition: { duration: 0.25, ease: EASE }
  }

  return (
    <div className='fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6' onKeyDown={handleKeyDown}>
      <m.div
        aria-hidden
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.18 } }}
        transition={{ duration: 0.25 }}
        className='absolute inset-0 bg-[rgb(12_12_10/0.6)] dark:bg-[rgb(0_0_0/0.68)]'
      />

      <m.div
        ref={panelRef}
        role='dialog'
        aria-modal='true'
        aria-labelledby='noor-booking-title'
        tabIndex={-1}
        initial={isReducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={isReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98, transition: { duration: 0.18 } }}
        transition={{ duration: 0.35, ease: EASE }}
        className='bg-background text-foreground relative grid max-h-[94dvh] w-full max-w-[980px] overflow-y-auto overscroll-contain shadow-[0_40px_80px_-40px_rgb(17_17_17/0.6)] outline-none sm:max-h-[90dvh] md:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]'
      >
        <aside className='border-border flex flex-col gap-6 border-b p-5 sm:p-7 md:border-r md:border-b-0'>
          <div className='flex items-center justify-between gap-3'>
            <div className='flex items-center gap-3'>
              <img
                src={PORTRAIT}
                alt=''
                width={480}
                height={600}
                decoding='async'
                className='size-12 rounded-full bg-(--noor-photo) object-cover object-top'
              />
              <div className='flex flex-col'>
                <span className='text-[1rem] font-semibold tracking-[-0.02em]'>Noor Haddad</span>
                <span className='text-muted-foreground text-[0.86rem]'>noor.studio</span>
              </div>
            </div>
            <Button
              variant='ghost'
              size='sm'
              type='button'
              onClick={onClose}
              aria-label='Close'
              className={buttonClass(
                'text-foreground hover:bg-foreground/6 focus-visible:outline-foreground inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-2 md:hidden'
              )}
            >
              <IconPlaceholder
                lucide='XIcon'
                tabler='IconX'
                hugeicons='Cancel01Icon'
                phosphor='XIcon'
                remixicon='RiCloseLine'
                aria-hidden
                className='size-5'
              />
            </Button>
          </div>

          <div className='flex flex-col gap-3'>
            <h2
              id='noor-booking-title'
              className='text-[clamp(1.8rem,3.4vw,2.6rem)] leading-[0.95] font-extrabold tracking-[-0.045em] text-balance'
            >
              {BOOKING.title}
            </h2>
            <p className='text-[0.98rem] leading-[1.55] text-pretty text-(--noor-soft)'>{BOOKING.intro}</p>
          </div>

          <ul className='flex flex-col gap-2.5 text-[0.94rem] text-(--noor-soft)'>
            <li className='flex items-center gap-2.5'>
              <IconPlaceholder
                lucide='ClockIcon'
                tabler='IconClock'
                hugeicons='Clock01Icon'
                phosphor='ClockIcon'
                remixicon='RiTimeLine'
                aria-hidden
                className='size-4.5 text-(--noor-accent-ink)'
                strokeWidth={2}
              />
              {BOOKING.duration}
            </li>
            <li className='flex items-center gap-2.5'>
              <IconPlaceholder
                lucide='VideoIcon'
                tabler='IconVideo'
                hugeicons='Video02Icon'
                phosphor='VideoCameraIcon'
                remixicon='RiVideoOnLine'
                aria-hidden
                className='size-4.5 text-(--noor-accent-ink)'
                strokeWidth={2}
              />
              {BOOKING.place}
            </li>
            <li className='flex items-center gap-2.5'>
              <IconPlaceholder
                lucide='GlobeIcon'
                tabler='IconWorld'
                hugeicons='Globe02Icon'
                phosphor='GlobeIcon'
                remixicon='RiGlobalLine'
                aria-hidden
                className='size-4.5 shrink-0 text-(--noor-accent-ink)'
                strokeWidth={2}
              />
              <span className='flex flex-col'>
                {BOOKING.timeZoneLabel}
                {isAbroad && (
                  <span className='text-muted-foreground text-[0.84rem]'>Also shown in your time ({visitorLabel})</span>
                )}
              </span>
            </li>
          </ul>

          {day && time && step !== 'time' && (
            <Card className='flex flex-col gap-1 overflow-visible rounded-[14px] bg-(--noor-photo)/60 p-4 py-4 text-base leading-[1.5] shadow-none ring-0'>
              <span className='text-muted-foreground text-[0.76rem] font-semibold tracking-[0.04em] uppercase'>
                Your slot
              </span>
              <span className='text-[1rem] font-semibold tracking-[-0.02em]'>{formatDay(day)}</span>
              <span className='text-[0.92rem] text-(--noor-soft)'>{formatTime(day, time)}</span>
              {isAbroad && (
                <span className='text-muted-foreground text-[0.84rem]'>
                  {formatLocal(day, time, visitorZone)} your time
                </span>
              )}
            </Card>
          )}

          <ol aria-label='Steps' className='mt-auto flex items-center gap-2'>
            {(['time', 'details', 'done'] as Step[]).map((id, index) => (
              <li
                key={id}
                aria-current={step === id ? 'step' : undefined}
                className={cn(
                  'h-1 flex-1 rounded-full transition-colors duration-300',
                  ['time', 'details', 'done'].indexOf(step) >= index ? 'bg-primary' : 'bg-foreground/10'
                )}
              >
                <span className='sr-only'>{['Pick a time', 'Your details', 'Confirmed'][index]}</span>
              </li>
            ))}
          </ol>
        </aside>

        <div className='relative flex min-h-[30rem] flex-col p-5 sm:p-7'>
          <Button
            variant='ghost'
            size='sm'
            type='button'
            onClick={onClose}
            aria-label='Close'
            className={buttonClass(
              'text-foreground hover:bg-foreground/6 focus-visible:outline-foreground absolute top-4 right-4 hidden size-11 items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-2 md:inline-flex'
            )}
          >
            <IconPlaceholder
              lucide='XIcon'
              tabler='IconX'
              hugeicons='Cancel01Icon'
              phosphor='XIcon'
              remixicon='RiCloseLine'
              aria-hidden
              className='size-5'
            />
          </Button>

          <AnimatePresence mode='wait' initial={false}>
            {step === 'time' && (
              <m.div key='time' {...fade} className='flex flex-col gap-6'>
                <h3 className='text-[1.15rem] font-semibold tracking-[-0.02em]'>Pick a day and time</h3>

                <div className='grid gap-6 lg:grid-cols-[minmax(0,1fr)_11rem]'>
                  <div className='flex flex-col gap-3'>
                    <div className='flex items-center justify-between'>
                      <span aria-live='polite' className='text-[1rem] font-semibold tracking-[-0.02em]'>
                        {MONTH.format(month)}
                      </span>
                      <div className='flex items-center gap-1'>
                        <Button
                          variant='ghost'
                          size='sm'
                          type='button'
                          aria-label='Previous month'
                          disabled={isFirstMonth}
                          onClick={() => handleMonth(-1)}
                          className={buttonClass(
                            'hover:bg-foreground/6 focus-visible:outline-foreground inline-flex size-10 items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-2 disabled:opacity-30'
                          )}
                        >
                          <IconPlaceholder
                            lucide='ChevronLeftIcon'
                            tabler='IconChevronLeft'
                            hugeicons='ArrowLeft01Icon'
                            phosphor='CaretLeftIcon'
                            remixicon='RiArrowLeftSLine'
                            aria-hidden
                            className='size-5'
                          />
                        </Button>
                        <Button
                          variant='ghost'
                          size='sm'
                          type='button'
                          aria-label='Next month'
                          disabled={isLastMonth}
                          onClick={() => handleMonth(1)}
                          className={buttonClass(
                            'hover:bg-foreground/6 focus-visible:outline-foreground inline-flex size-10 items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-2 disabled:opacity-30'
                          )}
                        >
                          <IconPlaceholder
                            lucide='ChevronRightIcon'
                            tabler='IconChevronRight'
                            hugeicons='ArrowRight01Icon'
                            phosphor='CaretRightIcon'
                            remixicon='RiArrowRightSLine'
                            aria-hidden
                            className='size-5'
                          />
                        </Button>
                      </div>
                    </div>

                    <div className='text-muted-foreground grid grid-cols-7 text-center text-[0.74rem] font-semibold tracking-[0.04em] uppercase'>
                      {WEEKDAYS.map(weekday => (
                        <span key={weekday} className='py-1'>
                          {weekday}
                        </span>
                      ))}
                    </div>
                    <div className='grid grid-cols-7 gap-1'>
                      {monthGrid(month).map((date, index) => {
                        if (!date) return <span key={`blank-${index}`} />

                        const isAvailable = isOpen(date)
                        const isPicked = day !== null && sameDay(day, date)

                        return (
                          <Button
                            variant='ghost'
                            size='sm'
                            key={date.getTime()}
                            type='button'
                            disabled={!isAvailable}
                            aria-pressed={isPicked}
                            aria-label={formatDay(date)}
                            onClick={() => handleDay(date)}
                            className={buttonClass(
                              'focus-visible:outline-foreground relative flex aspect-square items-center justify-center rounded-full text-[0.94rem] font-medium transition-colors duration-200 focus-visible:outline-2 disabled:cursor-not-allowed',
                              isPicked && 'bg-foreground text-background',
                              !isPicked && isAvailable && 'bg-primary/10 text-foreground hover:bg-primary/25',
                              !isAvailable && 'text-muted-foreground/50'
                            )}
                          >
                            {date.getDate()}
                            {sameDay(today, date) && (
                              <span aria-hidden className='bg-primary absolute bottom-1.5 size-1 rounded-full' />
                            )}
                          </Button>
                        )
                      })}
                    </div>
                  </div>

                  <div className='flex flex-col gap-3'>
                    <span className='text-muted-foreground text-[0.86rem] font-medium'>
                      {day ? `${formatDay(day)} · times in ET` : 'Choose a day first'}
                    </span>
                    {day && (
                      <ul className='grid grid-cols-3 gap-2 lg:grid-cols-1'>
                        {slotsFor(day).map(slot => (
                          <li key={slot}>
                            <Button
                              variant='ghost'
                              size='sm'
                              type='button'
                              aria-pressed={time === slot}
                              onClick={() => setTime(slot)}
                              className={buttonClass(
                                'focus-visible:outline-foreground flex min-h-11 w-full flex-col items-center justify-center rounded-[14px] border px-2 py-1.5 text-[0.92rem] leading-tight font-semibold tracking-[-0.01em] transition-colors duration-200 focus-visible:outline-2',
                                time === slot
                                  ? 'bg-foreground border-foreground text-background'
                                  : 'border-foreground/15 hover:border-foreground text-foreground'
                              )}
                            >
                              {formatTime(day, slot)}
                              {isAbroad && (
                                <span
                                  className={cn(
                                    'text-[0.72rem] font-medium',
                                    time === slot ? 'opacity-70' : 'text-muted-foreground'
                                  )}
                                >
                                  {formatLocal(day, slot, visitorZone)} yours
                                </span>
                              )}
                            </Button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <Button
                  variant='ghost'
                  size='sm'
                  type='button'
                  disabled={!day || !time}
                  onClick={() => setStep('details')}
                  className={buttonClass(
                    'bg-foreground text-background group hover:text-primary-foreground focus-visible:text-primary-foreground relative isolate mt-auto inline-flex min-h-[3.25rem] items-center gap-3 self-end overflow-hidden rounded-full pr-2 pl-6 text-[1rem] font-semibold tracking-[-0.01em] transition-[color,transform,opacity] duration-300 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-35'
                  )}
                >
                  <span aria-hidden className='noor-fill bg-primary absolute inset-0 -z-10' />
                  Continue
                  <span className='bg-primary text-primary-foreground group-hover:bg-primary-foreground group-hover:text-primary group-focus-visible:bg-primary-foreground group-focus-visible:text-primary inline-flex size-9 items-center justify-center rounded-full transition-colors duration-300'>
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
              </m.div>
            )}

            {step === 'details' && (
              <m.form key='details' {...fade} onSubmit={handleSubmit} className='flex flex-col gap-5'>
                <div className='flex items-center gap-2'>
                  <Button
                    variant='ghost'
                    size='sm'
                    type='button'
                    onClick={() => setStep('time')}
                    aria-label='Back to times'
                    className={buttonClass(
                      'hover:bg-foreground/6 focus-visible:outline-foreground -ml-2 inline-flex size-10 items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-2'
                    )}
                  >
                    <IconPlaceholder
                      lucide='ArrowLeftIcon'
                      tabler='IconArrowLeft'
                      hugeicons='ArrowLeft02Icon'
                      phosphor='ArrowLeftIcon'
                      remixicon='RiArrowLeftLine'
                      aria-hidden
                      className='size-5'
                    />
                  </Button>
                  <h3 className='text-[1.15rem] font-semibold tracking-[-0.02em]'>A little about you</h3>
                </div>

                <div className='grid gap-4 sm:grid-cols-2'>
                  <label className='flex flex-col gap-1.5'>
                    <span className='text-[0.86rem] font-semibold'>Name</span>
                    <Input
                      required
                      name='name'
                      autoComplete='name'
                      value={name}
                      onChange={event => setName(event.target.value)}
                      placeholder='Maya Chen'
                      className={FIELD_CLASS}
                    />
                  </label>
                  <label className='flex flex-col gap-1.5'>
                    <span className='text-[0.86rem] font-semibold'>Email</span>
                    <Input
                      required
                      type='email'
                      name='email'
                      autoComplete='email'
                      value={email}
                      onChange={event => setEmail(event.target.value)}
                      placeholder='maya@company.com'
                      className={FIELD_CLASS}
                    />
                  </label>
                </div>

                <fieldset className='flex flex-col gap-2'>
                  <legend className='mb-2 text-[0.86rem] font-semibold'>What are you planning?</legend>
                  <div className='flex flex-wrap gap-2'>
                    {BOOKING.topics.map(item => (
                      <Chip key={item} label={item} isOn={topic === item} onClick={() => setTopic(item)} />
                    ))}
                  </div>
                </fieldset>

                <fieldset className='flex flex-col gap-2'>
                  <legend className='mb-2 text-[0.86rem] font-semibold'>Budget</legend>
                  <div className='flex flex-wrap gap-2'>
                    {BOOKING.budgets.map(item => (
                      <Chip key={item} label={item} isOn={budget === item} onClick={() => setBudget(item)} />
                    ))}
                  </div>
                </fieldset>

                <label className='flex flex-col gap-1.5'>
                  <span className='text-[0.86rem] font-semibold'>
                    Anything to know before we talk?{' '}
                    <span className='text-muted-foreground font-normal'>(optional)</span>
                  </span>
                  <Textarea
                    name='notes'
                    rows={3}
                    placeholder='A link to your current site, a launch date, a brand you love…'
                    className={cn(FIELD_CLASS, 'block field-sizing-fixed min-h-0 resize-none')}
                  />
                </label>

                <Button
                  variant='ghost'
                  size='sm'
                  type='submit'
                  className={buttonClass(
                    'bg-foreground text-background group hover:text-primary-foreground focus-visible:text-primary-foreground relative isolate inline-flex min-h-[3.25rem] items-center gap-3 self-end overflow-hidden rounded-full pr-2 pl-6 text-[1rem] font-semibold tracking-[-0.01em] transition-[color,transform] duration-300 active:scale-[0.97]'
                  )}
                >
                  <span aria-hidden className='noor-fill bg-primary absolute inset-0 -z-10' />
                  Confirm booking
                  <span className='bg-primary text-primary-foreground group-hover:bg-primary-foreground group-hover:text-primary group-focus-visible:bg-primary-foreground group-focus-visible:text-primary inline-flex size-9 items-center justify-center rounded-full transition-colors duration-300'>
                    <IconPlaceholder
                      lucide='CheckIcon'
                      tabler='IconCheck'
                      hugeicons='Tick02Icon'
                      phosphor='CheckIcon'
                      remixicon='RiCheckLine'
                      aria-hidden
                      className='size-4'
                      strokeWidth={2.6}
                    />
                  </span>
                </Button>
              </m.form>
            )}

            {step === 'done' && day && time && (
              <m.div
                key='done'
                {...fade}
                className='flex flex-1 flex-col items-start justify-center gap-5 py-6'
                aria-live='polite'
              >
                <span className='text-background inline-flex size-14 items-center justify-center rounded-full bg-(--noor-live)'>
                  <IconPlaceholder
                    lucide='CheckIcon'
                    tabler='IconCheck'
                    hugeicons='Tick02Icon'
                    phosphor='CheckIcon'
                    remixicon='RiCheckLine'
                    aria-hidden
                    className='size-7'
                    strokeWidth={2.6}
                  />
                </span>
                <div className='flex flex-col gap-2'>
                  <h3 className='text-[clamp(1.8rem,3.4vw,2.6rem)] leading-[0.95] font-extrabold tracking-[-0.045em]'>
                    You’re booked{name ? `, ${name.split(' ')[0]}` : ''}
                  </h3>
                  <p className='text-[1.02rem] leading-[1.55] text-(--noor-soft)'>
                    {formatDay(day)} at {formatTime(day, time)} · {BOOKING.duration} on {BOOKING.place}
                    {isAbroad && (
                      <span className='text-muted-foreground'> ({formatLocal(day, time, visitorZone)} your time)</span>
                    )}
                  </p>
                  <p className='text-[1.02rem] leading-[1.55] text-(--noor-soft)'>
                    {BOOKING.success}
                    {email && <span className='text-muted-foreground'> ({email})</span>}
                  </p>
                </div>
                <div className='flex flex-wrap items-center gap-3'>
                  <Button
                    variant='ghost'
                    size='sm'
                    nativeButton={false}
                    render={<a href={icsHref(day, time, name)} download='noor-studio-intro-call.ics' />}
                    className={buttonClass(
                      'border-foreground/15 hover:border-foreground focus-visible:outline-foreground inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-[0.95rem] font-semibold transition-colors duration-200 focus-visible:outline-2'
                    )}
                  >
                    <IconPlaceholder
                      lucide='CalendarPlusIcon'
                      tabler='IconCalendarPlus'
                      hugeicons='CalendarAdd01Icon'
                      phosphor='CalendarPlusIcon'
                      remixicon='RiCalendar2Line'
                      aria-hidden
                      className='size-4.5'
                      strokeWidth={2}
                    />
                    Add to calendar
                  </Button>
                  <Button
                    variant='ghost'
                    size='sm'
                    type='button'
                    onClick={onClose}
                    className={buttonClass(
                      'bg-foreground text-background group hover:text-primary-foreground focus-visible:text-primary-foreground relative isolate inline-flex min-h-11 items-center overflow-hidden rounded-full px-6 text-[0.95rem] font-semibold transition-[color,transform] duration-300 active:scale-[0.97]'
                    )}
                  >
                    <span aria-hidden className='noor-fill bg-primary absolute inset-0 -z-10' />
                    Done
                  </Button>
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      </m.div>
    </div>
  )
}

export default BookingModal
