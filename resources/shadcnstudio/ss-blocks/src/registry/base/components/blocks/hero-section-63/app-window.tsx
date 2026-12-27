'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { ComponentType } from 'react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { LogoMark } from '@/components/shadcn-studio/blocks/hero-section-63/header'

// Data Imports
import {
  ACTIONS,
  ASK,
  BUTTON_BASE,
  FOCUS,
  LINE_MS,
  MONO,
  SPEAKERS,
  SUMMARY,
  TRANSCRIPT,
  useActive
} from '@/components/shadcn-studio/blocks/hero-section-63/data'

type GlyphProps = { className?: string }

const HomeGlyph = ({ className }: GlyphProps) => (
  <IconPlaceholder
    lucide='HouseIcon'
    tabler='IconHome'
    hugeicons='Home03Icon'
    phosphor='HouseIcon'
    remixicon='RiHome4Line'
    aria-hidden
    className={className}
  />
)

const CalendarGlyph = ({ className }: GlyphProps) => (
  <IconPlaceholder
    lucide='CalendarDaysIcon'
    tabler='IconCalendarWeek'
    hugeicons='Calendar03Icon'
    phosphor='CalendarDotsIcon'
    remixicon='RiCalendar2Line'
    aria-hidden
    className={className}
  />
)

const NotesGlyph = ({ className }: GlyphProps) => (
  <IconPlaceholder
    lucide='FileTextIcon'
    tabler='IconFileText'
    hugeicons='File02Icon'
    phosphor='FileTextIcon'
    remixicon='RiFileTextLine'
    aria-hidden
    className={className}
  />
)

const SearchGlyph = ({ className }: GlyphProps) => (
  <IconPlaceholder
    lucide='SearchIcon'
    tabler='IconSearch'
    hugeicons='SearchIcon'
    phosphor='MagnifyingGlassIcon'
    remixicon='RiSearchLine'
    aria-hidden
    className={className}
  />
)

const SettingsGlyph = ({ className }: GlyphProps) => (
  <IconPlaceholder
    lucide='SettingsIcon'
    tabler='IconSettings'
    hugeicons='SettingsIcon'
    phosphor='GearIcon'
    remixicon='RiSettings3Line'
    aria-hidden
    className={className}
  />
)

const SparklesGlyph = ({ className }: GlyphProps) => (
  <IconPlaceholder
    lucide='SparklesIcon'
    tabler='IconSparkles'
    hugeicons='SparklesIcon'
    phosphor='SparkleIcon'
    remixicon='RiSparkling2Fill'
    aria-hidden
    className={className}
  />
)

const CheckGlyph = ({ className }: GlyphProps) => (
  <IconPlaceholder
    lucide='CheckIcon'
    tabler='IconCheck'
    hugeicons='Tick02Icon'
    phosphor='CheckIcon'
    remixicon='RiCheckLine'
    aria-hidden
    className={className}
  />
)

const PlayGlyph = ({ className }: GlyphProps) => (
  <IconPlaceholder
    lucide='PlayIcon'
    tabler='IconPlayerPlay'
    hugeicons='PlayIcon'
    phosphor='PlayIcon'
    remixicon='RiPlayLine'
    aria-hidden
    className={className}
  />
)

const PauseGlyph = ({ className }: GlyphProps) => (
  <IconPlaceholder
    lucide='PauseIcon'
    tabler='IconPlayerPause'
    hugeicons='PauseIcon'
    phosphor='PauseIcon'
    remixicon='RiPauseLine'
    aria-hidden
    className={className}
  />
)

const ReturnGlyph = ({ className }: GlyphProps) => (
  <IconPlaceholder
    lucide='CornerDownLeftIcon'
    tabler='IconCornerDownLeft'
    hugeicons='ArrowMoveDownLeftIcon'
    phosphor='ArrowElbowDownLeftIcon'
    remixicon='RiCornerDownLeftLine'
    aria-hidden
    className={className}
  />
)

const CloseGlyph = ({ className }: GlyphProps) => (
  <IconPlaceholder
    lucide='XIcon'
    tabler='IconX'
    hugeicons='Cancel01Icon'
    phosphor='XIcon'
    remixicon='RiCloseLine'
    aria-hidden
    className={className}
  />
)

const WAVE = Array.from({ length: 52 }, (_, i) => ({
  height: 30 + ((i * 37) % 70),
  delay: ((i * 53) % 100) / 100
}))

const NAV_ITEMS: { icon: ComponentType<GlyphProps>; label: string; isActive?: boolean }[] = [
  { icon: HomeGlyph, label: 'Home' },
  { icon: CalendarGlyph, label: 'Calendar' },
  { icon: NotesGlyph, label: 'Notes', isActive: true },
  { icon: SearchGlyph, label: 'Search' }
]

