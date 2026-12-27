'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'

import { AnimatePresence, m } from 'motion/react'

import { cn } from '@/lib/utils'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { BOOKING, EASE, ON_SKY, SERIF, buttonClass } from '@/components/shadcn-studio/blocks/hero-section-75/data'
import type { ClassType } from '@/components/shadcn-studio/blocks/hero-section-75/data'
import RollText from '@/components/shadcn-studio/blocks/hero-section-75/roll-text'

const FOCUS = 'focus-visible:outline-foreground focus-visible:outline-2 focus-visible:outline-offset-2'

const FIELD =
  'bg-background ring-border text-foreground placeholder:text-muted-foreground/70 focus:ring-ring focus-visible:ring-ring mt-1.5 h-11 w-full rounded-[14px] border-0 px-3.5 py-0 text-sm shadow-none ring-1 transition-shadow outline-none focus:ring-2 focus-visible:ring-2 md:text-sm'

const PILL =
  'bg-accent text-foreground h-auto gap-1.5 overflow-visible rounded-full border-0 px-3 py-1 text-xs font-medium'

const AVATARS = [
  { initials: 'AM', tone: 'bg-[#5ea3d6]' },
  { initials: 'JK', tone: 'bg-[#3a82bd]' },
  { initials: 'LP', tone: 'bg-[#26659a]' }
]

