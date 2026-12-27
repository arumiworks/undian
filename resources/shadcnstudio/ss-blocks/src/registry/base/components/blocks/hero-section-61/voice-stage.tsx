'use client'

// React Imports
import { lazy, Suspense, useEffect, useRef, useSyncExternalStore } from 'react'
import type { ComponentProps, RefObject } from 'react'

// Third-party Imports
import { AnimatePresence, motion } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { Button } from '@/components/ui/button'
import { MicGlyph, SquareGlyph } from '@/components/shadcn-studio/blocks/hero-section-61/icons'
import VoiceWaves from '@/components/shadcn-studio/blocks/hero-section-61/voice-waves'

// Data Imports
import {
  EASE,
  FOCUS,
  MONO,
  ORB,
  SCENARIO_EVENT,
  STATUS,
  USE_CASES
} from '@/components/shadcn-studio/blocks/hero-section-61/data'
import type { CssVarsType, VoicePhase } from '@/components/shadcn-studio/blocks/hero-section-61/data'

// Hook Imports
import { useReducedMotion, useVoiceSession } from '@/components/shadcn-studio/blocks/hero-section-61/hooks'

const LazyVoiceRobotScene = lazy(() => import('@/components/shadcn-studio/blocks/hero-section-61/voice-robot-scene'))

const subscribe = () => () => {}

const VoiceRobotScene = (props: ComponentProps<typeof LazyVoiceRobotScene>) => {
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )

  return isClient ? (
    <Suspense fallback={null}>
      <LazyVoiceRobotScene {...props} />
    </Suspense>
  ) : null
}

const RIPPLE = 'absolute inset-0 rounded-full border border-[rgb(79_134_247/0.55)]'

