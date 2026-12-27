'use client'

import { useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent, Ref } from 'react'

import { AnimatePresence, m, useMotionValue, useMotionValueEvent, useSpring, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'

import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'

import {
  CROSSHAIR,
  EASE_OUT,
  ENTRANCE,
  HALL,
  HATCH,
  LISTING,
  MONO_FONT,
  PLAN,
  REVEAL,
  ROOMS,
  SPLASH,
  STAIR,
  buttonClass,
  formatLength,
  gridArea,
  overallSize,
  roomSize,
  useMediaQuery
} from '@/components/shadcn-studio/blocks/hero-section-72/data'
import type { RoomType, WallSide } from '@/components/shadcn-studio/blocks/hero-section-72/data'

const DoorSwing = () => (
  <svg viewBox='0 0 100 100' fill='none' preserveAspectRatio='none' aria-hidden className='size-full'>
    <path d='M1 0V100' stroke='currentColor' strokeWidth='5' vectorEffect='non-scaling-stroke' />
    <path
      d='M1 100A99 99 0 0 0 100 1'
      stroke='currentColor'
      strokeWidth='1'
      strokeDasharray='3 3'
      vectorEffect='non-scaling-stroke'
    />
  </svg>
)

const WINDOW = {
  across:
    'border-y border-foreground [background:linear-gradient(var(--foreground),var(--foreground))_center/100%_1px_no-repeat,var(--card)]',
  down: 'border-x border-foreground [background:linear-gradient(var(--foreground),var(--foreground))_center/1px_100%_no-repeat,var(--card)]'
}

const CORNERS =
  '[--lintel-tick:8px] sm:[--lintel-tick:14px] [background:linear-gradient(var(--primary),var(--primary))_top_left/var(--lintel-tick)_2px_no-repeat,linear-gradient(var(--primary),var(--primary))_top_left/2px_var(--lintel-tick)_no-repeat,linear-gradient(var(--primary),var(--primary))_top_right/var(--lintel-tick)_2px_no-repeat,linear-gradient(var(--primary),var(--primary))_top_right/2px_var(--lintel-tick)_no-repeat,linear-gradient(var(--primary),var(--primary))_bottom_left/var(--lintel-tick)_2px_no-repeat,linear-gradient(var(--primary),var(--primary))_bottom_left/2px_var(--lintel-tick)_no-repeat,linear-gradient(var(--primary),var(--primary))_bottom_right/var(--lintel-tick)_2px_no-repeat,linear-gradient(var(--primary),var(--primary))_bottom_right/2px_var(--lintel-tick)_no-repeat]'

const DIM =
  'relative text-muted-foreground before:absolute before:h-px before:w-[9px] before:-rotate-45 before:bg-current after:absolute after:h-px after:w-[9px] after:-rotate-45 after:bg-current'

const DIM_X = 'border-t border-current before:-top-px before:-left-1 after:-top-px after:-right-1'

// The wrapper is only as wide as its rule, so justify-center puts the label on the line rather than beside it
const DIM_Y =
  'w-px justify-center border-l border-current before:top-0 before:-left-[5px] after:bottom-0 after:-left-[5px]'

// Each room paints the sheet colour itself, so the ghost photo's multiply blend has a surface to work against
const ROOM = 'relative isolate bg-card'

const LABEL = 'text-[length:clamp(8px,1.6cqi,12.5px)]'

type PlanRoomProps = {
  room: RoomType
  isActive: boolean
  isTabbable: boolean
  isReducedMotion: boolean
  buttonRef: Ref<HTMLButtonElement>
  onHover: (id: string | null) => void
  onSelect: (id: string) => void
}

const ROTATION: Record<WallSide, string> = { top: '0deg', right: '90deg', bottom: '180deg', left: '-90deg' }

/**
 * Places something on one of the room's walls: `along` is its length as a
 * fraction of that wall, `thickness` is how far it reaches out over the wall
 */
const onWall = (wall: WallSide, at: number, along: number, thickness: string): CSSProperties => {
  const start = `${(at - along / 2) * 100}%`
  const length = `${along * 100}%`
  const outside = `calc(-1 * ${thickness})`

  if (wall === 'top' || wall === 'bottom') {
    return { left: start, width: length, height: thickness, [wall]: outside }
  }

  return { top: start, height: length, width: thickness, [wall]: outside }
}

const PlanRoom = ({ room, isActive, isTabbable, isReducedMotion, buttonRef, onHover, onSelect }: PlanRoomProps) => {
  const size = roomSize(room)

  const reveal = isReducedMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 } }
    : {
        initial: { clipPath: 'inset(0% 100% 0% 0%)' },
        animate: { clipPath: 'inset(0% 0% 0% 0%)' }
      }

  return (
    <Button
      ref={buttonRef}
      type='button'
      variant='ghost'
      aria-pressed={isActive}
      aria-label={`${room.name}, ${size.label}`}
      tabIndex={isTabbable ? 0 : -1}
      onPointerEnter={event => event.pointerType === 'mouse' && onHover(room.id)}
      onPointerLeave={() => onHover(null)}
      onClick={() => onSelect(room.id)}
      style={gridArea(room.col, room.row)}
      className={buttonClass(
        ROOM,
        'group hover:bg-card block h-full shrink cursor-crosshair whitespace-normal focus-visible:-outline-offset-4'
      )}
    >
      <span aria-hidden className='absolute inset-0 overflow-hidden'>
        <img
          src={room.image}
          alt=''
          width={960}
          height={640}
          decoding='async'
          style={{ objectPosition: room.focus }}
          className='absolute inset-0 size-full object-cover opacity-(--lintel-ghost) mix-blend-multiply [filter:grayscale(1)_brightness(1.08)_contrast(0.92)] transition-opacity duration-400 ease-[ease] group-hover:opacity-(--lintel-ghost-hover) motion-reduce:transition-none'
        />
        <AnimatePresence>
          {isActive && (
            <m.span
              key='photo'
              {...reveal}
              exit={{ opacity: 0, transition: { duration: 0.4 } }}
              transition={{ duration: REVEAL.duration, ease: EASE_OUT }}
              className='absolute inset-0'
            >
              <m.img
                src={room.image}
                alt=''
                width={960}
                height={640}
                initial={isReducedMotion ? false : { scale: REVEAL.zoom }}
                animate={{ scale: 1 }}
                transition={{ duration: REVEAL.duration * 2, ease: EASE_OUT }}
                style={{ objectPosition: room.focus }}
                className='absolute inset-0 size-full object-cover'
              />
              <span className='absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/35 to-transparent' />
            </m.span>
          )}
        </AnimatePresence>
      </span>

      <span
        className={cn(
          'pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5 px-1 text-center transition-opacity duration-300',
          isActive && 'opacity-0'
        )}
      >
        <span className={cn('text-foreground font-semibold tracking-[0.04em] uppercase sm:tracking-[0.08em]', LABEL)}>
          <span className='sm:hidden'>{room.short}</span>
          <span className='max-sm:hidden'>{room.name}</span>
        </span>
        <span
          className={cn(
            'text-muted-foreground text-[length:clamp(8px,1.3cqi,11px)] whitespace-nowrap max-sm:hidden',
            MONO_FONT
          )}
        >
          {size.label}
        </span>
      </span>

      <AnimatePresence>
        {isActive && (
          <m.span
            key='chip'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: isReducedMotion ? 0 : REVEAL.duration * 0.6, duration: 0.3 } }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            className='bg-card text-foreground pointer-events-none absolute bottom-3 left-3 max-w-[calc(100%-24px)] rounded-[8px] px-2.5 py-1.5 text-left leading-tight shadow-[0_6px_16px_-8px_rgba(0,0,0,0.5)] @max-[440px]:hidden'
          >
            {/**
             * Name and size on their own lines, the short name in two-column rooms and the size only where the
             * plan is wide enough, so neither is ever cut; below 440px the plan is too small for a label at all
             */}
            <span className='block text-[12px] font-semibold'>{room.col[1] <= 2 ? room.short : room.name}</span>
            {room.col[1] >= 3 && (
              <span
                className={cn(
                  'text-muted-foreground mt-0.5 block text-[10px] whitespace-nowrap @max-[600px]:hidden',
                  MONO_FONT
                )}
              >
                {size.label}
              </span>
            )}
          </m.span>
        )}
      </AnimatePresence>

      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-[5px] z-3 opacity-0 transition-opacity duration-300',
          CORNERS,
          isActive && 'opacity-100'
        )}
      />

      {room.windows.map(pane => (
        <span
          key={`${pane.wall}-${pane.at}`}
          aria-hidden
          style={onWall(pane.wall, pane.at, pane.size, 'var(--lintel-wall-out)')}
          className={cn('absolute z-2', pane.wall === 'left' || pane.wall === 'right' ? WINDOW.down : WINDOW.across)}
        />
      ))}

      {room.doors.map(door => {
        const isHorizontal = door.wall === 'top' || door.wall === 'bottom'
        const along = PLAN.door / (isHorizontal ? size.width : size.depth)

        const swing: CSSProperties = {
          ...onWall(door.wall, door.at, along, '0px'),
          [door.wall]: 0,
          [isHorizontal ? 'height' : 'width']: 'auto',
          aspectRatio: '1',
          rotate: ROTATION[door.wall],
          scale: door.swing === 'right' ? '-1 1' : undefined
        }

        return (
          <span key={`${door.wall}-${door.at}`} aria-hidden>
            <span style={onWall(door.wall, door.at, along, 'var(--lintel-wall)')} className='bg-card absolute z-2' />
            {door.swing && (
              <span
                style={swing}
                className={cn('text-foreground absolute z-2 transition-opacity duration-300', isActive && 'opacity-0')}
              >
                <DoorSwing />
              </span>
            )}
          </span>
        )
      })}
    </Button>
  )
}

