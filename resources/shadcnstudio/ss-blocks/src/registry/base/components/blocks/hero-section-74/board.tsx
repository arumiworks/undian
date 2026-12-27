'use client'

import { useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

import { AnimatePresence, m } from 'motion/react'

import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  BOARD_HINTS,
  CELL_CLASS,
  MOTION,
  PIECES,
  SLOT_COUNT,
  VIEW_LAYOUTS,
  VIEW_ORDER,
  buttonClass,
  findSlot,
  getSlotMap,
  slotPlace,
  useReducedMotion
} from '@/components/shadcn-studio/blocks/hero-section-74/data'
import type { ViewId } from '@/components/shadcn-studio/blocks/hero-section-74/data'
import BoardTile, {
  opensSheet,
  pieceLabel,
  revealDelay
} from '@/components/shadcn-studio/blocks/hero-section-74/board-tile'
import GridDots from '@/components/shadcn-studio/blocks/hero-section-74/grid-dots'

type Layout = Record<string, number>

const INITIAL_LAYOUTS = Object.fromEntries(VIEW_ORDER.map(view => [view, VIEW_LAYOUTS[view].layout])) as Record<
  ViewId,
  Layout
>

const ALL_SLOTS = Array.from({ length: SLOT_COUNT }, (_, index) => index)

const pieceName = (id: string) => pieceLabel(PIECES[id]).split(',')[0]

// Moves a piece to a slot; a piece already there swaps into the mover's old slot
const moveInLayout = (layout: Layout, id: string, slot: number): Layout => {
  const occupant = Object.keys(layout).find(key => layout[key] === slot)
  const next = { ...layout, [id]: slot }

  if (occupant && occupant !== id) next[occupant] = layout[id]

  return next
}

const CORNERS = ['-top-1 -left-1', '-top-1 -right-1', '-bottom-1 -left-1', '-bottom-1 -right-1']

// Which nav view the board shows; pieces in both views glide across, the rest fade out and in
type BoardProps = {
  view: ViewId

  // Opens the modal for a piece with details (or the project list)
  onOpen: (id: string) => void
  children: ReactNode
}

