'use client'

// React Imports
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'

// Third-party Imports
import { AnimatePresence, MotionConfig, motion } from 'motion/react'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

// Component Imports
import type { JourneyType } from '@/assets/svg/pathstudio-down-arrow'
import { Button } from '@/registry/radix/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

export type PathOptionType = {
  label: string
  from: string[]
  to: string[]
  journey: JourneyType
  stroke: { rise: number; bow: number }
}

export type PathsType = {
  label: string
  fromLabel: string
  toLabel: string
  strikeHint: string
  doneNote: string
  selected: number
  options: PathOptionType[]
}

export type FieldCopyType = {
  lead: string
  join: string
  placeholder: string
  choose: string
  options: string[]
  other: string
  otherPlaceholder: string
  match: string
  cycleStart: number
  cycleHold: number
}

export type CopyType = {
  eyebrow: string
  headline: string[]
  primary: { label: string; href: string }
  secondary: { label: string; href: string }
}

type PathContextType = {
  paths: PathsType
  fieldCopy: FieldCopyType
  path: number
  pair: number
  previewPair: number | null
  hasInteracted: boolean
  isStruck: (path: number, pair: number) => boolean
  markStruck: (path: number, pair: number) => void
  selectPath: (index: number, pairIndex?: number) => void
  selectPair: (index: number) => void
  setPreviewPair: (index: number | null) => void
  field: string | null
  setField: (field: string | null) => void
  isGoalChosen: boolean
  chooseGoal: () => void
  round: number
  restart: () => void
}

type PathProviderProps = { paths: PathsType; fieldCopy: FieldCopyType; children: ReactNode }

const EASE = [0.22, 1, 0.36, 1] as const

const SERIF = 'font-[family-name:"Newsreader","Ps_Serif_Fallback",ui-serif,Georgia,serif]'

const CAPS =
  'font-[family-name:"Inter","Ps_Sans_Fallback",ui-sans-serif,system-ui,sans-serif] font-medium tracking-[0.24em] uppercase'

const TRIM = '[text-box:trim-both_cap_alphabetic]'

const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-[1.5px] focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-primary'

const BARE =
  'h-auto min-h-0 gap-0 rounded-none border-0 bg-transparent p-0! text-base leading-[1.5] font-normal hover:bg-transparent aria-expanded:bg-transparent active:not-aria-[haspopup]:translate-y-0'

const BODY = 'text-[length:var(--ps-body)] [font-variation-settings:"opsz"_18] leading-[1.5]'

const KEY_STEPS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

// How long the strike across a field takes before the next one is written in, in seconds
const STRIKE = 0.3

const STRIKE_EASE = [0.7, 0, 0.2, 1] as const

export const MARKS =
  '[--ps-mark:9px] [--ps-mark-out:0px] [--ps-mark-color:var(--ps-mark-idle)] before:pointer-events-none before:absolute before:top-(--ps-mark-out) before:left-(--ps-mark-out) before:z-1 before:size-(--ps-mark) before:border-solid before:border-(color:--ps-mark-color) before:[border-width:1px_0_0_1px] before:[transition:top_450ms_cubic-bezier(0.22,1,0.36,1),left_450ms_cubic-bezier(0.22,1,0.36,1),width_450ms_cubic-bezier(0.22,1,0.36,1),height_450ms_cubic-bezier(0.22,1,0.36,1),border-color_300ms_ease] after:pointer-events-none after:absolute after:right-(--ps-mark-out) after:bottom-(--ps-mark-out) after:z-1 after:size-(--ps-mark) after:border-solid after:border-(color:--ps-mark-color) after:[border-width:0_1px_1px_0] after:[transition:right_450ms_cubic-bezier(0.22,1,0.36,1),bottom_450ms_cubic-bezier(0.22,1,0.36,1),width_450ms_cubic-bezier(0.22,1,0.36,1),height_450ms_cubic-bezier(0.22,1,0.36,1),border-color_300ms_ease]'

type BookCallButtonProps = {
  href: string
  label: string
  size: 'nav' | 'hero'
  className?: string
  onClick?: () => void
}

