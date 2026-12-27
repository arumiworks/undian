'use client'

import { useEffect, useRef } from 'react'
import type { KeyboardEvent } from 'react'

import { m } from 'motion/react'

import { cn } from '@/lib/utils'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { ALL_WORK, PIECES, buttonClass, useReducedMotion } from '@/components/shadcn-studio/blocks/hero-section-74/data'
import type { CardTone, PieceType } from '@/components/shadcn-studio/blocks/hero-section-74/data'

const EASE = [0.23, 1, 0.32, 1] as const

const SHEET_TONES: Record<CardTone, string> = {
  ink: 'bg-foreground text-background',
  stone: 'bg-(--noor-photo) text-foreground',
  paper: 'bg-(--noor-photo) text-foreground',
  accent: 'bg-primary text-primary-foreground',
  green: 'bg-(--noor-green) text-(--noor-on-green)',
  blue: 'bg-(--noor-blue) text-white'
}

const FOCUSABLE = 'a[href], button:not([disabled])'

// A piece id, or 'all-work' for the project list
type DetailModalProps = {
  id: string
  isFromList: boolean
  onClose: () => void
  onSelect: (id: string) => void
  onBack: () => void
}

const Visual = ({ piece }: { piece: PieceType }) => {
  if (piece.kind === 'image') {
    return (
      <div className={cn('grid gap-2', piece.details?.gallery && 'grid-cols-2')}>
        <img
          src={piece.image}
          alt={piece.alt}
          width={480}
          height={600}
          decoding='async'
          className='aspect-[4/5] w-full bg-(--noor-photo) object-cover'
        />
        {piece.details?.gallery && (
          <>
            {piece.details.gallery.map(shot => (
              <img
                key={shot.image}
                src={shot.image}
                alt={shot.alt}
                width={480}
                height={600}
                loading='lazy'
                decoding='async'
                className='aspect-[4/5] w-full bg-(--noor-photo) object-cover'
              />
            ))}
          </>
        )}
      </div>
    )
  }

  if (piece.kind !== 'card') return null

  if (piece.details?.image) {
    return (
      <div className='relative'>
        <img
          src={piece.details.image.src}
          alt={piece.details.image.alt}
          width={480}
          height={600}
          decoding='async'
          className='aspect-[4/5] w-full bg-(--noor-photo) object-cover'
        />
        <div className='bg-background/95 absolute inset-x-3 bottom-3 flex flex-col gap-0.5 px-4 py-3 shadow-[0_10px_24px_-14px_rgb(17_17_17/0.5)]'>
          <span className='text-muted-foreground text-[0.72rem] font-semibold tracking-[0.04em] uppercase'>
            {piece.kicker}
          </span>
          {piece.title && <span className='text-[1.2rem] font-semibold tracking-[-0.03em]'>{piece.title}</span>}
          {piece.lines && <span className='text-[0.88rem] text-(--noor-soft)'>{piece.lines.join(' · ')}</span>}
        </div>
      </div>
    )
  }

  return (
    <div className={cn('flex aspect-[4/5] w-full flex-col justify-between p-5 sm:p-6', SHEET_TONES[piece.tone])}>
      <span className='text-[0.78rem] font-semibold tracking-[0.04em] uppercase opacity-70'>{piece.kicker}</span>
      <span className='flex flex-col gap-2'>
        {piece.big && (
          <span className='text-[clamp(4rem,12vw,7rem)] leading-[0.85] font-extrabold tracking-[-0.06em]'>
            {piece.big}
          </span>
        )}
        {piece.title && (
          <span className='text-[1.4rem] leading-[1.05] font-semibold tracking-[-0.03em]'>{piece.title}</span>
        )}
        {piece.lines && (
          <span className='mt-1 flex flex-col text-[0.98rem] leading-snug opacity-75'>
            {piece.lines.map(line => (
              <span key={line}>{line}</span>
            ))}
          </span>
        )}
      </span>
    </div>
  )
}