const HOLD_LAST = 2
const TYPE_MS = 24
const SEARCH_MS = 450

const HAIRLINE = 'border-[color-mix(in_srgb,var(--mm-tint)_6%,transparent)]'
const INSET_LINE = 'shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--mm-tint)_6%,transparent)]'
const FADE_IN = 'animate-[mm-fade-up_0.5s_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none'

const CARET =
  'ml-[3px] inline-block h-[1em] w-[1.5px] bg-primary align-[-2px] animate-[mm-blink_1s_steps(1)_6] motion-reduce:animate-none'

const formatClock = (line: number) => {
  const seconds = 18 * 60 + 42 + line * 9

  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

const AskBar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const [typed, setTyped] = useState(0)
  const [isAnswered, setIsAnswered] = useState(false)

  const rootRef = useRef<HTMLDivElement>(null)

  const item = ASK[index]
  const isTyping = isOpen && typed < item.question.length

  useEffect(() => {
    if (!isOpen || isAnswered) return

    const timer = setTimeout(
      () => (isTyping ? setTyped(count => count + 1) : setIsAnswered(true)),
      isTyping ? TYPE_MS : SEARCH_MS
    )

    return () => clearTimeout(timer)
  }, [isOpen, isAnswered, isTyping, typed])

  useEffect(() => {
    if (!isOpen) return

    const handleOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setIsOpen(false)
    }

    const handleKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && setIsOpen(false)

    document.addEventListener('pointerdown', handleOutside)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handleOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const handleAsk = () => {
    if (isOpen) setIndex(current => (current + 1) % ASK.length)

    setIsOpen(true)
    setTyped(0)
    setIsAnswered(false)
  }

  return (
    <div ref={rootRef} className='relative hidden lg:block'>
      <button
        type='button'
        aria-expanded={isOpen}
        onClick={handleAsk}
        className={cn(
          FOCUS,
          'text-muted-foreground hover:text-foreground flex h-10 w-[320px] items-center gap-2.5 rounded-[12px] bg-[color-mix(in_srgb,var(--mm-tint)_4%,transparent)] px-3.5 text-left text-[13px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--mm-tint)_7%,transparent)] transition-colors'
        )}
      >
        <SparklesGlyph className='text-primary size-4 shrink-0' />
        {isOpen ? (
          <span className='text-foreground min-w-0 truncate'>
            {item.question.slice(0, typed)}
            {isTyping && <span className={CARET} />}
          </span>
        ) : (
          <span className='truncate'>Ask your meetings anything…</span>
        )}
        <span className='ml-auto grid size-6 shrink-0 place-items-center rounded-[6px] bg-(color:--mm-tint)/6'>
          <ReturnGlyph className='size-3.5' />
        </span>
      </button>

      {isOpen && (
        <div
          role='status'
          className={cn(
            FADE_IN,
            'absolute top-[calc(100%+8px)] right-0 z-20 w-[360px] rounded-[16px] bg-(color:--mm-answer) p-4 text-left shadow-(--mm-answer-shadow)'
          )}
        >
          <div className='flex items-center justify-between'>
            <span className={cn(MONO, 'text-muted-foreground text-[11px] tracking-[0.08em] uppercase')}>
              {isAnswered ? 'Answer' : 'Searching 12 meetings…'}
            </span>
            <button
              type='button'
              aria-label='Close answer'
              onClick={() => setIsOpen(false)}
              className={cn(
                FOCUS,
                'text-muted-foreground hover:text-foreground grid size-7 place-items-center rounded-[8px] hover:bg-(color:--mm-tint)/6'
              )}
            >
              <CloseGlyph className='size-4' />
            </button>
          </div>

          {isAnswered ? (
            <div className={FADE_IN}>
              <p className='text-foreground mt-2 text-[14px] leading-[1.55]'>{item.answer}</p>
              <span className='bg-primary/12 text-primary mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px]'>
                <PlayGlyph className='size-3 fill-current' />
                {item.source}
              </span>
              <p className='text-muted-foreground mt-3 text-[12px]'>Click the bar again to ask another question</p>
            </div>
          ) : (
            <span aria-hidden className='mt-3 flex gap-1'>
              <span className='bg-primary size-[5px] animate-[mm-blink_0.9s_ease-in-out_infinite] rounded-full motion-reduce:animate-none' />
              <span className='bg-primary size-[5px] animate-[mm-blink_0.9s_ease-in-out_0.15s_infinite] rounded-full motion-reduce:animate-none' />
              <span className='bg-primary size-[5px] animate-[mm-blink_0.9s_ease-in-out_0.3s_infinite] rounded-full motion-reduce:animate-none' />
            </span>
          )}
        </div>
      )}
    </div>
  )
}

const AppWindow = ({ isReduced }: { isReduced: boolean }) => {
  const [step, setStep] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [ticked, setTicked] = useState<Record<string, boolean>>({})

  const windowRef = useRef<HTMLDivElement>(null)
  const remainingRef = useRef(LINE_MS)

  const isActive = useActive(windowRef)

  const isRunning = isActive && !isReduced && !isPaused
  const line = isReduced ? TRANSCRIPT.length - 1 : Math.min(step, TRANSCRIPT.length - 1)

  const visible = TRANSCRIPT.slice(Math.max(0, line - 3), line + 1).reverse()
  const summary = SUMMARY.filter(item => item.after <= line)

  // Keeps the time left on the current line, so pausing off screen never skips one
  useEffect(() => {
    if (!isRunning) return

    const started = performance.now()
    let hasFired = false

    const timer = setTimeout(() => {
      hasFired = true
      remainingRef.current = LINE_MS
      setStep(current => (current + 1) % (TRANSCRIPT.length + HOLD_LAST))

      if (step + 1 >= TRANSCRIPT.length + HOLD_LAST) setTicked({})
    }, remainingRef.current)

    return () => {
      clearTimeout(timer)

      if (!hasFired) remainingRef.current = Math.max(0, remainingRef.current - (performance.now() - started))
    }
  }, [isRunning, step])

  const handleTick = (text: string, isDone: boolean) => () => {
    setTicked(current => ({ ...current, [text]: !isDone }))
  }

  const card = cn('rounded-[16px] bg-card p-5', INSET_LINE)

  return (
    <div
      ref={windowRef}
      data-active={isRunning}
      className='group/win rounded-[24px] bg-(image:--mm-window) p-[7px] shadow-(--mm-window-shadow)'
    >
      <div className={cn('flex overflow-hidden rounded-[18px] bg-(color:--mm-surface)', INSET_LINE)}>
        <aside
          aria-hidden
          className={cn('hidden w-[64px] shrink-0 flex-col items-center gap-2 border-r py-5 md:flex', HAIRLINE)}
        >
          <LogoMark className='text-foreground mb-4 size-6' />
          {NAV_ITEMS.map(item => (
            <span
              key={item.label}
              className={cn(
                'grid size-10 place-items-center rounded-[12px]',
                item.isActive ? 'bg-primary/15 text-primary' : 'text-muted-foreground'
              )}
            >
              <item.icon className='size-[18px]' />
            </span>
          ))}
          <span className='text-muted-foreground mt-auto grid size-10 place-items-center'>
            <SettingsGlyph className='size-[18px]' />
          </span>
        </aside>

        <div className='min-w-0 flex-1 p-4 text-left sm:p-6'>
          <div className='flex items-center justify-between gap-4'>
            <div>
              <p className='text-foreground text-[19px] font-medium tracking-[-0.02em] sm:text-[22px]'>
                Good morning, Ava
              </p>
              <p className='text-muted-foreground mt-0.5 text-[13px]'>3 meetings today · 2 sets of minutes ready</p>
            </div>
            <AskBar />
          </div>

          <div className='mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12'>
            <section aria-label='Live meeting' className={cn(card, 'lg:col-span-7')}>
              <div className='flex items-center gap-3'>
                <span
                  className={cn(
                    MONO,
                    'bg-primary/15 text-primary flex items-center gap-2 rounded-full px-2.5 py-1 text-[11px] tracking-[0.08em] uppercase'
                  )}
                >
                  <span className='bg-primary size-1.5 rounded-full shadow-[0_0_0_3px_rgb(255_77_148/0.22)]' />
                  Live
                </span>
                <span className='text-foreground truncate text-[15px] font-medium'>Weekly product sync</span>
                <span className={cn(MONO, 'text-muted-foreground ml-auto text-[12.5px] tabular-nums')}>
                  {formatClock(line)}
                </span>
                {!isReduced && (
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    aria-label={isPaused ? 'Play the meeting' : 'Pause the meeting'}
                    aria-pressed={isPaused}
                    onClick={() => setIsPaused(paused => !paused)}
                    className={cn(
                      BUTTON_BASE,
                      'text-muted-foreground hover:text-foreground -my-1.5 size-10 shrink-0 rounded-[10px] transition-colors duration-150 hover:bg-(color:--mm-tint)/7',
                      'leading-[1.5]'
                    )}
                  >
                    {isPaused ? (
                      <PlayGlyph className='size-3.5 fill-current' />
                    ) : (
                      <PauseGlyph className='size-3.5 fill-current' />
                    )}
                  </Button>
                )}
                <span className='hidden sm:flex'>
                  {SPEAKERS.map((speaker, i) => (
                    <span
                      key={speaker.name}
                      style={{ background: speaker.tint }}
                      className={cn('border-card size-6 rounded-full border-2', i > 0 && '-ml-2')}
                    />
                  ))}
                </span>
              </div>

              <div aria-hidden className='mt-3 flex h-7 items-center justify-between'>
                {WAVE.map((bar, i) => (
                  <span
                    key={i}
                    style={{ height: `${bar.height}%`, animationDelay: `${-bar.delay}s` }}
                    className='w-[3px] origin-center animate-[mm-talk_1.1s_ease-in-out_infinite] rounded-full bg-[linear-gradient(180deg,#ff8fbd,var(--primary))] opacity-85 group-data-[active=false]/hero:[animation-play-state:paused] group-data-[active=false]/win:[animation-play-state:paused] motion-reduce:animate-none'
                  />
                ))}
              </div>

              <div className='mt-3 h-[208px] overflow-hidden [mask-image:linear-gradient(0deg,transparent_0,#000_38%)]'>
                <ol
                  key={line}
                  className='flex h-full animate-[mm-push_0.55s_cubic-bezier(0.22,1,0.36,1)_both] flex-col motion-reduce:animate-none'
                >
                  {visible.map((item, i) => {
                    const speaker = SPEAKERS[item.speaker]

                    return (
                      <li
                        key={`${line}-${i}`}
                        className={cn(
                          'flex h-[52px] shrink-0 items-center gap-3',
                          i === 0 &&
                            !isReduced &&
                            'animate-[mm-fade-down_0.55s_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none'
                        )}
                      >
                        <span
                          style={{ background: speaker.tint }}
                          className='grid size-7 shrink-0 place-items-center rounded-full text-[11px] font-semibold text-[#140d11]'
                        >
                          {speaker.name[0]}
                        </span>
                        <span className='min-w-0'>
                          <span className='text-muted-foreground block text-[11.5px]'>{speaker.name}</span>
                          <span className='text-foreground block truncate text-[14px]'>{item.text}</span>
                        </span>
                      </li>
                    )
                  })}
                </ol>
              </div>
            </section>

            <div className='flex flex-col gap-4 lg:col-span-5'>
              <section aria-label='Minutes' className={card}>
                <div className='flex items-center gap-2'>
                  <SparklesGlyph className='text-primary size-4' />
                  <span className='text-foreground text-[14px] font-medium'>Minutes</span>
                  <span className={cn(MONO, 'text-muted-foreground ml-auto text-[11px] tracking-[0.06em] uppercase')}>
                    Writing
                  </span>
                </div>
                <ul className='mt-3.5 flex min-h-[96px] flex-col gap-2'>
                  {summary.map((item, i) => (
                    <li
                      key={item.text}
                      className={cn(FADE_IN, 'text-foreground/90 flex gap-2.5 text-[13.5px] leading-[1.45]')}
                    >
                      <span className='bg-primary mt-[7px] size-1 shrink-0 rounded-full' />
                      <span>
                        {item.text}
                        {i === summary.length - 1 && !isReduced && <span className={CARET} />}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <section aria-label='Decisions and owners' className={cn(card, 'hidden sm:block')}>
                <div className='flex items-center justify-between'>
                  <span className='text-foreground text-[14px] font-medium'>Decisions &amp; owners</span>
                  <span className={cn(MONO, 'text-muted-foreground text-[11px] tracking-[0.06em] uppercase')}>
                    Sent to Slack
                  </span>
                </div>
                <ul className='mt-3 flex flex-col'>
                  {ACTIONS.map(item => {
                    const isDone = ticked[item.text] ?? item.after <= line

                    return (
                      <li key={item.text} className={cn('border-t first:border-t-0', HAIRLINE)}>
                        <button
                          type='button'
                          aria-pressed={isDone}
                          onClick={handleTick(item.text, isDone)}
                          className={cn(
                            FOCUS,
                            '-mx-2 flex w-[calc(100%+16px)] items-center gap-3 rounded-[8px] px-2 py-2.5 text-left transition-colors hover:bg-(color:--mm-tint)/4'
                          )}
                        >
                          <span
                            className={cn(
                              'grid size-[18px] shrink-0 place-items-center rounded-[6px] transition-colors duration-300',
                              isDone ? 'bg-primary text-white' : 'border border-(color:--mm-tint)/20'
                            )}
                          >
                            {isDone && (
                              <CheckGlyph className='size-3 animate-[mm-pop_0.35s_cubic-bezier(0.3,1.6,0.5,1)_both] motion-reduce:animate-none' />
                            )}
                          </span>
                          <span className='text-foreground/90 min-w-0 flex-1 truncate text-[13.5px]'>{item.text}</span>
                          <span className='text-muted-foreground shrink-0 text-[12px]'>
                            {item.owner} · {item.due}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AppWindow