const VoiceOrb = ({
  phase,
  label,
  energyRef,
  onToggle
}: {
  phase: VoicePhase
  label: string
  energyRef: RefObject<number>
  onToggle: () => void
}) => {
  const reduceMotion = useReducedMotion()

  const talking = phase === 'listening' || phase === 'speaking'
  const active = phase !== 'idle'

  return (
    <motion.button
      type='button'
      data-sn-orb
      onClick={onToggle}
      aria-label={label}
      aria-pressed={active}
      data-phase={phase}
      style={{ '--sn-glow': ORB.glow } as CssVarsType}
      whileTap={reduceMotion ? undefined : { scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className='group/orb focus-visible:outline-primary relative z-1 grid size-(--sn-orb) cursor-pointer place-items-center rounded-full outline-none [perspective:700px] focus-visible:outline-2 focus-visible:outline-offset-3'
    >
      {talking && !reduceMotion && (
        <span aria-hidden className='pointer-events-none absolute inset-0'>
          <span className={cn(RIPPLE, 'animate-[sn-ripple_2.4s_cubic-bezier(0.22,1,0.36,1)_infinite]')} />
          <span className={cn(RIPPLE, 'animate-[sn-ripple_2.4s_cubic-bezier(0.22,1,0.36,1)_0.8s_infinite]')} />
          <span className={cn(RIPPLE, 'animate-[sn-ripple_2.4s_cubic-bezier(0.22,1,0.36,1)_1.6s_infinite]')} />
        </span>
      )}

      <span
        aria-hidden
        className='pointer-events-none absolute -inset-[26%] rounded-full bg-[radial-gradient(circle,rgb(79_134_247/0.5),rgb(156_195_253/0.12)_45%,transparent_68%)] opacity-[calc((0.4+var(--sn-energy)*var(--sn-glow,0.85))*0.22)] blur-[14px] transition-opacity duration-200 ease-linear dark:opacity-[calc(var(--sn-energy)*var(--sn-glow,0.85)*0.5)]'
      />
      <span
        aria-hidden
        className='absolute inset-0 animate-[sn-spin_14s_linear_infinite] rounded-full bg-[conic-gradient(from_0deg,transparent,#4f86f7_20%,transparent_45%,transparent_60%,#9cc3fd_82%,transparent)] [mask-image:radial-gradient(farthest-side,transparent_calc(100%_-_1.5px),#000_calc(100%_-_1px))] opacity-55 group-aria-pressed/orb:animate-[sn-spin_4s_linear_infinite] group-aria-pressed/orb:opacity-90 motion-reduce:animate-none'
      />
      <span
        aria-hidden
        className='absolute inset-px rounded-full bg-[radial-gradient(60%_40%_at_35%_15%,rgb(255_255_255/0.95),transparent_70%),radial-gradient(90%_60%_at_50%_100%,rgb(79_134_247/0.05),transparent_70%),linear-gradient(170deg,rgb(255_255_255/0.7),rgb(236_234_246/0.55))] shadow-[inset_0_1px_1px_rgb(255_255_255/1),inset_0_-12px_24px_rgb(90_110_160/0.08),0_0_0_1px_rgb(255_255_255/0.9),0_0_0_2px_rgb(214_224_245/0.7),0_28px_50px_-26px_rgb(20_40_110/0.3)] backdrop-blur-[6px] backdrop-saturate-[120%] transition-shadow duration-300 ease-[ease] group-hover/orb:shadow-[inset_0_1px_1px_rgb(255_255_255/1),inset_0_-12px_24px_rgb(90_110_160/0.1),0_0_0_1px_rgb(255_255_255/0.95),0_0_0_2px_rgb(190_208_245/0.85),0_32px_56px_-26px_rgb(20_40_110/0.36)] dark:bg-none dark:shadow-[inset_0_1px_1px_rgb(255_255_255/0.08),0_0_0_1px_rgb(255_255_255/0.06),0_0_0_2px_rgb(79_134_247/0.2),0_28px_50px_-26px_rgb(0_0_0/0.6)] dark:group-hover/orb:shadow-[inset_0_1px_1px_rgb(255_255_255/0.12),0_0_0_1px_rgb(255_255_255/0.1),0_0_0_2px_rgb(79_134_247/0.32),0_32px_56px_-26px_rgb(0_0_0/0.65)]'
      />

      <span aria-hidden className='pointer-events-none absolute -inset-[18%]'>
        <VoiceRobotScene phase={phase} energyRef={energyRef} reduceMotion={reduceMotion} />
      </span>
    </motion.button>
  )
}

const VoiceStage = () => {
  const energyRef = useRef(0)
  const stageRef = useRef<HTMLDivElement>(null)
  const startRef = useRef<(id: string) => void>(() => undefined)

  const reduceMotion = useReducedMotion()
  const { phase, useCase, caption, typed, analyserRef, start, stop, toggle } = useVoiceSession()

  const active = phase !== 'idle'
  const speakerName = caption?.speaker === 'agent' ? useCase.agent : 'You'

  useEffect(() => {
    startRef.current = id => start(id)
  })

  useEffect(() => {
    const handleScenario = (event: Event) => {
      const id = (event as CustomEvent<string>).detail

      stageRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' })
      startRef.current(id)
    }

    window.addEventListener(SCENARIO_EVENT, handleScenario)

    return () => window.removeEventListener(SCENARIO_EVENT, handleScenario)
  }, [reduceMotion])

  useEffect(() => {
    if (!active) return

    const handleKey = (event: KeyboardEvent) => event.key === 'Escape' && stop()

    document.addEventListener('keydown', handleKey)

    return () => document.removeEventListener('keydown', handleKey)
  }, [active, stop])

  return (
    <motion.div
      ref={stageRef}
      data-sn-stage
      data-phase={phase}
      initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.25, ease: EASE }}
      className='relative flex w-full flex-col items-center [--sn-energy:0]'
    >
      <div className='relative grid h-(--sn-band) w-full place-items-center'>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[linear-gradient(90deg,transparent,rgb(31_78_240/0.5)_22%,rgb(79_134_247/0.8)_50%,rgb(156_195_253/0.5)_78%,transparent)] [mask-image:linear-gradient(90deg,#000_calc(50%_-_var(--sn-orb)*0.42),transparent_calc(50%_-_var(--sn-orb)*0.3),transparent_calc(50%_+_var(--sn-orb)*0.3),#000_calc(50%_+_var(--sn-orb)*0.42))] opacity-[calc(0.35+var(--sn-energy)*0.65)] before:absolute before:inset-x-[15%] before:-inset-y-6 before:rounded-full before:bg-[radial-gradient(50%_50%_at_50%_50%,rgb(79_134_247/0.06),transparent_70%)] before:blur-[12px] before:content-['']"
        />
        <VoiceWaves phase={phase} analyserRef={analyserRef} energyRef={energyRef} />
        <VoiceOrb
          phase={phase}
          label={active ? 'End conversation' : STATUS.idle}
          energyRef={energyRef}
          onToggle={toggle}
        />
      </div>

      <div className='relative z-10 -mt-2 flex flex-col items-center px-4 text-center sm:-mt-4'>
        <p
          aria-live='polite'
          className={cn(
            MONO,
            'border-border bg-card/70 text-foreground flex h-9 items-center gap-2 rounded-full border px-3.5 text-[11px] tracking-[0.14em] uppercase backdrop-blur-md sm:text-xs'
          )}
        >
          <span
            className={cn(
              'size-1.5 rounded-full bg-(--sn-mute)',
              active &&
                'bg-primary animate-[sn-pulse_1.4s_ease-out_infinite] shadow-[0_0_0_0_rgb(43_92_242/0.5)] motion-reduce:animate-none'
            )}
          />
          {STATUS[phase]}
          {active ? (
            <SquareGlyph className='text-muted-foreground size-3 fill-current' />
          ) : (
            <MicGlyph className='text-primary size-3.5 dark:text-(--sn-end)' />
          )}
        </p>

        <div className='mt-3 min-h-[3.5rem] w-full max-w-[34rem] sm:min-h-[3.25rem]'>
          <AnimatePresence mode='wait'>
            {caption && (
              <motion.p
                key={`${caption.speaker}-${caption.text}`}
                initial={{ opacity: 0, y: reduceMotion ? 0 : 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
                transition={{ duration: 0.3, ease: EASE }}
                className='text-foreground text-[15px] leading-relaxed text-balance sm:text-base'
              >
                <span
                  className={cn(
                    MONO,
                    'mr-2 text-[11px] tracking-[0.14em] uppercase',
                    caption.speaker === 'agent' ? 'text-primary dark:text-(--sn-end)' : 'text-muted-foreground'
                  )}
                >
                  {speakerName}
                </span>
                {caption.live ? (
                  <span className='text-muted-foreground'>
                    Go ahead, say anything. The waves are following your voice.
                  </span>
                ) : (
                  <>
                    {caption.text.slice(0, typed)}
                    {typed < caption.text.length && (
                      <span
                        aria-hidden
                        className='bg-primary ml-0.5 inline-block h-[1em] w-0.5 animate-[sn-caret_0.9s_steps(1)_infinite] align-[-0.15em] motion-reduce:animate-none'
                      />
                    )}
                  </>
                )}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className='mt-3 flex flex-col items-center gap-3'>
          <span className={cn(MONO, 'text-[10px] tracking-[0.18em] text-(--sn-mute) uppercase')}>Try a scenario</span>
          <ul className='flex flex-wrap justify-center gap-2'>
            {USE_CASES.map(item => {
              const selected = item.id === useCase.id

              return (
                <li key={item.id}>
                  <Button
                    type='button'
                    variant='ghost'
                    aria-pressed={selected}
                    onClick={() => start(item.id)}
                    className={cn(
                      FOCUS,
                      'border-border bg-card/70 text-muted-foreground hover:bg-card/70 hover:text-foreground h-11 gap-0 rounded-full border px-4! text-[13px] leading-[1.5] font-normal transition-colors duration-200 ease-[ease] hover:border-[color-mix(in_srgb,var(--primary)_30%,var(--border))] active:not-aria-[haspopup]:translate-y-0 sm:h-10',
                      selected &&
                        'bg-primary/8 text-foreground hover:bg-primary/8 border-[color-mix(in_srgb,var(--primary)_45%,transparent)] shadow-[inset_0_0_14px_rgb(43_92_242/0.08)] hover:border-[color-mix(in_srgb,var(--primary)_45%,transparent)]'
                    )}
                  >
                    {item.label}
                  </Button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </motion.div>
  )
}

export default VoiceStage