export const BookCallButton = ({ href, label, size, className, onClick }: BookCallButtonProps) => {
  return (
    <Button
      variant='ghost'
      size='sm'
      asChild
      className={cn(
        BARE,
        FOCUS,
        MARKS,
        SERIF,
        'bg-primary text-primary-foreground hover:text-primary-foreground relative inline-flex h-(--ps-cta-size) items-center justify-center gap-4 text-[16px] whitespace-nowrap transition-[background-color,color] duration-350 ease-[ease] [--ps-cta-size:46px] [--ps-mark-color:var(--primary)] hover:bg-(--ps-cta-hover) hover:[--ps-mark-color:var(--ps-cta-mark)] hover:[--ps-mark-out:5px] hover:[--ps-mark:14px] focus-visible:bg-(--ps-cta-hover) focus-visible:[--ps-mark-color:var(--ps-cta-mark)] focus-visible:[--ps-mark-out:5px] focus-visible:[--ps-mark:14px]',
        size === 'nav'
          ? 'px-[22px]!'
          : 'px-[26px]! text-[16.5px] [--ps-cta-size:51px] lg:text-[clamp(15px,1.15vw,16.5px)] lg:[--ps-cta-size:clamp(46px,3.55vw,51px)]',
        className,
        'leading-[1.5]'
      )}
    >
      <a href={href} onClick={onClick}>
        <span className={cn(TRIM, 'relative')}>{label}</span>
        <span className='grid shrink-0 place-items-center overflow-hidden'>
          <IconPlaceholder
            lucide='ArrowRightIcon'
            tabler='IconArrowRight'
            hugeicons='ArrowRight02Icon'
            phosphor='ArrowRightIcon'
            remixicon='RiArrowRightLine'
            strokeWidth={1.5}
            aria-hidden
            className='size-4 group-hover/button:animate-[ps-arrow-through_600ms_cubic-bezier(0.65,0,0.35,1)] group-focus-visible/button:animate-[ps-arrow-through_600ms_cubic-bezier(0.65,0,0.35,1)] motion-reduce:animate-none!'
          />
        </span>
      </a>
    </Button>
  )
}

const PathContext = createContext<PathContextType | null>(null)

// Apart from the main context so the font becoming ready doesn't re-render everything that reads it
const ReadyContext = createContext(false)

// Holds the entrance until the headline's Newsreader face has loaded, or 1.2s at most, so it rises in its own
// typeface instead of swapping in after. Reads the FontFaceSet rather than fonts.check(), which reports true before
// the Google stylesheet has declared any faces
const useHeadlineFontReady = () => {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const fonts = document.fonts
    let done = false

    const release = () => {
      if (done) return
      done = true
      setReady(true)
    }

    const check = () => {
      const loaded = Array.from(fonts as unknown as Iterable<FontFace>).some(
        face => face.family.replace(/["']/g, '') === 'Newsreader' && face.status === 'loaded'
      )

      if (loaded) release()
    }

    const timer = window.setTimeout(release, 1200)

    if (!fonts) {
      window.setTimeout(release, 0)

      return () => window.clearTimeout(timer)
    }

    fonts.addEventListener('loadingdone', check)
    void Promise.resolve().then(check)

    return () => {
      window.clearTimeout(timer)
      fonts.removeEventListener('loadingdone', check)
    }
  }, [])

  return ready
}

export const useReady = () => useContext(ReadyContext)

export const PathProvider = ({ paths, fieldCopy, children }: PathProviderProps) => {
  const [path, setPath] = useState<number>(paths.selected)
  const [pair, setPair] = useState(0)
  const [previewPair, setPreviewPair] = useState<number | null>(null)
  const [hasInteracted, setHasInteracted] = useState(false)
  const [struck, setStruck] = useState<Record<string, boolean>>({})
  const [round, setRound] = useState(0)
  const [field, setField] = useState<string | null>(null)
  const [isGoalChosen, setIsGoalChosen] = useState(false)
  const ready = useHeadlineFontReady()

  const isStruck = (pathIndex: number, pairIndex: number) => Boolean(struck[`${pathIndex}-${pairIndex}`])

  const markStruck = (pathIndex: number, pairIndex: number) => {
    setStruck(current => ({ ...current, [`${pathIndex}-${pairIndex}`]: true }))
  }

  const selectPath = (index: number, pairIndex = 0) => {
    if (index === path) return

    setHasInteracted(true)
    setPath(index)
    setPair(pairIndex)
    setPreviewPair(null)
  }

  const selectPair = (index: number) => {
    if (index === pair) return

    setHasInteracted(true)
    setPair(index)
  }

  const restart = () => {
    setRound(current => current + 1)
    setStruck({})
    setPath(0)
    setPair(0)
    setPreviewPair(null)
  }

  return (
    <PathContext.Provider
      value={{
        paths,
        fieldCopy,
        path,
        pair,
        previewPair,
        hasInteracted,
        isStruck,
        markStruck,
        selectPath,
        selectPair,
        setPreviewPair,
        round,
        restart,
        field,
        setField,
        isGoalChosen,
        chooseGoal: () => setIsGoalChosen(true)
      }}
    >
      <ReadyContext.Provider value={ready}>
        <MotionConfig reducedMotion='user'>{children}</MotionConfig>
      </ReadyContext.Provider>
    </PathContext.Provider>
  )
}

