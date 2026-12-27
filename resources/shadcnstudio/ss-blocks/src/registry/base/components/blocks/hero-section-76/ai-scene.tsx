'use client'

import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent } from 'react'

import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

import {
  APP,
  CHAPTERS,
  HOME,
  INTRO,
  PAGE_MAX_SCROLL,
  SCENE,
  SCREEN,
  STORY,
  VERDICT_ICON,
  buttonClass,
  useActive,
  useReducedMotion
} from '@/components/shadcn-studio/blocks/hero-section-76/data'
import type { BeatType } from '@/components/shadcn-studio/blocks/hero-section-76/data'
import { FundraCursor, FundraIcon, Wordmark } from '@/components/shadcn-studio/blocks/hero-section-76/icons'
import PhoneScreen from '@/components/shadcn-studio/blocks/hero-section-76/phone-screen'

// Stage px; on wide screens the stage runs off the panel, so the phone is cut just under its third transaction
const STAGE = { width: 700, height: 630 }
const PHONE = { left: 215, top: 30, width: 270, height: 560 }
const ORB = { x: 160, y: 340, size: 60 }
const NOTES = { left: 478, top: 36 }

const STEPS = [
  ...INTRO.map(step => ({ caption: step.caption, ms: step.ms })),
  ...STORY.map(beat => ({ caption: beat.caption, ms: beat.ms ?? SCENE.beatMs }))
]

const OPEN_AT = 1
const ALLOW_AT = 2
const LINK_AT = 3
const WAKE_AT = 4
const BEATS_AT = INTRO.length

// Where a checked row comes to rest on the screen once the page has scrolled to it
const ROW_FOCUS = 200

const chapterOf = (step: number) => {
  let chapter = -1

  CHAPTERS.forEach(({ from }, index) => {
    if (step >= from) chapter = index
  })

  return chapter
}

const clampScroll = (value: number) => Math.min(PAGE_MAX_SCROLL, Math.max(0, value))

const scrollFor = (beat: BeatType | null) => {
  if (!beat || beat.isCard) return 0

  return clampScroll(
    beat.row === null ? SCREEN.list.y - ROW_FOCUS : SCREEN.list.y + beat.row * SCREEN.list.rowHeight - ROW_FOCUS
  )
}

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

// A button with `done` is tapped by the AI a beat later and turns into that
const NotifyCard = ({ beat }: { beat: BeatType }) => (
  <Card className='fd-note w-[16.5rem] gap-0 overflow-visible rounded-[20px] p-3.5 text-left text-base leading-[1.5] ring-0'>
    <div className='flex items-center justify-between'>
      <span className='flex items-center gap-1.5 text-[0.62rem] font-bold tracking-[0.06em] text-(--fd-grey) uppercase'>
        <span className='fd-note-app flex size-4 items-center justify-center rounded-[5px]'>
          <Wordmark name={APP.name} className='text-[7px]' />
        </span>
        {APP.agentName}
      </span>
      <span className='text-[0.62rem] font-semibold text-(--fd-grey)'>now</span>
    </div>

    <div className='mt-2.5 flex items-start gap-2.5'>
      <span
        className={cn('flex size-8 shrink-0 items-center justify-center rounded-[10px]', `fd-verdict-${beat.verdict}`)}
      >
        <FundraIcon name={VERDICT_ICON[beat.verdict]} className='size-4' strokeWidth={2.2} />
      </span>
      <span className='min-w-0'>
        <span className='block text-[0.84rem] leading-snug font-bold text-(--fd-ink)'>{beat.title}</span>
        <span className='mt-0.5 block text-[0.72rem] leading-snug text-(--fd-soft)'>{beat.body}</span>
      </span>
    </div>

    {beat.progress !== undefined && (
      <span className='fd-goal mt-3 block h-1.5 overflow-hidden rounded-full'>
        <span
          className='fd-goal-fill block h-full origin-left rounded-full'
          style={{ transform: `scaleX(${beat.progress})` }}
        />
      </span>
    )}

    {beat.action && (
      <span className='relative mt-3 grid w-fit'>
        <span
          className={cn(
            'fd-note-action rounded-full px-3 py-1.5 text-[0.7rem] font-bold [grid-area:1/1]',
            beat.done && 'fd-note-action-tapped'
          )}
        >
          {beat.action}
        </span>
        {beat.done && (
          <>
            <span className='fd-note-done inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[0.7rem] font-bold [grid-area:1/1]'>
              <FundraIcon name='check' className='size-3' strokeWidth={3} />
              {beat.done}
            </span>

            <span aria-hidden className='fd-cursor fd-cursor-pay pointer-events-none absolute top-1/2 left-1/2 z-[2]'>
              <span className='fd-click-ripple absolute -top-3 -left-3 size-6 rounded-full' />
              <FundraCursor className='relative h-[24px] w-[17px]' />
            </span>
          </>
        )}
      </span>
    )}
  </Card>
)