// No blur on the scrim: the board keeps moving behind it
const DetailModal = ({ id, isFromList, onClose, onSelect, onBack }: DetailModalProps) => {
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  const isReducedMotion = useReducedMotion()

  const isList = id === 'all-work'
  const piece = isList ? null : PIECES[id]
  const details = piece && (piece.kind === 'image' || piece.kind === 'card') ? piece.details : undefined
  const title = isList ? 'All work' : (details?.title ?? '')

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

  // Back to the close button whenever the content changes (list → project → list)
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true })
    panelRef.current?.scrollTo({ top: 0 })
  }, [id])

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
        aria-labelledby='noor-modal-title'
        initial={isReducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={isReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98, transition: { duration: 0.18 } }}
        transition={{ duration: 0.35, ease: EASE }}
        className='bg-background text-foreground relative max-h-[92dvh] w-full max-w-[1040px] overflow-y-auto overscroll-contain shadow-[0_40px_80px_-40px_rgb(17_17_17/0.6)] sm:max-h-[88dvh]'
      >
        <div className='bg-background sticky top-0 z-10 flex items-center justify-between gap-3 px-4 py-3 sm:px-6'>
          {isFromList && !isList ? (
            <Button
              variant='ghost'
              size='sm'
              type='button'
              onClick={onBack}
              className={buttonClass(
                'text-foreground hover:bg-foreground/6 focus-visible:outline-foreground inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-[0.92rem] font-semibold transition-colors duration-200 focus-visible:outline-2'
              )}
            >
              <IconPlaceholder
                lucide='ArrowLeftIcon'
                tabler='IconArrowLeft'
                hugeicons='ArrowLeft02Icon'
                phosphor='ArrowLeftIcon'
                remixicon='RiArrowLeftLine'
                aria-hidden
                className='size-4'
                strokeWidth={2.2}
              />
              All work
            </Button>
          ) : (
            <span className='text-muted-foreground px-1 text-[0.78rem] font-semibold tracking-[0.04em] uppercase'>
              {isList ? `${ALL_WORK.length} projects · 2023 – 2026` : details?.eyebrow}
            </span>
          )}
          <Button
            variant='ghost'
            size='sm'
            ref={closeRef}
            type='button'
            onClick={onClose}
            aria-label='Close'
            className={buttonClass(
              'text-foreground hover:bg-foreground/6 focus-visible:outline-foreground inline-flex size-11 items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-2'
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

        <m.div
          key={id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
          className='px-4 pb-6 sm:px-6 sm:pb-8'
        >
          {isList ? (
            <>
              <h2
                id='noor-modal-title'
                className='mb-5 text-[clamp(2.2rem,5vw,3.6rem)] leading-[0.9] font-extrabold tracking-[-0.045em] uppercase'
              >
                {title}
              </h2>
              <ul className='grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-4'>
                {ALL_WORK.map(workId => {
                  const work = PIECES[workId]

                  if (work.kind !== 'image') return null

                  return (
                    <li key={workId}>
                      <Button
                        variant='ghost'
                        size='sm'
                        type='button'
                        onClick={() => onSelect(workId)}
                        className={buttonClass(
                          'group focus-visible:outline-foreground flex w-full flex-col gap-2 text-left outline-offset-4 focus-visible:outline-2'
                        )}
                      >
                        <span className='relative block aspect-[4/5] w-full'>
                          <img
                            src={work.image}
                            alt=''
                            width={480}
                            height={600}
                            loading='lazy'
                            decoding='async'
                            className='noor-wave-photo size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.04]'
                          />
                          {work.badge && (
                            <Badge
                              variant='ghost'
                              className='bg-background/95 text-foreground absolute top-2 left-2 inline-flex h-auto items-center gap-1.5 overflow-visible rounded-full border-0 py-0.5 pr-2.5 pl-2 text-[0.74rem] leading-[1.5] font-semibold tracking-[-0.01em] whitespace-normal shadow-[0_4px_12px_-6px_rgb(17_17_17/0.45)] transition-opacity duration-200 group-hover:opacity-0'
                            >
                              <span aria-hidden className='bg-primary size-1.5 rounded-full' />
                              {work.badge}
                            </Badge>
                          )}
                        </span>
                        <span className='flex items-start justify-between gap-2'>
                          <span className='flex flex-col'>
                            <span className='text-[0.98rem] leading-tight font-semibold tracking-[-0.02em]'>
                              {work.title}
                            </span>
                            <span className='text-muted-foreground text-[0.82rem]'>{work.meta}</span>
                          </span>
                          <IconPlaceholder
                            lucide='ArrowUpRightIcon'
                            tabler='IconArrowUpRight'
                            hugeicons='ArrowUpRight01Icon'
                            phosphor='ArrowUpRightIcon'
                            remixicon='RiArrowRightUpLine'
                            aria-hidden
                            className='mt-0.5 size-4 shrink-0 text-(--noor-accent-ink) transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                            strokeWidth={2.4}
                          />
                        </span>
                      </Button>
                    </li>
                  )
                })}
              </ul>
            </>
          ) : (
            piece &&
            details && (
              <div className='grid gap-6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-8'>
                <div className='mx-auto w-full max-w-[22rem] md:max-w-none'>
                  <Visual piece={piece} />
                </div>
                <div className='flex flex-col gap-6'>
                  {isFromList && (
                    <span className='text-muted-foreground text-[0.78rem] font-semibold tracking-[0.04em] uppercase'>
                      {details.eyebrow}
                    </span>
                  )}
                  <h2
                    id='noor-modal-title'
                    className='text-[clamp(2rem,4.4vw,3.4rem)] leading-[0.92] font-extrabold tracking-[-0.045em] text-balance'
                  >
                    {details.title}
                  </h2>
                  <p className='text-[1.05rem] leading-[1.55] tracking-[-0.01em] text-pretty text-(--noor-soft)'>
                    {details.summary}
                  </p>
                  <dl className='border-border grid grid-cols-2 border-t'>
                    {details.facts.map(fact => (
                      <div key={fact.label} className='border-border flex flex-col gap-1 border-b py-3 pr-3'>
                        <dt className='text-muted-foreground text-[0.76rem] font-semibold tracking-[0.04em] uppercase'>
                          {fact.label}
                        </dt>
                        <dd className='text-[0.98rem] leading-snug font-semibold tracking-[-0.02em]'>{fact.value}</dd>
                      </div>
                    ))}
                  </dl>
                  {details.links && (
                    <ul className='border-border flex flex-col border-t'>
                      {details.links.map(item => (
                        <li key={item.label}>
                          <Button
                            variant='ghost'
                            size='sm'
                            nativeButton={false}
                            render={<a href={item.href} target='_blank' rel='noreferrer' />}
                            className={buttonClass(
                              'border-border group focus-visible:outline-foreground flex min-h-14 items-center justify-between gap-3 border-b py-3 outline-offset-2 focus-visible:outline-2'
                            )}
                          >
                            <span className='flex flex-col'>
                              <span className='text-[1.02rem] font-semibold tracking-[-0.02em]'>{item.label}</span>
                              <span className='text-muted-foreground text-[0.86rem]'>{item.handle}</span>
                            </span>
                            <IconPlaceholder
                              lucide='ArrowUpRightIcon'
                              tabler='IconArrowUpRight'
                              hugeicons='ArrowUpRight01Icon'
                              phosphor='ArrowUpRightIcon'
                              remixicon='RiArrowRightUpLine'
                              aria-hidden
                              className='size-5 text-(--noor-accent-ink) transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                              strokeWidth={2.2}
                            />
                          </Button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {details.points && (
                    <ul className='flex flex-wrap gap-2'>
                      {details.points.map(point => (
                        <li
                          key={point}
                          className='border-foreground/15 rounded-full border px-3 py-1.5 text-[0.86rem] font-medium tracking-[-0.01em]'
                        >
                          {point}
                        </li>
                      ))}
                    </ul>
                  )}
                  {(details.link || details.caseStudy) && (
                    <div className='flex flex-wrap items-center gap-x-6 gap-y-3'>
                      {details.link && (
                        <Button
                          variant='ghost'
                          size='sm'
                          nativeButton={false}
                          render={<a href={details.link.href} />}
                          onClick={onClose}
                          className={buttonClass(
                            'bg-foreground text-background group hover:text-primary-foreground focus-visible:text-primary-foreground relative isolate inline-flex min-h-[3.25rem] items-center gap-3 self-start overflow-hidden rounded-full pr-2 pl-6 text-[1rem] font-semibold tracking-[-0.01em] transition-[color,transform] duration-300 active:scale-[0.97]'
                          )}
                        >
                          <span aria-hidden className='noor-fill bg-primary absolute inset-0 -z-10' />
                          {details.link.label}
                          <span className='bg-primary text-primary-foreground group-hover:bg-primary-foreground group-hover:text-primary group-focus-visible:bg-primary-foreground group-focus-visible:text-primary inline-flex size-9 items-center justify-center rounded-full transition-[color,background-color,transform] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5'>
                            <IconPlaceholder
                              lucide='ArrowUpRightIcon'
                              tabler='IconArrowUpRight'
                              hugeicons='ArrowUpRight01Icon'
                              phosphor='ArrowUpRightIcon'
                              remixicon='RiArrowRightUpLine'
                              aria-hidden
                              className='size-4'
                              strokeWidth={2.4}
                            />
                          </span>
                        </Button>
                      )}
                      {details.caseStudy && (
                        <Button
                          variant='ghost'
                          size='sm'
                          nativeButton={false}
                          render={<a href={details.caseStudy.href} />}
                          className={buttonClass(
                            'text-foreground decoration-foreground/30 hover:decoration-foreground inline-flex min-h-11 items-center text-[1rem] font-semibold underline decoration-2 underline-offset-[6px] transition-colors duration-200'
                          )}
                        >
                          {details.caseStudy.label}
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )
          )}
        </m.div>
      </m.div>
    </div>
  )
}

export default DetailModal