export const usePath = () => {
  const context = useContext(PathContext)

  if (!context) throw new Error('usePath must be used inside PathProvider')

  return context
}

const PathSelector = () => {
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([])

  const { paths, path, selectPath, chooseGoal } = usePath()

  const count = paths.options.length

  const handleSelect = (index: number) => {
    chooseGoal()
    selectPath(index)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = KEY_STEPS[event.key]

    if (!step) return

    event.preventDefault()
    const next = (path + step + count) % count

    chooseGoal()
    selectPath(next)
    optionRefs.current[next]?.focus()
  }

  return (
    <div
      role='radiogroup'
      aria-label={paths.label}
      onKeyDown={handleKeyDown}
      className='flex h-[42px] w-full gap-[min(12px,1vw)] sm:inline-flex sm:w-auto lg:h-[clamp(38px,2.92vw,42px)]'
    >
      {paths.options.map((option, index) => {
        const isActive = index === path

        return (
          <button
            key={option.label}
            ref={element => {
              optionRefs.current[index] = element
            }}
            type='button'
            role='radio'
            aria-checked={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => handleSelect(index)}
            className={cn(
              MARKS,
              SERIF,
              FOCUS,
              'bg-background group/path relative flex flex-auto items-center justify-center gap-[min(6px,1.5vw)] px-[min(9px,1.4vw)] text-[min(13.5px,3.2vw)] whitespace-nowrap transition-colors duration-300 hover:[--ps-mark-color:var(--primary)] sm:flex-none sm:gap-2.5 sm:px-[22px] sm:text-[15px] lg:gap-[7px] lg:px-[11px] lg:text-[13.5px] xl:gap-2.5 xl:px-[clamp(18px,1.53vw,22px)] xl:text-[clamp(14px,1.04vw,15px)]',
              isActive ? 'text-primary [--ps-mark-color:var(--primary)]' : 'text-foreground hover:text-primary'
            )}
          >
            {isActive && (
              <motion.span
                aria-hidden
                layoutId='ps-path-pill'
                className='absolute inset-0 bg-(--ps-pill)'
                transition={{ duration: 0.55, ease: EASE }}
              />
            )}
            <span
              aria-hidden
              className={cn(
                'relative grid size-[10px] shrink-0 place-items-center rounded-full border-[1.25px] transition-colors duration-300 sm:size-[13px]',
                isActive ? 'border-primary' : 'group-hover/path:border-primary border-(--ps-dim)'
              )}
            >
              <span
                className={cn(
                  'bg-primary size-[4px] rounded-full transition-transform duration-300 sm:size-[5px]',
                  isActive ? 'scale-100' : 'scale-0 group-hover/path:scale-100'
                )}
              />
            </span>
            <span className={cn(TRIM, 'relative')}>{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}

const FieldSentence = () => {
  const [cycleIndex, setCycleIndex] = useState<number | null>(null)
  const [isStriking, setIsStriking] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [draft, setDraft] = useState('')

  const rootRef = useRef<HTMLDivElement>(null)
  const blankRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([])

  const { fieldCopy, field, setField } = usePath()
  const ready = useReady()

  const cycling = cycleIndex === null ? null : fieldCopy.options[cycleIndex]
  const shown = field ?? cycling

  const stopCycle = () => {
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []
    setCycleIndex(null)
    setIsStriking(false)
  }

  // Each field is written in, held, struck through and replaced by the next; after the last, the blank waits
  useEffect(() => {
    if (!ready || globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timers = timersRef.current
    const step = fieldCopy.cycleHold + STRIKE

    fieldCopy.options.forEach((_, index) => {
      const at = fieldCopy.cycleStart + index * step

      timers.push(
        setTimeout(() => {
          setIsStriking(false)
          setCycleIndex(index)
        }, at * 1000)
      )
      timers.push(setTimeout(() => setIsStriking(true), (at + fieldCopy.cycleHold) * 1000))
    })

    timers.push(
      setTimeout(
        () => {
          setIsStriking(false)
          setCycleIndex(null)
        },
        (fieldCopy.cycleStart + fieldCopy.options.length * step) * 1000
      )
    )

    return () => timers.forEach(clearTimeout)
  }, [fieldCopy, ready])

  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)

    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [isOpen])

  useEffect(() => {
    if (isTyping) inputRef.current?.focus()
  }, [isTyping])

  const handleBlankClick = () => {
    stopCycle()
    setIsOpen(open => !open)
  }

  const handleChoose = (option: string) => {
    setField(option)
    setIsOpen(false)
    blankRef.current?.focus()
  }

  const handleOther = () => {
    setDraft(field && !fieldCopy.options.includes(field) ? field : '')
    setIsOpen(false)
    setIsTyping(true)
  }

  const handleCommit = () => {
    const typed = draft.trim().slice(0, 32)

    if (typed) setField(typed)
    setIsTyping(false)
  }

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') handleCommit()

    if (event.key === 'Escape') {
      setDraft('')
      setIsTyping(false)
    }
  }

  const handlePickerKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape') return

    setIsOpen(false)
    blankRef.current?.focus()
  }

  return (
    <div ref={rootRef}>
      <p className={cn(BODY, SERIF, 'text-foreground/85')}>
        {fieldCopy.lead}{' '}
        {isTyping ? (
          <input
            ref={inputRef}
            value={draft}
            maxLength={32}
            aria-label={fieldCopy.otherPlaceholder}
            placeholder={fieldCopy.otherPlaceholder}
            onChange={event => setDraft(event.target.value)}
            onKeyDown={handleInputKeyDown}
            onBlur={handleCommit}
            className='text-primary border-primary border-b bg-transparent px-1 italic outline-none placeholder:text-(--ps-muted)'
            style={{ width: `${Math.max(draft.length, fieldCopy.otherPlaceholder.length) + 1}ch` }}
          />
        ) : (
          <button
            ref={blankRef}
            type='button'
            aria-expanded={isOpen}
            aria-controls='ps-field-picker'
            aria-label={field ? `Your field: ${field}. Change your field` : fieldCopy.choose}
            onClick={handleBlankClick}
            onPointerEnter={stopCycle}
            className={cn(
              FOCUS,
              'border-primary/40 hover:border-primary relative inline-grid min-w-[8.5ch] cursor-pointer border-b px-1 text-left align-baseline transition-colors duration-300'
            )}
          >
            <AnimatePresence mode='wait' initial={false}>
              <motion.span
                key={shown ?? 'placeholder'}
                className={cn(
                  'relative col-start-1 row-start-1 whitespace-nowrap',
                  shown ? 'text-primary' : 'text-(--ps-muted) italic'
                )}
                initial={{ clipPath: 'inset(-20% 100% -20% 0%)' }}
                animate={{ clipPath: 'inset(-20% -2% -20% 0%)' }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                {shown ?? fieldCopy.placeholder}
                {cycling && !field && (
                  <motion.span
                    aria-hidden
                    className='bg-primary absolute top-[55%] right-[-2px] left-[-2px] h-[1.5px] origin-left'
                    initial={false}
                    animate={{ transform: isStriking ? 'scaleX(1)' : 'scaleX(0)' }}
                    transition={{ duration: STRIKE, ease: STRIKE_EASE }}
                  />
                )}
              </motion.span>
            </AnimatePresence>
          </button>
        )}
        {fieldCopy.join}
      </p>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id='ps-field-picker'
            className='overflow-hidden'
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <div
              role='radiogroup'
              aria-label={fieldCopy.choose}
              onKeyDown={handlePickerKeyDown}
              className={cn(
                SERIF,
                'flex snap-x items-center gap-x-[18px] overflow-x-auto pt-3 pr-10 pb-1 text-[clamp(15px,1.2vw,16.5px)] whitespace-nowrap [scrollbar-width:none] max-sm:[mask-image:linear-gradient(to_right,#000_calc(100%_-_40px),transparent)] sm:flex-wrap sm:gap-y-1 sm:overflow-visible sm:pr-0 [&::-webkit-scrollbar]:hidden'
              )}
            >
              {fieldCopy.options.map(option => (
                <button
                  key={option}
                  type='button'
                  role='radio'
                  aria-checked={field === option}
                  onClick={() => handleChoose(option)}
                  className={cn(
                    FOCUS,
                    'shrink-0 snap-start border-b py-1 transition-colors duration-300',
                    field === option
                      ? 'text-primary border-primary'
                      : 'text-foreground/75 hover:text-primary border-transparent'
                  )}
                >
                  {option}
                </button>
              ))}
              <button
                type='button'
                onClick={handleOther}
                className={cn(
                  FOCUS,
                  'hover:text-primary shrink-0 snap-start py-1.5 text-(--ps-sage) italic transition-colors duration-300'
                )}
              >
                {fieldCopy.other}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const rise = (delay: number, ready: boolean) => ({
  initial: { opacity: 0, transform: 'translateY(14px)' },
  animate: ready ? { opacity: 1, transform: 'translateY(0px)' } : { opacity: 0, transform: 'translateY(14px)' },
  transition: { delay, duration: 0.8, ease: EASE }
})

export const HeroCopy = ({ copy }: { copy: CopyType }) => {
  const { fieldCopy, field } = usePath()
  const ready = useReady()

  return (
    <div data-ps-copy className='min-w-0'>
      <motion.p
        className={cn(CAPS, 'text-[10.5px] text-(--ps-sage) sm:text-[11px]')}
        initial={{ clipPath: 'inset(0% 100% 0% 0%)' }}
        animate={{ clipPath: ready ? 'inset(0% 0% 0% 0%)' : 'inset(0% 100% 0% 0%)' }}
        transition={{ delay: 0.15, duration: 0.9, ease: EASE }}
      >
        {copy.eyebrow}
      </motion.p>

      <h1
        className={cn(
          SERIF,
          'text-primary mt-5 text-[length:var(--ps-h1)] font-medium tracking-[-0.025em] [font-variation-settings:"opsz"_72] lg:mt-[clamp(16px,1.4vw,20px)]',
          TRIM,
          'leading-none'
        )}
      >
        {copy.headline.map((line, index) => (
          <span key={line} className='block [clip-path:inset(-30%_-10%_-14%_-10%)]'>
            <motion.span
              className='block'
              initial={{ transform: 'translateY(115%)' }}
              animate={{ transform: ready ? 'translateY(0%)' : 'translateY(115%)' }}
              transition={{ delay: 0.25 + index * 0.12, duration: 1.05, ease: EASE }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </h1>

      <motion.div
        className='mt-8 max-w-[490px] lg:mt-[clamp(28px,2.5vw,36px)] lg:max-w-[min(490px,100%)]'
        {...rise(0.6, ready)}
      >
        <FieldSentence />
      </motion.div>

      <motion.div className='mt-3 lg:mt-[clamp(10px,0.9vw,13px)]' {...rise(0.72, ready)}>
        <PathSelector />
      </motion.div>

      <motion.div
        className='mt-10 flex flex-col gap-3 sm:flex-row sm:gap-[14px] lg:mt-[clamp(36px,3.3vw,48px)]'
        {...rise(0.84, ready)}
      >
        <BookCallButton href={copy.primary.href} label={copy.primary.label} size='hero' />
        <Button
          variant='ghost'
          size='sm'
          asChild
          className={cn(
            BARE,
            FOCUS,
            MARKS,
            SERIF,
            'text-primary hover:text-primary bg-background relative inline-flex h-(--ps-cta-size) items-center justify-center gap-3 px-[22px]! text-[16.5px] whitespace-nowrap transition-[background-color,color] duration-350 ease-[ease] [--ps-cta-size:51px] hover:[--ps-mark-color:var(--primary)] hover:[--ps-mark:14px] focus-visible:[--ps-mark-color:var(--primary)] focus-visible:[--ps-mark:14px] lg:text-[clamp(15px,1.15vw,16.5px)] lg:[--ps-cta-size:clamp(46px,3.55vw,51px)]',
            'leading-[1.5]'
          )}
        >
          <a href={copy.secondary.href}>
            <IconPlaceholder
              lucide='PlayIcon'
              tabler='IconPlayerPlay'
              hugeicons='PlayIcon'
              phosphor='PlayIcon'
              remixicon='RiPlayLine'
              strokeWidth={0}
              aria-hidden
              className='size-[13px] shrink-0 fill-current transition-[translate] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/button:translate-x-[3px] group-focus-visible/button:translate-x-[3px]'
            />
            <span className={TRIM}>{copy.secondary.label}</span>
          </a>
        </Button>
      </motion.div>

      <AnimatePresence>
        {field && (
          <motion.p
            key={field}
            className={cn(SERIF, 'mt-4 text-[15px] text-(--ps-sage) italic [font-variation-settings:"opsz"_14]')}
            initial={{ opacity: 0, transform: 'translateY(6px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            {fieldCopy.match.replace('{field}', fieldCopy.options.includes(field) ? field.toLowerCase() : field)}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
