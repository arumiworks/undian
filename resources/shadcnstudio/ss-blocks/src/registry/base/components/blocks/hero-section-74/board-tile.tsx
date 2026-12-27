'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent, RefObject } from 'react'

import { animate, m, useMotionValue } from 'motion/react'

import { cn } from '@/lib/utils'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  CELL_CLASS,
  DRAIN,
  DRAIN_TIMES,
  EMAIL,
  FLOOD,
  FLOOD_TIMES,
  FLOW_EASE,
  MOTION,
  SLOTS,
  buttonClass,
  findSlot,
  getSlotMap,
  slotPlace,
  useActive,
  useReducedMotion
} from '@/components/shadcn-studio/blocks/hero-section-74/data'
import type { PieceType, SlotMap } from '@/components/shadcn-studio/blocks/hero-section-74/data'

import NoorStudioLogo from '@/assets/svg/noor-studio-logo'

// Gap between one typed letter and the next, in seconds
const TYPE_STEP = 0.07

// CSS only, one animation delay per letter. Screen readers get the whole text at once
const TypeText = ({ text, delay }: { text: string; delay: number }) => {
  const letters = Array.from(text)

  return (
    <>
      <span className='sr-only'>{text}</span>
      <span aria-hidden>
        {letters.map((letter, index) => (
          <span key={index} className='noor-type-char' style={{ animationDelay: `${delay + index * TYPE_STEP}s` }}>
            {letter}
          </span>
        ))}
        <span
          className='noor-type-caret'
          style={
            {
              animationDelay: `${delay}s`,
              '--noor-type-time': `${letters.length * TYPE_STEP + 0.8}s`
            } as CSSProperties
          }
        />
      </span>
    </>
  )
}

const useTurns = (ref: RefObject<HTMLElement | null>, count: number, every: number) => {
  const [turn, setTurn] = useState(0)

  const isActive = useActive(ref)

  useEffect(() => {
    if (!isActive || count < 2) return

    const timer = window.setInterval(() => setTurn(current => (current + 1) % count), every)

    return () => window.clearInterval(timer)
  }, [isActive, count, every])

  return { turn, isActive }
}

// All quotes share one grid cell, so the card keeps the height of the longest
const QuoteRotator = ({ quotes }: { quotes: { text: string; by: string }[] }) => {
  const ref = useRef<HTMLSpanElement>(null)

  const { turn } = useTurns(ref, quotes.length, 3500)

  return (
    <span ref={ref} className='grid'>
      {quotes.map((item, index) => (
        <span
          key={item.by}
          aria-hidden
          className={cn('col-start-1 row-start-1 flex flex-col gap-1', index === turn ? 'noor-text-swap' : 'invisible')}
        >
          <span className='text-[0.86rem] leading-[1.1] font-semibold tracking-[-0.03em] sm:text-[0.98rem] lg:text-[clamp(0.9rem,1.1vw,1.15rem)]'>
            “{item.text}”
          </span>
          <span className='text-[0.66rem] leading-snug opacity-75 sm:text-[0.72rem] lg:text-[clamp(0.68rem,0.8vw,0.8rem)]'>
            {item.by}
          </span>
        </span>
      ))}
      <span className='sr-only'>{quotes.map(item => `“${item.text}” ${item.by}.`).join(' ')}</span>
    </span>
  )
}

type TrackType = { title: string; artist: string }