type AiSceneProps = {
  // 0 the phone lies back alone, 1 it stands up, 2 it is upright and the story plays
  stage: 0 | 1 | 2
}

const AiScene = ({ stage }: AiSceneProps) => {
  // The first time round the app is already launching on load, so the story starts with it open
  const [story, setStory] = useState({ step: OPEN_AT, loop: 0 })

  // The root has no height on wide screens, so the stage is what is watched for being on screen
  const stageRef = useRef<HTMLDivElement>(null)
  const rigRef = useRef<HTMLDivElement>(null)
  const rectRef = useRef<DOMRect | null>(null)

  const isActive = useActive(stageRef)
  const isReducedMotion = useReducedMotion()

  useEffect(() => {
    if (!isActive || isReducedMotion || stage < 2) return

    const timer = setTimeout(
      () =>
        setStory(current =>
          current.step + 1 < STEPS.length ? { ...current, step: current.step + 1 } : { step: 0, loop: current.loop + 1 }
        ),
      STEPS[story.step].ms
    )

    return () => clearTimeout(timer)
  }, [story, isActive, isReducedMotion, stage])

  // Going back counts as a new loop, so everything resets
  const goTo = (step: number) => {
    setStory(current => ({ step, loop: step <= current.step ? current.loop + 1 : current.loop }))
  }

  const tilt = (x: number, y: number) => {
    if (rigRef.current) {
      rigRef.current.style.transform = `rotateX(${-y * SCENE.parallax}deg) rotateY(${x * SCENE.parallax}deg)`
    }
  }

  const handlePointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    rectRef.current = event.currentTarget.getBoundingClientRect()
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = rectRef.current

    if (!rect || event.pointerType !== 'mouse') return

    tilt((event.clientX - rect.left) / rect.width - 0.5, (event.clientY - rect.top) / rect.height - 0.5)
  }

  // Under reduced motion the story rests on the bill being paid, unless a step is chosen
  const step = isReducedMotion && story.loop === 0 && story.step === OPEN_AT ? BEATS_AT + 2 : story.step
  const { loop } = story
  const isReady = stage === 2
  const isOpen = step >= OPEN_AT
  const isAwake = step >= WAKE_AT
  const beatIndex = step - BEATS_AT
  const beat = beatIndex >= 0 ? STORY[beatIndex] : null
  const chapter = chapterOf(step)

  const balance = STORY.slice(0, Math.max(0, beatIndex + 1)).reduce(
    (total, item) => total - (item.spend ?? 0),
    APP.startBalance
  )

  const doneRows = STORY.slice(0, Math.max(0, beatIndex)).flatMap(item => (item.row === null ? [] : [item.row]))

  // The previous notification lifts away as this one flies out
  const prevIndex = isReady && beatIndex > 0 ? beatIndex - 1 : null

  return (
    <div data-active={isActive} className='relative mx-auto flex flex-col items-center lg:static'>
      <div
        ref={stageRef}
        className='fd-scene-wrap relative lg:absolute lg:bottom-0 lg:left-1/2 lg:-translate-x-1/2'
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => tilt(0, 0)}
      >
        <div className='fd-scene absolute top-0 left-1/2' style={{ width: STAGE.width, height: STAGE.height }}>
          <div className={cn('fd-scene-enter fd-3d absolute inset-0', stage === 0 && 'fd-pose-lying')}>
            <div
              ref={rigRef}
              className='fd-rig absolute inset-0'
              style={{
                transform: 'rotateX(0deg) rotateY(0deg)',
                transformOrigin: `${PHONE.left + PHONE.width / 2}px 50%`
              }}
            >
              <span
                aria-hidden
                className='fd-floor absolute rounded-[50%]'
                style={{
                  left: PHONE.left - 30,
                  top: PHONE.top + PHONE.height - 30,
                  width: PHONE.width + 60,
                  height: 70
                }}
              />

              <div
                className='fd-3d absolute'
                style={{ left: PHONE.left, top: PHONE.top, width: PHONE.width, height: PHONE.height }}
              >
                <span aria-hidden className='fd-phone-side absolute inset-0 rounded-[44px]' />

                <span
                  aria-hidden
                  className='fd-phone-button absolute top-[104px] -left-[3px] h-[26px] w-[4px] rounded-l-[2px]'
                />
                <span
                  aria-hidden
                  className='fd-phone-button absolute top-[148px] -left-[3px] h-[46px] w-[4px] rounded-l-[2px]'
                />
                <span
                  aria-hidden
                  className='fd-phone-button absolute top-[204px] -left-[3px] h-[46px] w-[4px] rounded-l-[2px]'
                />
                <span
                  aria-hidden
                  className='fd-phone-button absolute top-[168px] -right-[3px] h-[72px] w-[4px] rounded-r-[2px]'
                />
                <div className='fd-phone absolute inset-0 rounded-[44px]'>
                  <PhoneScreen
                    loop={loop}
                    isSplash={!isReady}
                    isOpen={isOpen}
                    isScanned={step >= BEATS_AT}
                    permission={step === ALLOW_AT ? 'ask' : step === LINK_AT ? 'leave' : null}
                    linking={step === LINK_AT ? 'ask' : step === WAKE_AT ? 'leave' : null}
                    onLink={() => goTo(LINK_AT)}
                    focusRow={beat?.row ?? null}
                    doneRows={doneRows}
                    balance={money.format(balance).replace('$', '')}
                    scroll={scrollFor(beat)}
                    onOpen={() => goTo(OPEN_AT)}
                  />
                </div>
              </div>

              {prevIndex !== null && (
                <div
                  key={`note-${loop}-${prevIndex}`}
                  className='fd-note-slot fd-note-leave fd-3d absolute'
                  style={{ left: NOTES.left, top: NOTES.top }}
                >
                  <NotifyCard beat={STORY[prevIndex]} />
                </div>
              )}
              {isReady && beat && (
                <div
                  key={`note-${loop}-${beatIndex}`}
                  className='fd-note-slot fd-note-fly fd-3d absolute'
                  style={{ left: NOTES.left, top: NOTES.top }}
                >
                  <NotifyCard beat={beat} />
                </div>
              )}

              {isReady && (
                <div
                  className='fd-orb-anchor fd-3d absolute'
                  style={{ left: ORB.x - ORB.size / 2, top: ORB.y - ORB.size / 2, width: ORB.size, height: ORB.size }}
                >
                  <span className={cn('fd-orb-in fd-3d absolute inset-0', !isAwake && 'fd-orb-asleep')}>
                    <span
                      key={`pulse-${loop}-${step}`}
                      aria-hidden
                      className='fd-orb-pulse absolute inset-0 rounded-full'
                    />
                    <span className='fd-orb absolute inset-0 flex items-center justify-center rounded-full'>
                      <FundraIcon name='sparkles' className='size-5' strokeWidth={2.2} />
                    </span>
                  </span>
                  {!isAwake && (
                    <span
                      aria-hidden
                      className='fd-zzz absolute -top-3 -right-2 text-[0.85rem] font-extrabold text-(--fd-grey)'
                    >
                      z<span className='text-[0.65rem]'>z</span>
                    </span>
                  )}

                  <div
                    className='fd-speech fd-speech-place absolute w-[12.5rem] rounded-[18px] p-3.5'
                    style={
                      {
                        '--fd-speech-left': `${-ORB.x + ORB.size / 2 + 8}px`,
                        '--fd-tail-left': `${ORB.x - 22}px`
                      } as CSSProperties
                    }
                  >
                    <span aria-hidden className='fd-speech-tail absolute size-3.5 rotate-45' />
                    <span className='relative flex items-center justify-between gap-2'>
                      <span className='text-[0.74rem] font-extrabold text-(--fd-ink)'>
                        {APP.agentName}
                        <span className='fd-bot-tag ml-1.5 rounded-[5px] px-1 py-px align-[1px] text-[0.54rem] font-extrabold tracking-[0.06em] uppercase'>
                          Bot
                        </span>
                      </span>
                      <span className={cn('fd-bot-state size-2 rounded-full', isAwake && 'fd-bot-state-on')} />
                    </span>

                    {/* A moment of typing first, so it reads like the bot is talking */}
                    <span key={`${loop}-${step}`} className='relative mt-1.5 grid' aria-live='polite'>
                      <span aria-hidden className='fd-typing flex items-center gap-1 py-1.5 [grid-area:1/1]'>
                        <span className='fd-typing-dot size-1.5 rounded-full' />
                        <span className='fd-typing-dot size-1.5 rounded-full' />
                        <span className='fd-typing-dot size-1.5 rounded-full' />
                      </span>
                      <span className='fd-said text-[0.82rem] leading-snug font-semibold text-(--fd-soft) [grid-area:1/1]'>
                        {STEPS[step].caption}
                      </span>
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {isReady && (
        <ol
          className='fd-pager fd-enter relative z-30 mt-1 flex items-center gap-1 rounded-full p-1.5 lg:absolute lg:bottom-[7%] lg:left-0 lg:mt-0'
          style={{ '--fd-enter-delay': '0.7s' } as CSSProperties}
        >
          {CHAPTERS.map((item, index) => {
            const isNow = index === chapter

            return (
              <li key={item.label}>
                <Button
                  variant='ghost'
                  size='sm'
                  type='button'
                  onClick={() => goTo(item.from)}
                  aria-label={`${HOME.stepLabel} ${index + 1}: ${item.label}`}
                  aria-current={isNow ? 'step' : undefined}
                  title={item.label}
                  className={buttonClass(
                    'fd-step relative flex h-7 cursor-pointer items-center justify-center overflow-hidden rounded-full text-[0.72rem] font-bold whitespace-nowrap tabular-nums',
                    isNow ? 'fd-step-current px-3.5' : 'w-7',
                    index < chapter && 'fd-step-past'
                  )}
                >
                  {isNow && (
                    <span
                      key={`${loop}-${step}`}
                      aria-hidden
                      className='fd-step-now absolute inset-0 origin-left'
                      style={{ animationDuration: `${STEPS[step].ms}ms` }}
                    />
                  )}
                  <span className='relative'>{isNow ? `${index + 1} · ${item.label}` : index + 1}</span>
                </Button>
              </li>
            )
          })}
        </ol>
      )}

      {beat && (
        <p className='sr-only' aria-live='polite'>
          {`${APP.agentName}: ${beat.title}. ${beat.body}`}
        </p>
      )}
    </div>
  )
}

export default AiScene