// From lg the wrappers become display: contents, so everything joins the hero's grid. Each view keeps its own arrangement
const Board = ({ view, onOpen, children }: BoardProps) => {
  const [layouts, setLayouts] = useState<Record<ViewId, Layout>>(INITIAL_LAYOUTS)
  const [dropTarget, setDropTarget] = useState<number | null>(null)
  const [announcement, setAnnouncement] = useState('')

  const isReducedMotion = useReducedMotion()

  const layout = layouts[view]
  const ids = Object.keys(layout)
  const usedSlots = new Set(Object.values(layout))

  // Slot → when its tile reveals; also tells a leaving tile how long to wait under its replacement
  const delays = new Map(ids.map((id, index) => [layout[id], revealDelay(index, Boolean(VIEW_LAYOUTS[view].isStory))]))

  const startAfter = Math.max(0, ...delays.values()) + MOTION.flood + 0.4
  const isRearranged = ids.some(id => layout[id] !== VIEW_LAYOUTS[view].layout[id])

  const setLayout = (update: (current: Layout) => Layout) => {
    setLayouts(current => ({ ...current, [view]: update(current[view]) }))
  }

  const move = (id: string, slot: number) => {
    const map = getSlotMap()

    setLayout(current => moveInLayout(current, id, slot))
    setAnnouncement(`Moved ${pieceName(id)} to column ${map[slot][0]}, row ${map[slot][1]}.`)
  }

  const handleTap = (id: string) => {
    if (opensSheet(PIECES[id])) onOpen(id)
  }

  const handleStep = (id: string, colStep: number, rowStep: number) => {
    const map = getSlotMap()
    const [col, row] = map[layout[id]]
    const target = findSlot(map, col + colStep, row + rowStep)

    if (target >= 0) move(id, target)
  }

  const handleShuffle = () => {
    const slots = [...ALL_SLOTS]

    for (let index = slots.length - 1; index > 0; index--) {
      const swap = Math.floor(Math.random() * (index + 1))

      ;[slots[index], slots[swap]] = [slots[swap], slots[index]]
    }

    setLayout(() => Object.fromEntries(ids.map((id, index) => [id, slots[index]])))
    setAnnouncement('Shuffled the board.')
  }

  const handleReset = () => {
    setLayout(() => VIEW_LAYOUTS[view].layout)
    setAnnouncement('Board reset.')
  }

  return (
    <div className='flex flex-col gap-9 lg:contents'>
      <div className='flex flex-col gap-7 lg:col-[1/4] lg:row-[1/5] lg:gap-[clamp(0.9rem,2.4dvh,1.75rem)] lg:self-start lg:px-1.5 lg:pt-3 xl:col-[1/5]'>
        {children}
      </div>

      <div className='@container -mx-1 sm:-mx-1.5 lg:contents'>
        <div className='relative grid grid-cols-[repeat(3,minmax(0,1fr))] grid-rows-[repeat(6,max(calc(100cqw/3*1.25),9.25rem))] sm:grid-cols-[repeat(4,minmax(0,1fr))] sm:grid-rows-[repeat(5,max(calc(100cqw/4*1.2),13.5rem))] lg:contents'>
          <GridDots usedSlots={usedSlots} startAfter={startAfter} />

          {dropTarget !== null && (
            <div
              aria-hidden
              style={slotPlace(dropTarget) as CSSProperties}
              className={cn('pointer-events-none relative z-20 p-1 sm:p-1.5', CELL_CLASS)}
            >
              <div className='border-foreground/45 size-full border-[1.5px] border-dashed' />
              {CORNERS.map(corner => (
                <span
                  key={corner}
                  className={cn('bg-primary border-foreground absolute size-2.5 rounded-full border-[1.5px]', corner)}
                />
              ))}
            </div>
          )}

          <AnimatePresence custom={delays}>
            {ids.map(id => (
              <BoardTile
                key={`${view}:${id}`}
                piece={PIECES[id]}
                slot={layout[id]}
                delay={delays.get(layout[id]) ?? 0}
                isPriority={view === 'home' && id === 'hello'}
                onTarget={setDropTarget}
                onDrop={move}
                onTap={handleTap}
                onStep={handleStep}
              />
            ))}
          </AnimatePresence>
        </div>
      </div>

      <m.div
        initial={isReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className='flex flex-wrap items-center justify-end gap-x-4 gap-y-3 lg:col-start-7 lg:row-start-4 lg:flex-col lg:items-end lg:justify-end lg:gap-2.5 lg:self-end lg:px-1.5 lg:pb-1.5 xl:col-start-8'
      >
        <p
          id='noor-board-help'
          className='text-muted-foreground text-[0.88rem] tracking-[-0.01em] lg:max-w-[11rem] lg:text-right lg:text-[0.8rem] lg:leading-snug lg:max-xl:sr-only'
        >
          <span className='hidden lg:inline lg:[@media(max-height:780px)]:hidden'>{BOARD_HINTS.drag}</span>
          <span className='lg:hidden'>{BOARD_HINTS.tap}</span>
          <span className='sr-only'>. Arrow keys move a focused piece; Enter opens a piece with details.</span>
        </p>
        <div className='flex items-center gap-2 lg:flex-col lg:items-end'>
          <Button
            variant='ghost'
            size='sm'
            type='button'
            onClick={handleShuffle}
            className={buttonClass(
              'bg-primary text-primary-foreground group hover:text-background focus-visible:text-background relative isolate inline-flex min-h-11 items-center gap-2 overflow-hidden rounded-full px-4.5 text-[0.92rem] font-semibold transition-[color,transform] duration-300 active:scale-[0.96]'
            )}
          >
            <span aria-hidden className='noor-fill bg-foreground absolute inset-0 -z-10' />
            <IconPlaceholder
              lucide='ShuffleIcon'
              tabler='IconArrowsShuffle'
              hugeicons='ShuffleIcon'
              phosphor='ShuffleIcon'
              remixicon='RiShuffleLine'
              aria-hidden
              className='size-4'
              strokeWidth={2.2}
            />
            Shuffle
          </Button>
          <Button
            variant='ghost'
            size='sm'
            type='button'
            onClick={handleReset}
            disabled={!isRearranged}
            className={buttonClass(
              'border-foreground/15 text-foreground group relative isolate inline-flex min-h-11 items-center gap-2 overflow-hidden rounded-full border px-4 text-[0.92rem] font-semibold transition-[background-color,opacity] duration-200 active:scale-[0.96] disabled:pointer-events-none disabled:opacity-35'
            )}
          >
            <span aria-hidden className='noor-fill bg-foreground/8 absolute inset-0 -z-10' />
            <IconPlaceholder
              lucide='RotateCcwIcon'
              tabler='IconRotate'
              hugeicons='UndoIcon'
              phosphor='ArrowCounterClockwiseIcon'
              remixicon='RiResetLeftLine'
              aria-hidden
              className='size-4'
              strokeWidth={2.2}
            />
            Reset
          </Button>
        </div>
      </m.div>

      <p aria-live='polite' className='sr-only'>
        {announcement}
      </p>
    </div>
  )
}

export default Board