// Its own component, keyed by class, so the form starts fresh for every class
const Booking = ({ item, onClose }: { item: ClassType; onClose: () => void }) => {
  const [slot, setSlot] = useState(BOOKING.slots[0])
  const [isBooked, setIsBooked] = useState(false)

  const nameId = useId()
  const emailId = useId()

  const [length, level] = item.meta.split(' · ')

  const teacherInitials = item.teacher
    .split(/[ &]+/)
    .map(word => word[0])
    .join('')
    .slice(0, 2)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsBooked(true)
  }

  return (
    <div className='grid md:grid-cols-[minmax(0,22rem)_1fr]'>
      <div className='relative h-56 overflow-hidden md:h-auto'>
        <img src={item.image} alt={item.alt} width={480} height={564} className='size-full object-cover' />
        <span
          aria-hidden
          className='absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-[rgb(27_42_55/0.45)] to-transparent'
        />
        <p className={cn(SERIF, 'absolute bottom-4 left-5 text-2xl text-white md:text-3xl')}>{item.label}</p>
      </div>

      <div className='p-6 md:p-7'>
        <AnimatePresence mode='wait' initial={false}>
          {isBooked ? (
            <m.div
              key='done'
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: EASE }}
              className='flex h-full flex-col items-start justify-center py-6'
            >
              <span className={cn(ON_SKY, 'grid size-12 place-items-center rounded-full bg-(image:--solace-sky)')}>
                <IconPlaceholder
                  lucide='CheckIcon'
                  tabler='IconCheck'
                  hugeicons='Tick02Icon'
                  phosphor='CheckIcon'
                  remixicon='RiCheckLine'
                  aria-hidden
                  className='size-6'
                  strokeWidth={2.4}
                />
              </span>
              <h3 className={cn(SERIF, 'text-foreground mt-5 text-[28px] leading-tight')}>{BOOKING.doneTitle}</h3>
              <p className='text-muted-foreground mt-2 text-[15px] leading-relaxed'>
                {item.label}, {slot}. {BOOKING.doneDetail}
              </p>
              <Button
                variant='ghost'
                size='sm'
                type='button'
                onClick={onClose}
                className={buttonClass(
                  FOCUS,
                  'bg-accent text-foreground hover:bg-muted mt-6 inline-flex h-11 cursor-pointer items-center rounded-full px-6 text-sm font-semibold transition-colors'
                )}
              >
                {BOOKING.done}
              </Button>
            </m.div>
          ) : (
            <m.form
              key='form'
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <p className='text-primary text-[11px] font-semibold tracking-[0.18em] uppercase'>{BOOKING.eyebrow}</p>
              <div className='mt-3 flex flex-wrap gap-2'>
                <Badge className={PILL}>
                  <IconPlaceholder
                    lucide='ClockIcon'
                    tabler='IconClock'
                    hugeicons='Clock01Icon'
                    phosphor='ClockIcon'
                    remixicon='RiTimeLine'
                    aria-hidden
                    className='text-primary size-3.5'
                  />
                  {length}
                </Badge>
                <Badge className={PILL}>
                  <IconPlaceholder
                    lucide='SignalIcon'
                    tabler='IconCellSignal4'
                    hugeicons='SignalFull01Icon'
                    phosphor='CellSignalFullIcon'
                    remixicon='RiSignalCellular3Line'
                    aria-hidden
                    className='text-primary size-3.5'
                  />
                  {level}
                </Badge>
              </div>

              <div className='text-muted-foreground mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px]'>
                <span className='flex items-center gap-1'>
                  <IconPlaceholder
                    lucide='StarIcon'
                    tabler='IconStar'
                    hugeicons='StarIcon'
                    phosphor='StarIcon'
                    remixicon='RiStarLine'
                    aria-hidden
                    className='size-3.5 fill-amber-400 text-amber-400'
                  />
                  <span className='text-foreground font-semibold'>{item.rating}</span>
                  <span>({item.reviews} reviews)</span>
                </span>
                <span className='flex items-center gap-1.5'>
                  <IconPlaceholder
                    lucide='UsersIcon'
                    tabler='IconUsers'
                    hugeicons='UserMultiple03Icon'
                    phosphor='UsersIcon'
                    remixicon='RiGroupLine'
                    aria-hidden
                    className='text-primary size-3.5'
                  />
                  <span>
                    <span className='text-foreground font-semibold'>{item.joined}</span> joined
                  </span>
                </span>
                <span className='flex items-center gap-2'>
                  <span aria-hidden className='flex -space-x-1.5'>
                    {AVATARS.map(avatar => (
                      <span
                        key={avatar.initials}
                        className={cn(
                          'ring-card grid size-5 place-items-center rounded-full text-[8px] font-semibold text-white ring-2',
                          avatar.tone
                        )}
                      >
                        {avatar.initials}
                      </span>
                    ))}
                  </span>
                  <span>
                    <span className='text-foreground font-semibold'>{item.spots}</span> of {item.capacity} spots left
                  </span>
                </span>
              </div>

              <div className='bg-accent mt-4 flex items-center gap-3 rounded-[18px] p-3'>
                <span
                  className={cn(
                    ON_SKY,
                    'grid size-9 shrink-0 place-items-center rounded-full bg-(image:--solace-sky) text-xs font-semibold'
                  )}
                >
                  {teacherInitials}
                </span>
                <span className='min-w-0'>
                  <span className='text-foreground block text-sm font-semibold'>{item.teacher}</span>
                  <span className='text-muted-foreground block text-xs'>{item.role}</span>
                </span>
              </div>

              <p className='text-muted-foreground mt-4 text-[15px] leading-relaxed'>
                {item.detail}. {BOOKING.intro}
              </p>

              <div className='mt-4'>
                <p className='text-foreground text-sm font-semibold'>{BOOKING.inClass}</p>
                <ul className='mt-2 grid gap-1.5'>
                  {item.points.map(point => (
                    <li key={point} className='text-muted-foreground flex items-start gap-2 text-sm'>
                      <IconPlaceholder
                        lucide='CheckIcon'
                        tabler='IconCheck'
                        hugeicons='Tick02Icon'
                        phosphor='CheckIcon'
                        remixicon='RiCheckLine'
                        aria-hidden
                        className='text-primary mt-0.5 size-4 shrink-0'
                        strokeWidth={2.4}
                      />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              <fieldset className='mt-5'>
                <legend className='text-foreground text-sm font-semibold'>{BOOKING.pickTime}</legend>
                <div className='mt-2.5 flex flex-wrap gap-2'>
                  {BOOKING.slots.map(option => (
                    <label key={option} className='cursor-pointer'>
                      <input
                        type='radio'
                        name='slot'
                        value={option}
                        checked={slot === option}
                        onChange={() => setSlot(option)}
                        className='peer sr-only'
                      />
                      <span className='ring-border text-foreground peer-focus-visible:outline-foreground hover:ring-ring flex h-9 items-center rounded-full px-3.5 text-[13px] font-medium ring-1 transition-colors peer-checked:bg-(image:--solace-sky) peer-checked:text-white peer-checked:ring-transparent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2'>
                        {option}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className='mt-5 grid gap-3 sm:grid-cols-2'>
                <div>
                  <label htmlFor={nameId} className='text-foreground text-sm font-semibold'>
                    {BOOKING.name}
                  </label>
                  <Input
                    id={nameId}
                    name='name'
                    required
                    autoComplete='name'
                    placeholder={BOOKING.namePlaceholder}
                    className={FIELD}
                  />
                </div>
                <div>
                  <label htmlFor={emailId} className='text-foreground text-sm font-semibold'>
                    {BOOKING.email}
                  </label>
                  <Input
                    id={emailId}
                    name='email'
                    type='email'
                    required
                    autoComplete='email'
                    placeholder={BOOKING.emailPlaceholder}
                    className={FIELD}
                  />
                </div>
              </div>

              <Button
                variant='ghost'
                size='sm'
                type='submit'
                className={buttonClass(
                  FOCUS,
                  ON_SKY,
                  'group/reserve mt-6 flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-(image:--solace-sky) text-[15px] font-semibold shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_14px_30px_-14px_rgb(38_101_154/0.7)] transition-[filter] hover:brightness-105'
                )}
              >
                <RollText text={BOOKING.submit} rollClassName='group-hover/reserve:-translate-y-full' />
              </Button>
              <p className='text-muted-foreground mt-3 text-center text-xs'>{BOOKING.note}</p>
            </m.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

type JoinModalProps = { item: ClassType | null; onClose: () => void }

const JoinModal = ({ item, onClose }: JoinModalProps) => {
  const panelRef = useRef<HTMLDivElement>(null)

  const titleId = useId()

  useEffect(() => {
    if (!item) return

    const previous = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow

    document.body.style.overflow = 'hidden'
    panelRef.current?.focus()

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKey)

    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', handleKey)
      previous?.focus()
    }
  }, [item, onClose])

  return (
    <AnimatePresence>
      {item && (
        <m.div
          key='join'
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className='fixed inset-0 z-60 grid place-items-center overflow-y-auto bg-[rgb(15_28_40/0.45)] p-4'
        >
          <m.div
            ref={panelRef}
            role='dialog'
            aria-modal='true'
            aria-labelledby={titleId}
            tabIndex={-1}
            onClick={event => event.stopPropagation()}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.35, ease: EASE }}
            className='w-full max-w-4xl rounded-[28px] outline-none'
          >
            <Card className='bg-card text-foreground relative max-h-[calc(100dvh-32px)] gap-0 overflow-y-auto rounded-[28px] py-0 text-base leading-[1.5] shadow-[0_40px_80px_-30px_rgb(15_28_40/0.55)] ring-0'>
              <h2 id={titleId} className='sr-only'>
                {BOOKING.eyebrow}: {item.label}
              </h2>
              <Button
                variant='ghost'
                size='sm'
                type='button'
                onClick={onClose}
                aria-label='Close'
                className={buttonClass(
                  FOCUS,
                  'absolute top-3 right-3 z-10 grid size-10 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#1b2a37] shadow-[0_6px_16px_-8px_rgb(27_42_55/0.5)] transition-transform hover:scale-105'
                )}
              >
                <IconPlaceholder
                  lucide='XIcon'
                  tabler='IconX'
                  hugeicons='Cancel01Icon'
                  phosphor='XIcon'
                  remixicon='RiCloseLine'
                  aria-hidden
                  className='size-4'
                />
              </Button>
              <Booking key={item.label} item={item} onClose={onClose} />
            </Card>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  )
}

export default JoinModal