// fx and fy are the pointer position as a fraction of the plan, 0–1 on each axis
type PlanCrosshairProps = {
  fx: MotionValue<number>
  fy: MotionValue<number>
  isVisible: boolean
}

// Written through motion values, so moving the pointer never re-renders the plan
const PlanCrosshair = ({ fx, fy, isVisible }: PlanCrosshairProps) => {
  const readoutRef = useRef<HTMLSpanElement>(null)
  const flipRef = useRef({ x: false, y: false })

  const spring = { stiffness: 200 + CROSSHAIR.follow * 1400, damping: 40, mass: 0.6 }
  const x = useSpring(fx, spring)
  const y = useSpring(fy, spring)

  // Each layer is as big as the plan, so a percentage of its own size is a percentage of the plan
  const left = useTransform(x, value => `${value * 100}%`)
  const top = useTransform(y, value => `${value * 100}%`)

  /**
   * The readout moves to the other side of the cursor near the right and bottom edges, and only moves
   * back well clear of them, so it doesn't flick back and forth on the line
   */
  const shiftX = useTransform(x, value => {
    flipRef.current.x = value > 0.75 || (flipRef.current.x && value > 0.6)

    return flipRef.current.x ? 'calc(-100% - 12px)' : '12px'
  })

  const shiftY = useTransform(y, value => {
    flipRef.current.y = value > 0.82 || (flipRef.current.y && value > 0.68)

    return flipRef.current.y ? 'calc(-100% - 12px)' : '12px'
  })

  const handleReadout = () => {
    if (!readoutRef.current) return

    readoutRef.current.textContent = `${formatLength(x.get() * PLAN.cols * PLAN.cell)} · ${formatLength(y.get() * PLAN.rows * PLAN.cell)}`
  }

  useMotionValueEvent(x, 'change', handleReadout)
  useMotionValueEvent(y, 'change', handleReadout)

  return (
    <m.div
      aria-hidden
      initial={false}
      animate={{ opacity: isVisible ? 1 : 0 }}
      transition={{ duration: 0.2 }}
      className='pointer-events-none absolute inset-0 z-10 overflow-hidden'
    >
      <m.span style={{ x: left }} className='absolute inset-0'>
        <span className='bg-primary/70 absolute inset-y-0 left-0 w-px' />
      </m.span>
      <m.span style={{ y: top }} className='absolute inset-0'>
        <span className='bg-primary/70 absolute inset-x-0 top-0 h-px' />
      </m.span>
      <m.span style={{ x: left, y: top }} className='absolute inset-0'>
        <m.span
          ref={readoutRef}
          style={{ x: shiftX, y: shiftY }}
          className={cn(
            'bg-foreground text-card absolute block rounded-[4px] px-1.5 py-1 text-[10.5px] whitespace-nowrap',
            MONO_FONT,
            'leading-none'
          )}
        />
      </m.span>
    </m.div>
  )
}

