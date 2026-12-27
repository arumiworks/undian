'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent, PointerEvent } from 'react'

// Third-party Imports
import { AnimatePresence, animate, motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import type { AnimationPlaybackControls, MotionStyle, MotionValue } from 'motion/react'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

// Component Imports
import type { StrokeGestureType, StrokePointType } from '@/assets/svg/pathstudio-ink-stroke'
import PathstudioDownArrow from '@/assets/svg/pathstudio-down-arrow'
import PathstudioInkStroke from '@/assets/svg/pathstudio-ink-stroke'
import PathstudioNoteArrow from '@/assets/svg/pathstudio-note-arrow'
import { usePath, useReady } from '@/registry/radix/components/blocks/hero-section-56/path'

type WordRole = 'from' | 'to'

// A point as a fraction of the drawing area, so a stroke survives the area being resized
type NormPointType = { x: number; y: number; speed: number }

type StrokeType = { points: NormPointType[]; shown: number; isFinal: boolean; taperFrom?: number }

type EaseType = readonly [number, number, number, number]

const EASE = [0.22, 1, 0.36, 1] as const

const STRIKE_EASE = [0.7, 0, 0.2, 1] as const

const SERIF = 'font-[family-name:"Newsreader","Ps_Serif_Fallback",ui-serif,Georgia,serif]'

const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-[1.5px] focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-primary'

const WORD =
  'font-[family-name:"Imbue","Ps_Display_Fallback","Didot",ui-serif,Georgia,serif] font-extrabold [font-variation-settings:"opsz"_60] tracking-(--ps-track) uppercase [text-box:trim-both_cap_alphabetic] -m-[0.05em] me-[calc(-0.05em_-_var(--ps-track))] p-[0.05em]'

const WORD_FROM =
  '[--ps-track:0.08em] text-[length:calc((100cqi_-_var(--ps-list-w))*var(--ps-stuck-size)/100*var(--ps-fit,1))] leading-[0.74]'

const WORD_TO =
  '[--ps-track:0.03em] text-[length:calc((100cqi_-_var(--ps-list-w))*var(--ps-clarity-size)/100*var(--ps-fit,1))] leading-[0.74]'

const DRAW = 'absolute top-(--ps-draw-top) left-(--ps-stroke-left) h-(--ps-draw-height) w-(--ps-stroke-width)'

const LIST =
  'font-[family-name:"Inter","Ps_Sans_Fallback",ui-sans-serif,system-ui,sans-serif] text-[10px] leading-none font-medium tracking-[0.22em] uppercase'

const ART = {
  stuckSize: 31.5,
  claritySize: 33.5,

  // Width of the column holding the two word lists, in px at full size
  listWidth: 148,

  // The widest a word may run, as a share of the space the words have; a longer word is set smaller until it fits
  maxWidth: { from: 0.86, to: 0.97 },

  // The strike through the word, in % of the word's box
  stroke: { left: -17, width: 126, top: 26, height: 62 },

  strokeWeight: 0.075,

  // The area a drawn line can travel, in % of the word's height
  drawArea: { top: -40, height: 180 },

  // How much of a struck word's ink stays once the line has crossed it, from 0 (gone) to 1 (untouched)
  struckInk: 0.62
}

const MOTION = {
  strike: 0.6,
  journeySpring: { stiffness: 110, damping: 26 },
  focusSpring: { stiffness: 90, damping: 24 },
  dragStrike: 0.6,
  advanceDelay: 1.2,
  nextPathDelay: 1.8,
  demo: { first: 0.9, duration: 1.1, reach: 0.42 },
  autoStrike: { first: 2.8, next: 1.5 },
  restartDelay: 1.6,
  load: { from: 0.6, to: 0.9, lists: 1.35 },
  swap: { from: 0, to: 0.1 }
}

const EMPTY: StrokeType = { points: [], shown: 0, isFinal: false }

const DESIGNED_POINTS = 120

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const toArea = (wordY: number) => (wordY - ART.drawArea.top / 100) / (ART.drawArea.height / 100)

const designedPath = ({ rise, bow }: StrokeGestureType, count = DESIGNED_POINTS): NormPointType[] =>
  Array.from({ length: count }, (_, index) => {
    const t = index / (count - 1)
    const units = (120 + rise) / 2 - rise * t - Math.sin(Math.PI * t) * bow
    const wordY = ART.stroke.top / 100 + (ART.stroke.height / 100) * (units / 120)

    return { x: 0.008 + t * 0.984, y: toArea(wordY), speed: 0.45 + Math.sin(Math.PI * t) * 1.05 }
  })

const designedY = (gesture: StrokeGestureType, x: number) => {
  const path = designedPath(gesture, 60)

  return path[Math.round(clamp(x, 0, 1) * 59)].y
}

const pathLength = (points: { x: number; y: number }[]) =>
  points.reduce(
    (sum, point, index) => (index ? sum + Math.hypot(point.x - points[index - 1].x, point.y - points[index - 1].y) : 0),
    0
  )

const furthest = (points: NormPointType[]) => points.reduce((max, point) => Math.max(max, point.x), 0)

const ROLES = {
  from: { track: '0.08em', size: ART.stuckSize, maxWidth: ART.maxWidth.from },
  to: { track: '0.03em', size: ART.claritySize, maxWidth: ART.maxWidth.to }
}

// How far each word must shrink to fit its row, as a factor of its set size (1 when it already fits)
const useWordFit = () => {
  const { paths } = usePath()

  const [fits, setFits] = useState<Record<string, number>>({})

  useEffect(() => {
    let isCancelled = false

    const measure = () => {
      const roles = ['from', 'to'] as const
      const probes: { key: string; track: string; size: number; maxWidth: number; element: HTMLSpanElement }[] = []

      paths.options.forEach(option => {
        roles.forEach(role => {
          const { track, size, maxWidth } = ROLES[role]

          option[role].forEach(word => {
            const element = document.createElement('span')

            element.className = WORD
            element.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font-size:100px;margin:0;padding:0;letter-spacing:${track}`
            element.textContent = word
            probes.push({ key: `${role}:${word}`, track, size, maxWidth, element })
          })
        })
      })

      document.body.append(...probes.map(probe => probe.element))

      const next: Record<string, number> = {}

      probes.forEach(({ key, track, size, maxWidth, element }) => {
        const ratio = (element.getBoundingClientRect().width - parseFloat(track) * 100) / 100

        next[key] = Math.min(1, maxWidth / ((ratio * size) / 100))
      })

      probes.forEach(({ element }) => element.remove())

      if (!isCancelled) setFits(next)
    }

    // Wait for the display face itself, not just the fonts in flight, so nothing is measured in the fallback
    Promise.all([document.fonts.load('800 100px Imbue'), document.fonts.ready]).then(measure)

    return () => {
      isCancelled = true
    }
  }, [paths])

  return (word: string, role: WordRole) => fits[`${role}:${word}`] ?? 1
}

type FocusWordProps = { word: string; fit: number; delay: number; progress: MotionValue<number> }

const FocusWord = ({ word, fit, delay, progress }: FocusWordProps) => {
  const ready = useReady()
  const focus = useSpring(progress, MOTION.focusSpring)
  const opacity = useTransform(focus, [0, 0.4, 1], [0.12, 0.22, 1])
  const filter = useTransform(focus, [0.2, 1], ['blur(26px)', 'blur(0px)'])
  const track = useTransform(focus, [0.3, 1], ['0.09em', '0.03em'])
  const backgroundPosition = useTransform(focus, [0.3, 1], ['90px 40px, -70px 30px', '0px 0px, 0px 0px'])

  return (
    <motion.div
      className='col-start-1 row-start-1'
      initial={{ opacity: 0 }}
      animate={{ opacity: ready ? 1 : 0 }}
      exit={{ opacity: 0, filter: 'blur(10px)', transition: { duration: 0.24, ease: EASE } }}
      transition={{ delay, duration: 0.6, ease: EASE }}
    >
      <motion.p
        aria-hidden
        className={cn(WORD, WORD_TO, 'ps-ink-forest')}
        style={{ '--ps-fit': fit, '--ps-track': track, opacity, filter, backgroundPosition } as MotionStyle}
      >
        <ins className='no-underline'>{word}</ins>
      </motion.p>
    </motion.div>
  )
}

type WordListProps = {
  items: string[]
  label: string
  role: WordRole
  delay: number
  className: string
}

const WordList = ({ items, label, role, delay, className }: WordListProps) => {
  const { path, pair, previewPair, isStruck, selectPair, setPreviewPair } = usePath()
  const ready = useReady()

  const shown = previewPair ?? pair
  const isFrom = role === 'from'

  return (
    <motion.ul
      data-ps-text
      aria-label={label}
      onPointerLeave={() => setPreviewPair(null)}
      className={cn(LIST, 'relative flex flex-col self-center sm:ml-[18px]', className)}
      initial={{ opacity: 0 }}
      animate={{ opacity: ready ? 1 : 0 }}
      transition={{ delay, duration: 0.6 }}
    >
      <motion.span
        aria-hidden
        className='absolute inset-y-0 left-0 w-px origin-top bg-(--ps-rule)'
        initial={{ transform: 'scaleY(0)' }}
        animate={{ transform: ready ? 'scaleY(1)' : 'scaleY(0)' }}
        transition={{ delay, duration: 0.8, ease: EASE }}
      />

      {items.map((item, index) => {
        const isShown = index === shown
        const isDone = isStruck(path, index)
        const isBlank = !isFrom && !isDone

        return (
          <li key={index} className='relative'>
            {isShown && (
              <motion.span
                aria-hidden
                layoutId={`ps-mark-${role}`}
                className={cn('absolute inset-y-[3px] left-0 w-px', isFrom ? 'bg-foreground' : 'bg-primary')}
                transition={{ duration: 0.45, ease: EASE }}
              />
            )}
            <button
              type='button'
              aria-pressed={index === pair}
              aria-label={isBlank ? `Outcome ${index + 1}, revealed once its struggle is struck out` : undefined}
              onClick={() => selectPair(index)}
              onPointerEnter={() => setPreviewPair(index)}
              onFocus={() => setPreviewPair(index)}
              onBlur={() => setPreviewPair(null)}
              className={cn(
                FOCUS,
                'grid cursor-pointer py-[9.5px] pl-[18px] text-left uppercase transition-colors duration-300 sm:pl-5',
                isShown && (isFrom ? 'text-foreground' : 'text-primary'),
                !isShown && isDone && (isFrom ? 'text-(--ps-quiet)' : 'text-primary/70'),
                !isShown && !isDone && 'hover:text-foreground text-(--ps-faint)'
              )}
            >
              <span className='col-start-1 row-start-1 grid overflow-y-clip'>
                <AnimatePresence initial={false}>
                  <motion.span
                    key={item}
                    className='relative col-start-1 row-start-1 whitespace-nowrap'
                    initial={{ transform: 'translateY(110%)', opacity: 0 }}
                    animate={{ transform: 'translateY(0%)', opacity: 1 }}
                    exit={{ transform: 'translateY(-110%)', opacity: 0 }}
                    transition={{ delay: index * 0.05, duration: 0.5, ease: EASE }}
                  >
                    {isFrom ? (
                      item
                    ) : (
                      <motion.span
                        className='inline-block'
                        initial={false}
                        animate={{ clipPath: isDone ? 'inset(-20% -5% -20% 0%)' : 'inset(-20% 100% -20% 0%)' }}
                        transition={{ duration: 0.8, delay: isDone ? 0.35 : 0, ease: STRIKE_EASE }}
                      >
                        {item}
                      </motion.span>
                    )}

                    {!isFrom && (
                      <motion.span
                        aria-hidden
                        className='absolute right-[0.22em] bottom-0 left-0 h-px origin-right bg-current opacity-50'
                        initial={false}
                        animate={{ transform: isDone ? 'scaleX(0)' : 'scaleX(1)' }}
                        transition={{ duration: 0.8, delay: isDone ? 0.35 : 0, ease: STRIKE_EASE }}
                      />
                    )}
                    {isFrom && isDone && (
                      <motion.span
                        aria-hidden
                        className='absolute top-1/2 right-[0.25em] -left-[0.15em] h-px origin-left bg-current'
                        initial={{ transform: 'scaleX(0)' }}
                        animate={{ transform: 'scaleX(1)' }}
                        transition={{ duration: 0.5, ease: STRIKE_EASE }}
                      />
                    )}
                  </motion.span>
                </AnimatePresence>
              </span>
            </button>
          </li>
        )
      })}
    </motion.ul>
  )
}

const GhostPen = ({ at, opacity }: { at: StrokePointType; opacity: MotionValue<number> }) => {
  return (
    <motion.span
      className='absolute grid size-[22px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-current/35'
      style={{ left: at.x, top: at.y, opacity }}
    >
      <span className='size-[10px] rounded-full bg-current' />
    </motion.span>
  )
}

type StrikeWordProps = {
  word: string
  fit: number
  gesture: StrokeGestureType
  delay: number
  progress: MotionValue<number>
  isStruck: boolean
  note?: string
  showHint: boolean
  onStrike: () => void
}

const StrikeWord = ({ word, fit, gesture, delay, progress, isStruck, note, showHint, onStrike }: StrikeWordProps) => {
  const ready = useReady()
  const [box, setBox] = useState({ width: 0, height: 0 })
  const [isDrawing, setIsDrawing] = useState(false)

  const [stroke, setStroke] = useState<StrokeType>(() =>
    isStruck ? { points: designedPath(gesture), shown: DESIGNED_POINTS, isFinal: true } : EMPTY
  )

  const [ghostShown, setGhostShown] = useState(0)

  const zoneRef = useRef<HTMLButtonElement>(null)
  const pointsRef = useRef<NormPointType[]>([])
  const handRef = useRef({ x: 0, y: 0, time: 0, speed: 0, moved: 0, startX: 0, startY: 0 })
  const isHoveringRef = useRef(false)
  const hasBegunRef = useRef(false)
  const ghostRef = useRef<AnimationPlaybackControls | null>(null)

  const reach = useMotionValue(isStruck ? 1 : 0)
  const ink = useMotionValue(1)
  const press = useMotionValue(1)
  const ghostInk = useMotionValue(0)
  const ghostStrokeInk = useTransform(ghostInk, value => value * 0.32)

  const wordMask = useTransform(reach, value => {
    const at = ART.stroke.left + value * ART.stroke.width

    return `linear-gradient(90deg, rgb(0 0 0 / ${ART.struckInk}) ${at - 4}%, #000 ${at + 4}%)`
  })

  const canStrike = !isStruck
  const weight = (box.height / (ART.drawArea.height / 100)) * ART.strokeWeight

  const toPx = (points: { x: number; y: number; speed: number }[]): StrokePointType[] =>
    points.map(point => ({ x: point.x * box.width, y: point.y * box.height, speed: point.speed }))

  useEffect(() => {
    const zone = zoneRef.current

    if (!zone) return

    const observer = new ResizeObserver(([entry]) => {
      setBox({ width: entry.contentRect.width, height: entry.contentRect.height })
    })

    observer.observe(zone)

    return () => observer.disconnect()
  }, [])

  const setReach = (points: NormPointType[]) => {
    const value = furthest(points)

    reach.set(value)
    progress.set(value)
  }

  // As the line lands the ink presses once into the paper; a phone also gives a faint tap, but only for the visitor's own stroke
  const land = (byHand: boolean) => {
    animate(press, [1, 1.1, 1], { duration: 0.45, ease: EASE })
    if (byHand) navigator.vibrate?.(8)
    onStrike()
  }

  const reveal = (points: NormPointType[], from: number, duration: number, ease: EaseType, byHand = false) => {
    animate(from, points.length, {
      duration,
      ease: [...ease],
      onUpdate: value => {
        const shown = Math.max(2, Math.round(value))

        setStroke(current => ({ ...current, shown }))
        setReach(points.slice(0, shown))
      }
    }).then(() => land(byHand))
  }

  const stopGhost = () => {
    ghostRef.current?.stop()
    animate(ghostInk, 0, { duration: 0.25, ease: EASE }).then(() => setGhostShown(0))
  }

  const strikeWhole = () => {
    if (hasBegunRef.current) return

    hasBegunRef.current = true
    stopGhost()

    const points = designedPath(gesture)

    ink.set(1)
    setStroke({ points, shown: 2, isFinal: true })
    reveal(points, 2, MOTION.strike, STRIKE_EASE)
  }

  // A released drag past the threshold: the line carries on from the hand and settles toward the word's end, thinning to a point
  const strikeFromHand = () => {
    const hand = pointsRef.current
    const last = hand[hand.length - 1]
    const before = hand[Math.max(0, hand.length - 6)]
    const end = { x: 0.992, y: designedY(gesture, 0.992) + (last.y - designedY(gesture, last.x)) * 0.5 }
    const lastPx = { x: last.x * box.width, y: last.y * box.height }
    const endPx = { x: end.x * box.width, y: end.y * box.height }
    const span = Math.hypot(endPx.x - lastPx.x, endPx.y - lastPx.y)
    const dirX = (last.x - before.x) * box.width
    const dirY = (last.y - before.y) * box.height
    const dirLength = Math.hypot(dirX, dirY) || 1
    const controlPx = { x: lastPx.x + (dirX / dirLength) * span * 0.35, y: lastPx.y + (dirY / dirLength) * span * 0.35 }
    const speed = clamp(handRef.current.speed, 0.9, 2.2)
    const count = Math.max(2, Math.ceil(span / 6))

    const tail = Array.from({ length: count }, (_, index) => {
      const t = (index + 1) / count
      const x = (1 - t) ** 2 * lastPx.x + 2 * (1 - t) * t * controlPx.x + t * t * endPx.x
      const y = (1 - t) ** 2 * lastPx.y + 2 * (1 - t) * t * controlPx.y + t * t * endPx.y

      return { x: x / box.width, y: y / box.height, speed }
    })

    const points = [...hand, ...tail]
    const handLength = pathLength(toPx(hand))
    const fullLength = pathLength(toPx(points))

    setStroke({ points, shown: hand.length, isFinal: true, taperFrom: Math.max(handLength, fullLength * 0.6) })
    reveal(points, hand.length, 0.16 + 0.4 * (1 - last.x), EASE, true)
  }

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 || !canStrike || !zoneRef.current || !box.width) return

    const zone = zoneRef.current.getBoundingClientRect()
    const x = event.clientX - zone.left
    const y = event.clientY - zone.top
    const first = { x: x / box.width, y: y / box.height, speed: 0.4 }

    zoneRef.current.setPointerCapture(event.pointerId)
    hasBegunRef.current = true
    stopGhost()
    handRef.current = { x, y, time: event.timeStamp, speed: 0.4, moved: 0, startX: x, startY: y }
    pointsRef.current = [first]
    ink.set(1)
    setStroke({ points: [first], shown: 1, isFinal: false })
    setIsDrawing(true)
  }

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!isDrawing || !zoneRef.current) return

    const zone = zoneRef.current.getBoundingClientRect()
    const x = clamp(event.clientX - zone.left, 0, box.width)
    const y = clamp(event.clientY - zone.top, 0, box.height)
    const hand = handRef.current
    const distance = Math.hypot(x - hand.x, y - hand.y)

    if (distance < 3) return

    const speed = hand.speed * 0.6 + (distance / Math.max(1, event.timeStamp - hand.time)) * 0.4
    const moved = Math.max(hand.moved, Math.hypot(x - hand.startX, y - hand.startY))

    handRef.current = { ...hand, x, y, time: event.timeStamp, speed, moved }
    pointsRef.current = [...pointsRef.current, { x: x / box.width, y: y / box.height, speed }]
    setStroke({ points: pointsRef.current, shown: pointsRef.current.length, isFinal: false })
    setReach(pointsRef.current)
  }

  const handlePointerUp = () => {
    if (!isDrawing) return

    setIsDrawing(false)

    if (handRef.current.moved >= 6 && reach.get() >= MOTION.dragStrike) {
      strikeFromHand()

      return
    }

    hasBegunRef.current = false
    animate(ink, 0, { duration: 0.35, ease: EASE }).then(() => setStroke(EMPTY))
    animate(reach, 0, { duration: 0.45, ease: EASE })
    animate(progress, 0, { duration: 0.45, ease: EASE })
  }

  // The demonstration plays on the first word only; any word still waiting a few seconds later has its line draw itself through
  useEffect(() => {
    if (!canStrike || !ready) return

    const timers: ReturnType<typeof setTimeout>[] = []
    const after = (seconds: number, run: () => void) => timers.push(setTimeout(run, seconds * 1000))
    const isBusy = () => isHoveringRef.current || hasBegunRef.current

    let onScreen = true

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
    })

    if (zoneRef.current) observer.observe(zoneRef.current)

    const demonstrate = () => {
      if (isBusy()) return

      const count = Math.round(DESIGNED_POINTS * MOTION.demo.reach)

      ghostInk.set(1)

      const ghost = animate(2, count, {
        duration: MOTION.demo.duration,
        ease: [...EASE],
        onUpdate: value => setGhostShown(Math.round(value))
      })

      ghostRef.current = ghost
      ghost.then(() => {
        if (!isBusy()) stopGhost()
      })
    }

    const autoStrike = () => {
      if (isBusy() || !onScreen || document.hidden) {
        after(1.5, autoStrike)

        return
      }

      strikeWhole()
    }

    if (showHint) after(delay + MOTION.demo.first, demonstrate)
    after(delay + (showHint ? MOTION.autoStrike.first : MOTION.autoStrike.next), autoStrike)

    return () => {
      timers.forEach(clearTimeout)
      observer.disconnect()
      ghostRef.current?.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- scheduled once per word, once the entrance can start; the handlers read refs, so the first ones stay correct
  }, [ready])

  // Enter or Space strike it out for keyboard users; a pointer click never does, only a drawn stroke
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (event.detail === 0 && canStrike) strikeWhole()
  }

  return (
    <motion.div
      className='relative col-start-1 row-start-1'
      exit={{
        opacity: 0,
        transform: 'translateY(-14px)',
        filter: 'blur(6px)',
        transition: { duration: 0.24, ease: EASE }
      }}
    >
      <motion.del
        aria-hidden
        className={cn(WORD, WORD_FROM, 'ps-ink-worn block no-underline')}
        style={{ '--ps-fit': fit, maskImage: wordMask, WebkitMaskImage: wordMask } as MotionStyle}
        initial={{ opacity: 0, transform: 'scale(1.06)', filter: 'blur(4px)' }}
        animate={
          ready
            ? { opacity: 1, transform: 'scale(1)', filter: 'blur(0px)' }
            : { opacity: 0, transform: 'scale(1.06)', filter: 'blur(4px)' }
        }
        transition={{ delay, duration: 0.55, ease: EASE }}
      >
        {word}
      </motion.del>

      <motion.div className={cn(DRAW, 'text-primary pointer-events-none')} style={{ opacity: ink, scaleY: press }}>
        {box.width > 0 && (
          <PathstudioInkStroke
            points={toPx(stroke.points.slice(0, stroke.shown))}
            weight={weight}
            finalLength={stroke.isFinal ? pathLength(toPx(stroke.points)) : undefined}
            taperFrom={stroke.taperFrom}
            box={box}
            className='block size-full'
          />
        )}
      </motion.div>

      {ghostShown > 1 && box.width > 0 && (
        <div className={cn(DRAW, 'text-primary pointer-events-none')} aria-hidden>
          <motion.div className='absolute inset-0' style={{ opacity: ghostStrokeInk }}>
            <PathstudioInkStroke
              points={toPx(designedPath(gesture).slice(0, ghostShown))}
              weight={weight}
              box={box}
              className='block size-full'
            />
          </motion.div>
          <GhostPen at={toPx(designedPath(gesture).slice(ghostShown - 1, ghostShown))[0]} opacity={ghostInk} />
        </div>
      )}

      <button
        ref={zoneRef}
        type='button'
        aria-label={`Strike out ${word}`}
        disabled={!canStrike}
        className={cn(DRAW, FOCUS, 'ps-pen touch-pan-y rounded-[4px] select-none disabled:pointer-events-none')}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerEnter={() => {
          isHoveringRef.current = true
          stopGhost()
        }}
        onPointerLeave={() => {
          isHoveringRef.current = false
        }}
        onClick={handleClick}
      />

      <AnimatePresence mode='wait'>
        {note && !isDrawing && ready && (
          <motion.span
            key={note}
            aria-hidden
            data-ps-text
            className={cn(
              SERIF,
              'pointer-events-none absolute bottom-full left-0 mb-[clamp(10px,1.8cqi,20px)] flex items-end gap-1.5 text-[length:clamp(13px,2.1cqi,15.5px)] whitespace-nowrap text-(--ps-sage) italic [font-variation-settings:"opsz"_14]'
            )}
            initial={{ opacity: 0, transform: 'translateY(6px)' }}
            animate={{
              opacity: 1,
              transform: 'translateY(0px)',
              transition: { delay: canStrike ? delay + 0.5 : 0.4, duration: 0.5, ease: EASE }
            }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          >
            {note}
            <PathstudioNoteArrow className='mb-[-0.55em] h-[1.35em] w-auto shrink-0' />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

const TransformationArt = () => {
  const [isHintDone, setIsHintDone] = useState(false)

  const advanceRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  const { paths, path, pair, hasInteracted, isStruck, markStruck, selectPair, selectPath, round, restart } = usePath()
  const getFit = useWordFit()
  const progress = useMotionValue(0)
  const journey = useSpring(progress, MOTION.journeySpring)

  const option = paths.options[path]
  const from = option.from[pair]
  const to = option.to[pair]
  const story = `${round}-${path}-${pair}`

  const [firstStory] = useState(story)
  const struck = isStruck(path, pair)
  const timing = hasInteracted ? MOTION.swap : MOTION.load

  // The first programme's first pair holds each row's height, so a shorter word never shifts the layout
  const rows = { from: paths.options[0].from[0], to: paths.options[0].to[0] }

  const dials = {
    '--ps-list-col': `${ART.listWidth}px`,
    '--ps-stuck-size': ART.stuckSize,
    '--ps-clarity-size': ART.claritySize,
    '--ps-stroke-left': `${ART.stroke.left}%`,
    '--ps-stroke-width': `${ART.stroke.width}%`,
    '--ps-draw-top': `${ART.drawArea.top}%`,
    '--ps-draw-height': `${ART.drawArea.height}%`
  } as CSSProperties

  useEffect(() => {
    const settle = animate(progress, struck ? 1 : 0, { duration: 0.3, ease: EASE })

    return () => settle.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new story resets the stroke; striking the current one is the visitor's own doing
  }, [story])

  useEffect(() => () => clearTimeout(advanceRef.current), [story])

  const showHint = !isHintDone && story === firstStory

  // Struck counts the pair just struck too, which the context has not stored yet when the strike lands
  const isDone = (pathIndex: number, pairIndex: number) =>
    (pathIndex === path && pairIndex === pair) || isStruck(pathIndex, pairIndex)

  const firstOpen = (pathIndex: number) =>
    paths.options[pathIndex].from.findIndex((_, pairIndex) => !isDone(pathIndex, pairIndex))

  const isComplete = paths.options.every((_, pathIndex) => firstOpen(pathIndex) === -1)

  // After a strike, the next struggle not yet struck follows on its own; after the last one everything rewinds to the start
  const handleStrike = () => {
    markStruck(path, pair)
    setIsHintDone(true)

    const count = option.from.length

    const nextPair = Array.from({ length: count - 1 }, (_, step) => (pair + 1 + step) % count).find(
      index => !isDone(path, index)
    )

    if (nextPair !== undefined) {
      advanceRef.current = setTimeout(() => selectPair(nextPair), MOTION.advanceDelay * 1000)

      return
    }

    const total = paths.options.length

    const nextPath = Array.from({ length: total - 1 }, (_, step) => (path + 1 + step) % total).find(
      index => firstOpen(index) !== -1
    )

    if (nextPath === undefined) {
      advanceRef.current = setTimeout(restart, MOTION.restartDelay * 1000)

      return
    }

    advanceRef.current = setTimeout(() => selectPath(nextPath, firstOpen(nextPath)), MOTION.nextPathDelay * 1000)
  }

  return (
    <div
      className='@container mx-auto grid w-full max-w-[760px] grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center [--ps-list-w:0px] sm:grid-cols-[minmax(0,1fr)_var(--ps-list-w)] sm:[--ps-list-w:var(--ps-list-col)] lg:max-w-none'
      style={dials}
    >
      <p className='sr-only' aria-live='polite'>
        {struck ? `${option.label}: ${from} struck out, ${to}` : `${option.label}: ${from}, waiting to be struck out`}
      </p>

      <div data-ps-text className='col-[1/3] row-1 grid place-items-center sm:col-1'>
        <span aria-hidden className={cn(WORD, WORD_FROM, 'invisible col-start-1 row-start-1')}>
          {rows.from}
        </span>
        <AnimatePresence mode='wait'>
          <StrikeWord
            key={story}
            word={from}
            fit={getFit(from, 'from')}
            gesture={option.stroke}
            delay={timing.from}
            progress={progress}
            isStruck={struck}
            note={struck ? (isComplete ? paths.doneNote : undefined) : showHint ? paths.strikeHint : undefined}
            showHint={showHint}
            onStrike={handleStrike}
          />
        </AnimatePresence>
      </div>

      <div data-ps-text className='text-primary col-[1/3] row-2 flex justify-center py-[max(14px,4.6cqi)] sm:col-1'>
        <AnimatePresence mode='wait'>
          <motion.div key={option.journey} exit={{ opacity: 0, transition: { duration: 0.25 } }}>
            <PathstudioDownArrow journey={option.journey} progress={journey} className='h-[max(30px,8cqi)] w-auto' />
          </motion.div>
        </AnimatePresence>
      </div>

      <div data-ps-text className='col-[1/3] row-3 grid place-items-center sm:col-1'>
        <span aria-hidden className={cn(WORD, WORD_TO, 'invisible col-start-1 row-start-1')}>
          {rows.to}
        </span>
        <AnimatePresence mode='wait'>
          <FocusWord key={story} word={to} fit={getFit(to, 'to')} delay={timing.to} progress={progress} />
        </AnimatePresence>
      </div>

      <WordList
        items={option.from}
        label={paths.fromLabel}
        role='from'
        delay={hasInteracted ? 0 : MOTION.load.lists}
        className='col-1 row-4 mt-10 sm:col-2 sm:row-1 sm:mt-0'
      />
      <WordList
        items={option.to}
        label={paths.toLabel}
        role='to'
        delay={hasInteracted ? 0 : MOTION.load.lists + 0.25}
        className='col-2 row-4 mt-10 sm:col-2 sm:row-3 sm:mt-0'
      />
    </div>
  )
}

export default TransformationArt