const MusicPlayer = ({ cover, tracks, label }: { cover: string; tracks: TrackType[]; label: string }) => {
  const [turn, setTurn] = useState(0)

  const ref = useRef<HTMLSpanElement>(null)

  const isActive = useActive(ref)

  const track = tracks[turn]

  return (
    <span ref={ref} data-active={isActive} className='flex size-full flex-col justify-between p-2.5 text-left sm:p-3'>
      <span className='flex items-center justify-between gap-1'>
        <span className='text-[0.66rem] font-semibold tracking-[0.04em] uppercase opacity-70 sm:text-[0.72rem]'>
          {label}
        </span>
        <IconPlaceholder
          lucide='AudioLinesIcon'
          tabler='IconBrandSoundcloud'
          hugeicons='AudioWave01Icon'
          phosphor='WaveformIcon'
          remixicon='RiSoundcloudLine'
          aria-hidden
          className='size-4 text-(--noor-live)'
          strokeWidth={2.2}
        />
      </span>

      <span className='flex justify-center'>
        <img
          src={cover}
          alt=''
          width={320}
          height={320}
          decoding='async'
          draggable={false}
          className='noor-spin pointer-events-none aspect-square w-[58%] max-w-28 rounded-full'
        />
      </span>

      <span className='flex flex-col gap-1.5'>
        <span key={turn} className='noor-quote-in flex flex-col'>
          <span className='truncate text-[0.82rem] leading-tight font-semibold tracking-[-0.02em] sm:text-[0.92rem]'>
            {track.title}
          </span>
          <span className='truncate text-[0.66rem] leading-snug opacity-70 sm:text-[0.74rem]'>{track.artist}</span>
        </span>
        <span aria-hidden className='h-1 overflow-hidden rounded-full bg-white/20'>
          <span
            onAnimationIteration={() => setTurn(current => (current + 1) % tracks.length)}
            className='noor-progress block h-full w-full origin-left rounded-full bg-(--noor-live)'
          />
        </span>
      </span>
      <span className='sr-only'>
        Now playing {track.title} by {track.artist}
      </span>
    </span>
  )
}

type SlideType = { image: string; alt: string; caption: string }

const TravelGallery = ({ slides }: { slides: SlideType[] }) => {
  const ref = useRef<HTMLSpanElement>(null)

  const { turn } = useTurns(ref, slides.length, 3200)

  return (
    <span ref={ref} className='absolute inset-0'>
      {slides.map((slide, index) => (
        <img
          key={slide.image}
          src={slide.image}
          alt={index === turn ? slide.alt : ''}
          width={480}
          height={600}
          loading={index === 0 ? undefined : 'lazy'}
          decoding='async'
          draggable={false}
          className={cn(
            'pointer-events-none absolute inset-0 size-full origin-top object-cover object-top transition-[opacity,transform] duration-[900ms] ease-[cubic-bezier(0.23,1,0.32,1)]',
            index === turn ? 'scale-100 opacity-100' : 'scale-[1.04] opacity-0'
          )}
        />
      ))}
      <span className='bg-background/95 text-foreground pointer-events-none absolute bottom-2 left-2 rounded-full px-2.5 py-1 text-[0.66rem] font-semibold tracking-[-0.01em] shadow-[0_4px_12px_-6px_rgb(17_17_17/0.45)] sm:text-[0.72rem]'>
        <span key={turn} className='noor-quote-in inline-block'>
          {slides[turn].caption}
        </span>
      </span>
      <span aria-hidden className='absolute top-3 right-2.5 flex gap-1'>
        {slides.map((slide, index) => (
          <span
            key={slide.image}
            className={cn(
              'h-1 rounded-full bg-white transition-[width,opacity] duration-300',
              index === turn ? 'w-4' : 'w-1 opacity-60'
            )}
          />
        ))}
      </span>
    </span>
  )
}

type BoardTileProps = {
  piece: PieceType
  slot: number

  // Seconds before the tile reveals, from revealDelay
  delay: number
  isPriority: boolean
  onTarget: (slot: number | null) => void
  onDrop: (id: string, slot: number) => void
  onTap: (id: string) => void
  onStep: (id: string, colStep: number, rowStep: number) => void
}

/**
 * When a tile reveals. Home, the story view, reveals its pieces one by one in the order its layout lists them, so the
 * board reads as an introduction; every other view fills all its cells at once
 */
export const revealDelay = (order: number, isStory: boolean) => {
  if (isStory) return MOTION.storyStart + order * MOTION.storyStep + (order > 0 ? MOTION.storyPause : 0)

  return MOTION.rippleStart
}

export const pieceLabel = (piece: PieceType) => {
  if (piece.kind === 'image') return `${piece.title}, ${piece.meta}`
  if (piece.kind === 'card')
    return [
      piece.kicker,
      piece.big,
      piece.title,
      ...(piece.lines ?? []),
      ...(piece.quotes ?? []).map(quote => quote.by)
    ]
      .filter(Boolean)
      .join(', ')
  if (piece.kind === 'words') return piece.words.join(' ')
  if (piece.kind === 'player')
    return `${piece.label}: ${piece.tracks.map(track => `${track.title} by ${track.artist}`).join(', ')}`
  if (piece.kind === 'gallery') return `${piece.title}: ${piece.slides.map(slide => slide.caption).join(', ')}`

  return 'Noor monogram'
}