type FloorPlanProps = {
  activeId: string | null
  isReducedMotion: boolean
  onHover: (id: string | null) => void
  onSelect: (id: string) => void
}

const STEP_KEYS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

const FloorPlan = ({ activeId, isReducedMotion, onHover, onSelect }: FloorPlanProps) => {
  const [isPointerInside, setIsPointerInside] = useState(false)

  const roomRefs = useRef<Record<string, HTMLElement | null>>({})

  const hasFinePointer = useMediaQuery('(hover: hover) and (pointer: fine)')
  const fx = useMotionValue(0.5)
  const fy = useMotionValue(0.5)

  const overall = overallSize()
  const hasCrosshair = CROSSHAIR.enabled && hasFinePointer && !isReducedMotion

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = STEP_KEYS[event.key]

    if (!step) return

    event.preventDefault()

    // Before the first room opens, arrows count from the first room, which is the one in the tab order
    const index = Math.max(
      ROOMS.findIndex(room => room.id === activeId),
      0
    )

    const next = ROOMS[(index + step + ROOMS.length) % ROOMS.length]

    onSelect(next.id)
    roomRefs.current[next.id]?.focus()
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()

    fx.set(Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1))
    fy.set(Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1))
  }

  return (
    <div className='grid grid-cols-[22px_minmax(0,1fr)] grid-rows-[22px_auto] gap-x-2 gap-y-2 sm:grid-cols-[28px_minmax(0,1fr)] sm:grid-rows-[28px_auto]'>
      <div className='col-start-2 flex items-center'>
        <div className={cn('flex flex-1 justify-center', DIM, DIM_X)}>
          <span className={cn('bg-card -mt-[9px] px-2 text-[10.5px]', MONO_FONT, 'leading-[16px]')}>
            {overall.width}
          </span>
        </div>
      </div>

      <div className='row-start-2 flex justify-center'>
        <div className={cn('flex items-center', DIM, DIM_Y)}>
          <span
            className={cn(
              'bg-card -ml-px rotate-180 px-2 text-[10.5px] [writing-mode:vertical-rl]',
              MONO_FONT,
              'leading-none'
            )}
          >
            {overall.depth}
          </span>
        </div>
      </div>

      <div
        role='group'
        aria-label={`${LISTING.floor}: pick a room to see it`}
        onKeyDown={handleKeyDown}
        onPointerMove={hasCrosshair ? handlePointerMove : undefined}
        onPointerEnter={() => setIsPointerInside(true)}
        onPointerLeave={() => setIsPointerInside(false)}
        style={{
          gridTemplateColumns: `repeat(${PLAN.cols}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${PLAN.rows}, minmax(0, 1fr))`,
          ['--lintel-ghost' as string]: PLAN.ghost,
          ['--lintel-ghost-hover' as string]: PLAN.ghostHover
        }}
        data-lintel-plan
        className={cn(
          'bg-foreground @container relative row-start-2 grid aspect-[3/2] gap-(--lintel-wall) p-(--lintel-wall-out) [--lintel-wall-out:7px] [--lintel-wall:4px] sm:[--lintel-wall-out:9px] sm:[--lintel-wall:5px]',
          !SPLASH.enabled && ENTRANCE.print
        )}
      >
        {ROOMS.map(room => (
          <PlanRoom
            key={room.id}
            room={room}
            isActive={room.id === activeId}
            isTabbable={room.id === (activeId ?? ROOMS[0].id)}
            isReducedMotion={isReducedMotion}
            buttonRef={node => {
              roomRefs.current[room.id] = node
            }}
            onHover={onHover}
            onSelect={onSelect}
          />
        ))}

        <div style={gridArea(HALL.col, HALL.row)} className={cn('flex items-center', ROOM, HATCH)}>
          <span className='flex w-1/2 justify-center'>
            <span
              className={cn(
                'bg-card text-muted-foreground rounded-[3px] px-1.5 py-0.5 font-semibold tracking-[0.08em] uppercase',
                LABEL
              )}
            >
              {HALL.name}
            </span>
          </span>
          <span aria-hidden className='border-foreground/50 bg-card relative h-[62%] w-[46%] border-y'>
            <span className={cn('absolute inset-0', STAIR)} />
            <span className='bg-foreground/70 absolute inset-x-[6%] top-1/2 h-px' />
            <span className='border-foreground/70 absolute top-1/2 right-[5%] size-[5px] -translate-y-1/2 rotate-45 border-t border-r' />
          </span>
        </div>

        {hasCrosshair && <PlanCrosshair fx={fx} fy={fy} isVisible={isPointerInside} />}
      </div>
    </div>
  )
}

export default FloorPlan