// Includes the "See all work" card
export const opensSheet = (piece: PieceType) =>
  (piece.kind === 'image' || piece.kind === 'card') && Boolean(piece.details || ('action' in piece && piece.action))

const TONES = {
  ink: 'bg-foreground text-background',
  stone: 'bg-(--noor-photo) text-foreground',
  paper: 'bg-background text-foreground border border-foreground/15',
  accent: 'bg-primary text-primary-foreground',
  green: 'bg-(--noor-green) text-(--noor-on-green)',
  blue: 'bg-(--noor-blue) text-white'
}

// The water that rises through a card on hover: a lighter tide on dark cards, a darker one on light cards
const TIDES = {
  ink: 'bg-white/12',
  green: 'bg-white/12',
  accent: 'bg-foreground/14',
  stone: 'bg-foreground/8',
  paper: 'bg-foreground/6',
  blue: 'bg-white/14'
}

const STEPS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1]
}

type DragState = {
  pointerId: number
  startX: number
  startY: number
  baseX: number
  baseY: number
  cellW: number
  cellH: number
  col: number
  row: number
  target: number
  isDragging: boolean
  map: SlotMap
}

// Slot changes use a hand-rolled FLIP on x and y, so the block stays on domAnimation
const BoardTile = ({ piece, slot, delay, isPriority, onTarget, onDrop, onTap, onStep }: BoardTileProps) => {
  const [isDragging, setIsDragging] = useState(false)
  const [isCopied, setIsCopied] = useState(false)

  const tileRef = useRef<HTMLDivElement>(null)
  const prevSlotRef = useRef(slot)

  const dragRef = useRef<DragState>({
    pointerId: -1,
    startX: 0,
    startY: 0,
    baseX: 0,
    baseY: 0,
    cellW: 0,
    cellH: 0,
    col: 0,
    row: 0,
    target: -1,
    isDragging: false,
    map: SLOTS.desktop
  })

  const isReducedMotion = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const style = { x, y, ...slotPlace(slot) } as unknown as CSSProperties

  const isEmail = piece.kind === 'card' && piece.action === 'email'
  const canOpen = opensSheet(piece)

  // `incoming` comes from AnimatePresence, so the old tile waits exactly as long as its replacement
  const variants = {
    hidden: isReducedMotion ? { opacity: 0 } : { clipPath: FLOOD[0] },
    shown: isReducedMotion
      ? { opacity: 1, transition: { duration: 0.4, delay } }
      : {
          clipPath: FLOOD,
          transition: { duration: MOTION.flood, delay, ease: FLOW_EASE, times: FLOOD_TIMES },
          transitionEnd: { clipPath: 'none' }
        },
    gone: (incoming?: Map<number, number>) => {
      const coverAt = incoming?.get(slot)

      if (coverAt !== undefined) {
        return { zIndex: 0, opacity: 0, transition: { opacity: { delay: coverAt + MOTION.flood, duration: 0.01 } } }
      }

      return isReducedMotion
        ? { opacity: 0, transition: { duration: 0.3 } }
        : { clipPath: DRAIN, transition: { duration: 0.6, ease: FLOW_EASE, times: DRAIN_TIMES } }
    }
  }

  const label = isEmail
    ? `Copy email address ${EMAIL}`
    : canOpen
      ? `${pieceLabel(piece)}. Opens details`
      : pieceLabel(piece)

  const activate = () => {
    if (!isEmail) {
      onTap(piece.id)

      return
    }

    navigator.clipboard?.writeText(EMAIL).then(
      () => {
        setIsCopied(true)
        window.setTimeout(() => setIsCopied(false), 2200)
      },
      () => setIsCopied(false)
    )
  }

  useLayoutEffect(() => {
    const prev = prevSlotRef.current
    const element = tileRef.current

    prevSlotRef.current = slot

    if (prev === slot || !element) return

    const map = getSlotMap()

    if (isReducedMotion) {
      x.set(0)
      y.set(0)

      return
    }

    x.set(x.get() + (map[prev][0] - map[slot][0]) * element.offsetWidth)
    y.set(y.get() + (map[prev][1] - map[slot][1]) * element.offsetHeight)

    const settleX = animate(x, 0, MOTION.settle)
    const settleY = animate(y, 0, MOTION.settle)

    return () => {
      settleX.stop()
      settleY.stop()
    }
  }, [slot, x, y, isReducedMotion])

  const settleBack = () => {
    animate(x, 0, MOTION.settle)
    animate(y, 0, MOTION.settle)
  }

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    const element = tileRef.current

    if (event.button !== 0 || !element) return

    const drag = dragRef.current
    const map = getSlotMap()

    x.stop()
    y.stop()
    drag.pointerId = event.pointerId
    drag.startX = event.clientX
    drag.startY = event.clientY
    drag.baseX = x.get()
    drag.baseY = y.get()
    drag.cellW = element.offsetWidth
    drag.cellH = element.offsetHeight
    drag.col = map[slot][0]
    drag.row = map[slot][1]
    drag.target = slot
    drag.isDragging = false
    drag.map = map

    // Throws for a pointer the browser no longer tracks; the drag still works without capture
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      return
    }
  }

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current

    if (event.pointerId !== drag.pointerId) return

    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY

    if (!drag.isDragging) {
      if (Math.abs(dx) + Math.abs(dy) < MOTION.dragThreshold) return

      drag.isDragging = true
      setIsDragging(true)
    }

    const offsetX = drag.baseX + dx
    const offsetY = drag.baseY + dy

    x.set(offsetX)
    y.set(offsetY)

    const target = findSlot(
      drag.map,
      drag.col + Math.round(offsetX / drag.cellW),
      drag.row + Math.round(offsetY / drag.cellH)
    )

    if (target === drag.target) return

    drag.target = target
    onTarget(target === slot || target < 0 ? null : target)
  }

  const handlePointerUp = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current

    if (event.pointerId !== drag.pointerId) return

    drag.pointerId = -1

    if (!drag.isDragging) {
      activate()

      return
    }

    drag.isDragging = false
    setIsDragging(false)
    onTarget(null)

    if (drag.target >= 0 && drag.target !== slot) onDrop(piece.id, drag.target)
    else settleBack()
  }

  // pointercancel means the browser took the gesture over, such as a touch scroll
  const handlePointerCancel = () => {
    const drag = dragRef.current

    drag.pointerId = -1

    if (!drag.isDragging) return

    drag.isDragging = false
    setIsDragging(false)
    onTarget(null)
    settleBack()
  }

  // Pointer presses are handled on pointerup; this only catches Enter and Space
  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (event.detail === 0) activate()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const step = STEPS[event.key]

    if (!step) return

    event.preventDefault()
    onStep(piece.id, step[0], step[1])
  }

  return (
    <m.div
      ref={tileRef}
      style={style}
      variants={variants}
      initial='hidden'
      animate='shown'
      exit='gone'
      className={cn('relative z-10 p-1 motion-reduce:[clip-path:none]! sm:p-1.5', CELL_CLASS, isDragging && 'z-30')}
    >
      <Button
        variant='ghost'
        size='sm'
        type='button'
        aria-label={label}
        aria-describedby='noor-board-help'
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={buttonClass(
          'group focus-visible:outline-foreground relative block size-full h-full touch-pan-y overflow-hidden outline-offset-[3px] transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] select-none focus-visible:outline-2 lg:touch-none',

          // A pointer on tiles that open something; the rest can only be dragged, so they keep the grab hand
          canOpen ? 'cursor-pointer' : 'cursor-grab',
          piece.kind === 'card' && TONES[piece.tone],
          piece.kind === 'words' && 'bg-foreground text-background',
          piece.kind === 'mark' && 'bg-primary text-foreground',
          piece.kind === 'player' && 'bg-(--noor-green) text-(--noor-on-green)',
          piece.kind === 'gallery' && 'bg-(--noor-photo)',
          isDragging && 'scale-[1.05] -rotate-2 cursor-grabbing shadow-[0_28px_50px_-20px_rgb(17_17_17/0.55)]'
        )}
      >
        {piece.kind === 'image' && (
          <>
            <img
              src={piece.image}
              alt={piece.alt}
              width={480}
              height={600}
              fetchPriority={isPriority ? 'high' : 'low'}
              decoding='async'
              draggable={false}
              className={cn(
                'noor-wave-photo pointer-events-none absolute inset-0 size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.04]',
                isDragging && 'noor-wave-on'
              )}
            />
            {piece.badge && (
              <Badge
                variant='ghost'
                className={cn(
                  'bg-background/95 text-foreground pointer-events-none absolute top-2 left-2 inline-flex h-auto items-center justify-start gap-1.5 overflow-visible rounded-full border-0 py-0.5 pr-2.5 pl-2 text-[0.66rem] font-semibold tracking-[-0.01em] whitespace-nowrap shadow-[0_4px_12px_-6px_rgb(17_17_17/0.45)] transition-opacity duration-200 group-hover:opacity-0 group-focus-visible:opacity-0 max-[360px]:text-[0.5rem] max-sm:top-1.5 max-sm:left-1.5 max-sm:gap-1 max-sm:pr-1.5 max-sm:pl-1.5 max-sm:text-[0.56rem] sm:text-[0.72rem] lg:max-xl:text-[0.66rem]',
                  isDragging && 'opacity-0',
                  'leading-[1.5]'
                )}
              >
                <span aria-hidden className='bg-primary size-1.5 rounded-full' />
                {piece.badge}
              </Badge>
            )}
            {piece.script && (
              <span
                aria-hidden
                style={{ animationDelay: `${delay + MOTION.flood * 0.7}s` }}
                className='noor-hand noor-write text-primary pointer-events-none absolute inset-x-0 bottom-[15%] -rotate-6 text-center text-[clamp(1.4rem,7vw,2.2rem)] leading-none whitespace-nowrap transition-opacity duration-200 [text-shadow:0_2px_12px_rgb(255_255_255/0.85)] group-hover:opacity-0 md:text-[clamp(1.6rem,4vw,2.8rem)] lg:text-[clamp(1.6rem,2.5vw,3.1rem)]'
              >
                {piece.script}
              </span>
            )}
            <span
              className={cn(
                'bg-background text-foreground pointer-events-none absolute inset-x-2 bottom-3 flex translate-y-1.5 flex-col px-2.5 py-2 text-left opacity-0 shadow-[0_10px_24px_-14px_rgb(17_17_17/0.5)] transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100',
                isDragging && 'translate-y-0 opacity-100'
              )}
            >
              <span className='flex items-start justify-between gap-1 text-[0.78rem] leading-tight font-semibold tracking-[-0.02em] sm:text-[0.86rem]'>
                {piece.title}
                {canOpen && (
                  <IconPlaceholder
                    lucide='ArrowUpRightIcon'
                    tabler='IconArrowUpRight'
                    hugeicons='ArrowUpRight01Icon'
                    phosphor='ArrowUpRightIcon'
                    remixicon='RiArrowRightUpLine'
                    aria-hidden
                    className='size-3.5 shrink-0 text-(--noor-accent-ink)'
                    strokeWidth={2.4}
                  />
                )}
              </span>
              <span className='text-muted-foreground text-[0.68rem] leading-tight sm:text-[0.74rem]'>{piece.meta}</span>
            </span>
          </>
        )}

        {piece.kind !== 'image' && (
          <span
            aria-hidden
            className={cn(
              'noor-fill pointer-events-none absolute inset-0',
              piece.kind === 'card' && TIDES[piece.tone],
              piece.kind === 'words' && 'bg-white/12',
              piece.kind === 'mark' && 'bg-foreground/14',
              isDragging && 'noor-fill-on'
            )}
          />
        )}

        {piece.kind === 'words' && (
          <span className='relative flex size-full items-center justify-center'>
            <span className='-rotate-6 text-[clamp(1.1rem,5vw,2.4rem)] leading-[0.82] font-extrabold tracking-[-0.07em] md:text-[clamp(1.2rem,3vw,2.4rem)] lg:text-[clamp(1.4rem,2.3vw,2.9rem)]'>
              {piece.words.map(word => (
                <span key={word} className='block even:pl-[0.35em]'>
                  {word}
                </span>
              ))}
            </span>
          </span>
        )}

        {piece.kind === 'card' && (
          <span className='relative flex size-full flex-col justify-between p-2.5 text-left sm:p-3'>
            <span className='flex items-start justify-between gap-1'>
              <span className='text-[0.66rem] font-semibold tracking-[0.04em] uppercase opacity-70 sm:text-[0.72rem]'>
                {piece.kicker}
              </span>
              {isEmail &&
                (isCopied ? (
                  <IconPlaceholder
                    lucide='CheckIcon'
                    tabler='IconCheck'
                    hugeicons='Tick02Icon'
                    phosphor='CheckIcon'
                    remixicon='RiCheckLine'
                    aria-hidden
                    className='size-4 shrink-0 text-(--noor-live)'
                    strokeWidth={2.6}
                  />
                ) : (
                  <IconPlaceholder
                    lucide='CopyIcon'
                    tabler='IconCopy'
                    hugeicons='CopyIcon'
                    phosphor='CopyIcon'
                    remixicon='RiFileCopyLine'
                    aria-hidden
                    className='size-4 shrink-0 opacity-70 transition-opacity duration-200 group-hover:opacity-100'
                    strokeWidth={2.2}
                  />
                ))}
              {canOpen && !isEmail && (
                <IconPlaceholder
                  lucide='ArrowUpRightIcon'
                  tabler='IconArrowUpRight'
                  hugeicons='ArrowUpRight01Icon'
                  phosphor='ArrowUpRightIcon'
                  remixicon='RiArrowRightUpLine'
                  aria-hidden
                  className='size-4 shrink-0 opacity-70 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100'
                  strokeWidth={2.2}
                />
              )}
            </span>
            <span className='flex flex-col gap-1'>
              {piece.big && (
                <span className='text-[clamp(1.9rem,9vw,2.8rem)] leading-[0.85] font-extrabold tracking-[-0.06em] md:text-[clamp(1.9rem,4.4vw,3rem)] lg:text-[clamp(2rem,3.4vw,3.8rem)]'>
                  {piece.big}
                </span>
              )}
              {piece.title && piece.isScript && (
                <span
                  className={cn(
                    'noor-hand text-[clamp(1.7rem,7vw,2.2rem)] leading-[0.95] md:text-[clamp(1.6rem,3.6vw,2.4rem)] lg:text-[clamp(1.6rem,2.5vw,2.9rem)]',
                    piece.tone === 'paper' && 'text-(--noor-accent-ink)'
                  )}
                >
                  {piece.isTyped ? <TypeText text={piece.title} delay={delay + MOTION.flood * 0.6} /> : piece.title}
                </span>
              )}
              {piece.quotes && <QuoteRotator quotes={piece.quotes} />}
              {piece.title && !piece.isScript && (
                <span className='text-[0.86rem] leading-[1.05] font-semibold tracking-[-0.03em] break-words max-[360px]:text-[0.74rem] sm:text-[0.98rem] lg:text-[clamp(0.9rem,1.15vw,1.2rem)]'>
                  {piece.title}
                </span>
              )}
              {piece.lines && (
                <span
                  className={cn(
                    'mt-0.5 flex-col',

                    piece.big || piece.isScript ? 'hidden sm:flex' : 'flex',

                    // The short side-by-side board has no room for these under a card's title
                    'lg:max-xl:[@media(max-height:700px)]:hidden',
                    'text-[0.66rem] leading-snug opacity-75 sm:text-[0.72rem] lg:text-[clamp(0.68rem,0.8vw,0.8rem)]'
                  )}
                >
                  {isEmail && isCopied ? (
                    <span className='font-semibold text-(--noor-live)'>Copied to clipboard</span>
                  ) : (
                    piece.lines.map(line => <span key={line}>{line}</span>)
                  )}
                </span>
              )}
            </span>
          </span>
        )}

        {piece.kind === 'player' && <MusicPlayer cover={piece.cover} tracks={piece.tracks} label={piece.label} />}

        {piece.kind === 'gallery' && <TravelGallery slides={piece.slides} />}

        {isEmail && (
          <span aria-live='polite' className='sr-only'>
            {isCopied ? 'Email address copied' : ''}
          </span>
        )}

        {piece.kind === 'mark' && (
          <span className='relative flex size-full items-center justify-center'>
            <NoorStudioLogo className='h-auto w-[42%] max-w-24' />
          </span>
        )}
      </Button>
    </m.div>
  )
}

export default BoardTile
