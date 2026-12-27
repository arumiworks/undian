'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { ComponentType, CSSProperties, PointerEvent, ReactNode, SVGAttributes } from 'react'

// Third-party Imports
import { AnimatePresence, MotionConfig, motion, useMotionValueEvent, useSpring } from 'motion/react'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { CertificateCard, CredentialDialog, StatsCard } from '@/registry/radix/components/blocks/hero-section-55/cards'
import HeadlineToggle from '@/registry/radix/components/blocks/hero-section-55/headline-toggle'
import ProvablyAdobeLogo from '@/assets/svg/provably-adobe-logo'
import ProvablyArc from '@/assets/svg/provably-arc'
import ProvablyAwsLogo from '@/assets/svg/provably-aws-logo'
import ProvablyGoogleLogo from '@/assets/svg/provably-google-logo'
import ProvablyIbmLogo from '@/assets/svg/provably-ibm-logo'
import ProvablyMicrosoftLogo from '@/assets/svg/provably-microsoft-logo'
import ProvablySpotifyLogo from '@/assets/svg/provably-spotify-logo'
import ProvablyWaxSeal from '@/assets/svg/provably-wax-seal'

// Context Imports
import {
  VerificationProvider,
  useReady,
  useVerification,
  useWaveReach
} from '@/registry/radix/components/blocks/hero-section-55/verification'
import type { CertificateType, CredentialType } from '@/registry/radix/components/blocks/hero-section-55/verification'
import type { HeadlineType } from '@/registry/radix/components/blocks/hero-section-55/headline-toggle'

const CONTAINER = 'mx-auto w-full max-w-[1280px] px-4 sm:px-6'

const SANS = 'font-[family-name:"Plus_Jakarta_Sans","Pv_Sans_Fallback",ui-sans-serif,system-ui,sans-serif]'

const HALO =
  'pointer-events-none absolute -z-10 top-[-36px] bottom-[-28px] left-1/2 w-full -translate-x-1/2 bg-white [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,#000_18%,#000_82%,transparent),linear-gradient(to_bottom,transparent,#000_16%,#000_84%,transparent)] lg:top-[calc(-44*var(--pv-u))] lg:bottom-[calc(-34*var(--pv-u))] lg:w-[calc(980*var(--pv-u))]'

const FLOAT_CLASS =
  'lg:pointer-events-auto lg:absolute lg:top-[calc(var(--y)*var(--pv-u))] lg:left-[calc(50%+var(--x)*var(--pv-u))]'

const ENTRANCE = { grid: 0.35, decor: 0.65, trust: 0.85 }

const FLOAT = {
  arcLeft: { x: -357, y: 112 },
  arcRight: { x: 344, y: 262 }
} as const

// Loaded with a <link> React hoists into <head>: a CSS @import in globals.css would land after Tailwind's expanded
// rules, where @import is invalid
const FONTS_URL = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400..800&display=swap'

// Arial resized to Plus Jakarta Sans's metrics, so text keeps its size and wrapping when the real font swaps in. A
// <style> rather than registry CSS, which can't hold several @font-face rules
const FALLBACK_FACES = `
@font-face { font-family: 'Pv Sans Fallback'; src: local('Arial'); font-weight: 400 500; size-adjust: 105.82%; ascent-override: 98.28%; descent-override: 20.79%; line-gap-override: 0%; }
@font-face { font-family: 'Pv Sans Fallback'; src: local('Arial Bold'), local('Arial-BoldMT'); font-weight: 600 800; size-adjust: 101.59%; ascent-override: 102.37%; descent-override: 21.65%; line-gap-override: 0%; }
`

const KEYFRAMES = `
@property --pv-grid-step{syntax:'<length>';inherits:false;initial-value:116px}
@keyframes pv-pulse{0%{transform:translateY(-100%)}62%,100%{transform:translateY(var(--pv-pulse-travel))}}
`

const GRID_MASK =
  '[mask-image:linear-gradient(to_bottom,transparent_0,transparent_84px,#000_180px,#000_90%,transparent)]'

const PULSES = {
  share: 1,
  length: 64,
  minDuration: 6,
  maxDuration: 11,
  startAfter: 1.6,
  opacity: 0.9
}

// The hero plays itself while left alone; any hands-on use takes over

const STATUS_BADGE = {
  off: 'READY TO VERIFY',
  on: 'OFFICIALLY VERIFIED',
  tail: 'TRUSTED CREDENTIALS',

  // Degrees the wax seal sits rotated
  stampTilt: -6,
  hint: 'Inspect seal',
  back: {
    title: 'Digital Verification',
    text: 'Credentials can be checked for authenticity and shared with confidence.',
    action: 'Back'
  }
}

const TRUST = {
  label: 'Trusted by leading organizations',
  logos: ['google', 'microsoft', 'ibm', 'aws', 'spotify', 'adobe'] as const
}

// Floating pieces, in design px from the panel's centre line (x) and from the top of the eyebrow (y)

type PulseType = { x: number; duration: number; delay: number; tone: string }

const TONES = ['bg-(--pv-blue)', 'bg-primary', 'bg-(--pv-purple)', 'bg-primary', 'bg-(--pv-orchid)']

const random = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453

  return value - Math.floor(value)
}

const GridLines = () => {
  const [lines, setLines] = useState<number[]>([])
  const [pulses, setPulses] = useState<PulseType[]>([])

  const gridRef = useRef<HTMLDivElement>(null)
  const glintsRef = useRef<HTMLDivElement>(null)
  const pulsesRef = useRef<HTMLDivElement>(null)
  const geometry = useRef({ lines: [] as number[], step: 116 })

  const { rootRef } = useVerification()
  const ready = useReady()

  useEffect(() => {
    const grid = gridRef.current
    const layer = pulsesRef.current

    if (!grid || !layer) return

    const place = () => {
      const step = parseFloat(getComputedStyle(grid).getPropertyValue('--pv-grid-step')) || 116
      const { width, height } = grid.getBoundingClientRect()
      const centre = width / 2
      const reach = Math.floor(centre / step)
      const xs: number[] = []
      const next: PulseType[] = []

      layer.style.setProperty('--pv-pulse-travel', `${height + PULSES.length}px`)

      for (let i = -reach; i <= reach; i++) {
        const x = centre + i * step

        if (x < 1 || x > width - 1) continue

        xs.push(x)

        if (random(i + 50) > PULSES.share) continue

        next.push({
          x,
          duration: PULSES.minDuration + random(i + 90) * (PULSES.maxDuration - PULSES.minDuration),
          delay: PULSES.startAfter + random(i + 130) * PULSES.maxDuration * 0.7,
          tone: TONES[Math.floor(random(i + 170) * TONES.length)]
        })
      }

      geometry.current = { lines: xs, step }
      setLines(xs)
      setPulses(next)
    }

    const observer = new ResizeObserver(place)

    observer.observe(grid)

    let isOnScreen = true

    const sync = () => {
      layer.dataset.paused = String(!isOnScreen || document.hidden)
    }

    const visibility = new IntersectionObserver(([entry]) => {
      isOnScreen = entry.isIntersecting
      sync()
    })

    visibility.observe(layer)
    document.addEventListener('visibilitychange', sync)

    return () => {
      observer.disconnect()
      visibility.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  useEffect(() => {
    const layer = glintsRef.current
    const panel = layer?.parentElement

    if (!layer || !panel || !rootRef.current) return

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const state = { tx: 0, ty: 0, x: 0, y: 0, level: 0, target: 0, frame: 0, running: false }

    const tick = () => {
      const { lines: xs, step } = geometry.current
      const glints = layer.children

      state.x += (state.tx - state.x) * 0.18
      state.y += (state.ty - state.y) * 0.18
      state.level += (state.target - state.level) * 0.12
      layer.style.setProperty('--pv-gy', `${state.y}px`)

      for (let i = 0; i < glints.length; i++) {
        const glint = glints[i] as HTMLElement
        const strength = Math.max(0, 1 - Math.abs((xs[i] ?? -9999) - state.x) / (step * 0.85))

        glint.style.opacity = (strength * strength * state.level).toFixed(3)
      }

      const settled = Math.abs(state.tx - state.x) < 0.5 && Math.abs(state.target - state.level) < 0.01

      if (settled) {
        state.running = false

        return
      }

      state.frame = requestAnimationFrame(tick)
    }

    const run = () => {
      if (state.running) return

      state.running = true
      state.frame = requestAnimationFrame(tick)
    }

    const handleMove = (event: globalThis.PointerEvent) => {
      if (!finePointer.matches || reduceMotion.matches) return

      const box = panel.getBoundingClientRect()

      state.tx = event.clientX - box.left
      state.ty = event.clientY - box.top

      if (state.level < 0.02) {
        state.x = state.tx
        state.y = state.ty
      }

      state.target = 1
      run()
    }

    const handleLeave = () => {
      state.target = 0
      run()
    }

    panel.addEventListener('pointermove', handleMove, { passive: true })
    panel.addEventListener('pointerleave', handleLeave)

    return () => {
      cancelAnimationFrame(state.frame)
      panel.removeEventListener('pointermove', handleMove)
      panel.removeEventListener('pointerleave', handleLeave)
    }
  }, [rootRef])

  return (
    <>
      <motion.div
        ref={gridRef}
        className={cn(
          'pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,var(--pv-grid-line)_1px,transparent_1px)] [background-size:var(--pv-grid-step)_100%] [background-position:calc(50%_-_var(--pv-grid-step)/2)_0] [--pv-grid-line:var(--border)] [--pv-grid-step:max(72px,calc(116*var(--pv-u)))]',
          GRID_MASK
        )}
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ duration: 0.9, delay: ENTRANCE.grid, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden
      />
      <div
        ref={glintsRef}
        className={cn('pointer-events-none absolute inset-0 [--pv-gy:50%] motion-reduce:hidden', GRID_MASK)}
        aria-hidden
      >
        {lines.map(x => (
          <span
            key={x}
            className='absolute top-0 bottom-0 w-px bg-[linear-gradient(to_bottom,transparent_calc(var(--pv-gy)_-_260px),rgb(112_98_255/0.6)_var(--pv-gy),transparent_calc(var(--pv-gy)_+_260px))] opacity-0'
            style={{ left: x }}
          />
        ))}
      </div>
      <div
        ref={pulsesRef}
        className={cn('pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden', GRID_MASK)}
        aria-hidden
      >
        {pulses.map(pulse => (
          <span
            key={pulse.x}
            className={cn(
              'absolute top-0 -ml-[0.25px] w-[1.5px] -translate-y-full animate-[pv-pulse_var(--pv-pulse-duration)_linear_var(--pv-pulse-delay)_infinite] rounded-full [[data-paused=true]_&]:[animation-play-state:paused]!',
              pulse.tone
            )}
            style={
              {
                left: pulse.x,
                height: PULSES.length,
                opacity: PULSES.opacity,
                '--pv-pulse-duration': `${pulse.duration.toFixed(2)}s`,
                '--pv-pulse-delay': `${pulse.delay.toFixed(2)}s`
              } as CSSProperties
            }
          />
        ))}
      </div>
    </>
  )
}

const LIGHT_REST = { x: 34, y: 22 }

const STAMP_REST = `scale(1, 1) rotate(${STATUS_BADGE.stampTilt}deg)`

const STAMP_FRAMES = [
  STAMP_REST,
  `scale(1.07, 0.9) rotate(${STATUS_BADGE.stampTilt}deg)`,
  `scale(0.98, 1.03) rotate(${STATUS_BADGE.stampTilt}deg)`,
  STAMP_REST
]

const FLIP = { duration: 0.65, ease: [0.65, 0, 0.35, 1] as const }

const StatusBadge = () => {
  const ready = useReady()
  const [hovered, setHovered] = useState(false)
  const [flipped, setFlipped] = useState(false)

  const badgeRef = useRef<HTMLDivElement>(null)
  const frontRef = useRef<HTMLButtonElement>(null)
  const backRef = useRef<HTMLButtonElement>(null)
  const lightRef = useRef<SVGFEPointLightElement>(null)
  const glowRef = useRef<SVGRadialGradientElement>(null)
  const wasFlipped = useRef(false)

  const reached = useWaveReach(badgeRef)
  const lightX = useSpring(LIGHT_REST.x, { stiffness: 120, damping: 20 })
  const lightY = useSpring(LIGHT_REST.y, { stiffness: 120, damping: 20 })

  useMotionValueEvent(lightX, 'change', value => {
    lightRef.current?.setAttribute('x', `${value}`)
    glowRef.current?.setAttribute('cx', `${18 + (value / 160) * 64}%`)
  })
  useMotionValueEvent(lightY, 'change', value => {
    lightRef.current?.setAttribute('y', `${value}`)
    glowRef.current?.setAttribute('cy', `${18 + (value / 160) * 64}%`)
  })

  const status = reached ? STATUS_BADGE.on : STATUS_BADGE.off
  const lifted = hovered && !flipped

  useEffect(() => {
    if (flipped) backRef.current?.focus({ preventScroll: true })
    else if (wasFlipped.current) frontRef.current?.focus({ preventScroll: true })

    wasFlipped.current = flipped

    if (!flipped) return

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFlipped(false)
    }

    window.addEventListener('keydown', handleKey)

    return () => window.removeEventListener('keydown', handleKey)
  }, [flipped])

  const handleLightMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const box = event.currentTarget.getBoundingClientRect()

    lightX.set(((event.clientX - box.left) / box.width) * 160)
    lightY.set(((event.clientY - box.top) / box.height) * 160)
  }

  const handleLeave = () => {
    setHovered(false)
    lightX.set(LIGHT_REST.x)
    lightY.set(LIGHT_REST.y)
  }

  const handleFlip = () => {
    setHovered(false)
    setFlipped(true)
  }

  const handleBack = () => {
    setFlipped(false)
  }

  return (
    <motion.div
      ref={badgeRef}
      className='absolute bottom-[calc(66*var(--pv-u))] left-[calc(50%+458*var(--pv-u))] z-20 hidden size-[calc(150*var(--pv-uc))] text-[length:calc(10*var(--pv-uc))] lg:block [&>div]:[perspective:700px]'
      initial={{ opacity: 0, transform: 'scale(0.9)' }}
      animate={ready ? { opacity: 1, transform: 'scale(1)' } : { opacity: 0, transform: 'scale(0.9)' }}
      transition={{ duration: 0.6, delay: ENTRANCE.trust + 0.1, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className='absolute inset-0'
        style={{ transformOrigin: '80% 85%' }}
        initial={false}
        animate={{ y: lifted ? -6 : 0, rotate: lifted ? -4 : 0, scale: flipped ? 1.42 : 1 }}
        transition={{
          y: { type: 'spring', stiffness: 260, damping: 20 },
          rotate: { type: 'spring', stiffness: 260, damping: 20 },
          scale: FLIP
        }}
      >
        <motion.span
          className='bg-primary absolute inset-x-[16%] top-[30%] bottom-[2%] rounded-full blur-[14px]'
          initial={false}
          animate={{
            opacity: lifted ? 0.42 : 0.2,
            transform: `translateY(${lifted ? 10 : 4}px) scale(${lifted ? 0.9 : 1})`
          }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          aria-hidden
        />
        <motion.div
          className='absolute inset-0 transform-3d'
          initial={false}
          animate={{ transform: `rotateY(${flipped ? 180 : 0}deg)` }}
          transition={FLIP}
        >
          <button
            ref={frontRef}
            type='button'
            inert={flipped}
            aria-label={`Inspect seal: ${status.toLowerCase()}`}
            aria-expanded={flipped}
            onClick={handleFlip}
            onPointerEnter={event => event.pointerType === 'mouse' && setHovered(true)}
            onPointerMove={handleLightMove}
            onPointerLeave={handleLeave}
            onFocus={event => setHovered(event.currentTarget.matches(':focus-visible'))}
            onBlur={() => setHovered(false)}
            className='focus-visible:outline-foreground absolute inset-0 cursor-pointer rounded-full outline-offset-4 [-webkit-backface-visibility:hidden] backface-hidden focus-visible:outline-3 focus-visible:outline-solid'
          >
            <motion.span
              className='absolute inset-0 block'
              initial={false}
              animate={{ transform: reached ? STAMP_FRAMES : STAMP_REST }}
              transition={{ duration: 0.6, times: [0, 0.4, 0.7, 1], ease: 'easeOut' }}
            >
              {reached && (
                <motion.span
                  className='border-primary absolute inset-[14%] rounded-full border-2'
                  initial={{ transform: 'scale(0.75)', opacity: 0.5 }}
                  animate={{ transform: 'scale(1.4)', opacity: 0 }}
                  transition={{ duration: 0.9, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  aria-hidden
                />
              )}
              <ProvablyWaxSeal
                top={status}
                bottom={STATUS_BADGE.tail}
                active={reached}
                lightRef={lightRef}
                glowRef={glowRef}
                className='relative size-full'
              />
            </motion.span>
          </button>
          <div
            inert={!flipped}
            role='group'
            aria-label={STATUS_BADGE.back.title}
            className='absolute inset-0 flex transform-[rotateY(180deg)] flex-col items-center justify-center rounded-full bg-[radial-gradient(circle_at_34%_28%,#8a82ff,var(--primary)_52%,#3127b0)] px-[13%] text-center text-white shadow-[inset_0_0_0_4px_rgb(255_255_255/0.12),inset_0_2px_6px_rgb(255_255_255/0.32),inset_0_-6px_12px_rgb(29_22_112/0.35),0_14px_26px_-14px_rgb(29_22_112/0.6)] [-webkit-backface-visibility:hidden] backface-hidden'
          >
            <IconPlaceholder
              lucide='ShieldCheckIcon'
              tabler='IconShieldCheck'
              hugeicons='ShieldCheck'
              phosphor='ShieldCheckIcon'
              remixicon='RiShieldKeyholeLine'
              strokeWidth={2}
              aria-hidden
              className='size-[1.6em] shrink-0'
            />
            <p className='mt-[0.4em] text-[1em] leading-[1.15] font-bold text-balance'>{STATUS_BADGE.back.title}</p>
            <p className='mt-[0.35em] text-[0.8em] leading-[1.3] text-pretty text-white/85'>{STATUS_BADGE.back.text}</p>
            <button
              ref={backRef}
              type='button'
              onClick={handleBack}
              className='mt-[0.6em] shrink-0 rounded-full bg-white/18 px-[1.1em] py-[0.35em] text-[0.8em] leading-none font-semibold transition-colors hover:bg-white/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
            >
              {STATUS_BADGE.back.action}
            </button>
          </div>
        </motion.div>
      </motion.div>
      <AnimatePresence>
        {lifted && (
          <motion.span
            className='bg-foreground pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-white'
            initial={{ opacity: 0, transform: 'translateY(4px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            exit={{ opacity: 0, transform: 'translateY(4px)' }}
            transition={{ duration: 0.2 }}
            aria-hidden
          >
            {STATUS_BADGE.hint}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

const LOGOS: Record<
  (typeof TRUST.logos)[number],
  { label: string; height: number; Mark: ComponentType<SVGAttributes<SVGElement>> }
> = {
  google: { label: 'Google', height: 25, Mark: ProvablyGoogleLogo },
  microsoft: { label: 'Microsoft', height: 20, Mark: ProvablyMicrosoftLogo },
  ibm: { label: 'IBM', height: 21, Mark: ProvablyIbmLogo },
  aws: { label: 'AWS', height: 29, Mark: ProvablyAwsLogo },
  spotify: { label: 'Spotify', height: 23, Mark: ProvablySpotifyLogo },
  adobe: { label: 'Adobe', height: 21, Mark: ProvablyAdobeLogo }
}

const place = (x: number, y: number) => ({ '--x': x, '--y': y }) as CSSProperties

const ARC = cn(FLOAT_CLASS, 'pointer-events-none! hidden h-auto w-[calc(62*var(--pv-u))] text-[#bdb5f7] lg:block')

const TrustStrip = () => {
  const ready = useReady()

  return (
    <div
      className={cn(CONTAINER, 'relative z-10 flex flex-col items-center pb-8 lg:pb-[max(28px,calc(46*var(--pv-u)))]')}
    >
      <div className={cn(HALO, 'top-[-24px] bottom-0 lg:top-[-24px] lg:bottom-0')} aria-hidden />
      <motion.p
        className='text-[10.5px] font-semibold tracking-[0.28em] text-(--pv-muted) uppercase lg:text-[max(10.5px,calc(11*var(--pv-u)))]'
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ duration: 0.5, delay: ENTRANCE.trust }}
      >
        {TRUST.label}
      </motion.p>
      <ul className='mt-5 flex max-w-[340px] flex-wrap items-center justify-center gap-x-9 gap-y-[22px] sm:max-w-none sm:flex-nowrap lg:mt-[max(16px,calc(24*var(--pv-u)))] lg:gap-[calc(56*var(--pv-u))]'>
        {TRUST.logos.map((key, index) => {
          const { label, height, Mark } = LOGOS[key]

          return (
            <motion.li
              key={key}
              className='text-[#8e909c]'
              initial={{ opacity: 0, transform: 'translateY(8px)' }}
              animate={
                ready ? { opacity: 1, transform: 'translateY(0px)' } : { opacity: 0, transform: 'translateY(8px)' }
              }
              transition={{ duration: 0.45, delay: ENTRANCE.trust + 0.08 + index * 0.06, ease: [0.22, 1, 0.36, 1] }}
            >
              <Mark
                className='h-[calc(var(--h)*0.8px)] w-auto lg:h-[calc(var(--h)*var(--pv-uc))]'
                style={{ '--h': height } as CSSProperties}
                aria-hidden={false}
                role='img'
                aria-label={label}
              />
            </motion.li>
          )
        })}
      </ul>
    </div>
  )
}

const WaveOverlay = () => {
  const { layersRef } = useVerification()

  const style = { '--pv-band-strength': 0.09 } as CSSProperties

  return (
    <div
      ref={layersRef}
      data-pv-wave
      data-state='mono'
      style={style}
      className='group/wave pointer-events-none absolute inset-0 z-60 [--pv-band-o:0] [--pv-r0:0px] [--pv-r1:0px] [--pv-wx:50%] [--pv-wy:50%]'
      aria-hidden
    >
      <div className='absolute inset-0 [mask-image:radial-gradient(circle_at_var(--pv-wx)_var(--pv-wy),transparent_var(--pv-r0),#000_var(--pv-r1))] [backdrop-filter:grayscale(1)] [-webkit-backdrop-filter:grayscale(1)] [-webkit-mask-image:radial-gradient(circle_at_var(--pv-wx)_var(--pv-wy),transparent_var(--pv-r0),#000_var(--pv-r1))] group-data-[state=clear]/wave:invisible group-data-[state=mono]/wave:invisible' />
      <div className='absolute inset-0 bg-[radial-gradient(circle_at_var(--pv-wx)_var(--pv-wy),transparent_max(0px,calc(var(--pv-r1)_-_220px)),rgb(112_98_255/var(--pv-band-strength))_calc(var(--pv-r1)_-_70px),transparent_var(--pv-r1))] opacity-(--pv-band-o) group-data-[state=clear]/wave:invisible group-data-[state=mono]/wave:invisible' />
    </div>
  )
}

const HeroLayout = ({ header, headline }: { header: ReactNode; headline: HeadlineType }) => {
  const { rootRef } = useVerification()
  const ready = useReady()

  return (
    <div
      id='top'
      ref={rootRef}
      className={cn(
        'text-foreground relative z-0 flex min-h-svh bg-white antialiased [&:has(>[data-pv-wave][data-state=mono])>:is([data-pv-panel],[data-pv-dialog])]:grayscale',
        SANS
      )}
    >
      <div
        data-pv-panel
        className='@container relative flex min-h-svh flex-1 flex-col overflow-clip bg-white [--pv-u:min(1px,100cqi/1440,100svh/900)] [--pv-uc:max(var(--pv-u),0.82px)]'
      >
        <GridLines />
        {header}
        <section
          aria-labelledby='pv-hero-title'
          className='relative flex flex-1 flex-col justify-center pt-10 pb-8 lg:pt-[calc(40*var(--pv-u))] lg:pb-[calc(30*var(--pv-u))]'
        >
          <div className='relative w-full'>
            <HeadlineToggle headline={headline} />
            <div
              className={cn(
                CONTAINER,
                'mt-11 flex flex-wrap items-center justify-center gap-x-9 gap-y-7 pb-7 lg:pointer-events-none lg:absolute lg:inset-0 lg:z-20 lg:mx-auto lg:mt-0 lg:block lg:p-0'
              )}
            >
              <StatsCard />
              <CertificateCard />
              {ready && (
                <>
                  <ProvablyArc
                    side='left'
                    delay={ENTRANCE.decor}
                    className={ARC}
                    style={place(FLOAT.arcLeft.x, FLOAT.arcLeft.y)}
                  />
                  <ProvablyArc
                    side='right'
                    delay={ENTRANCE.decor + 0.1}
                    className={ARC}
                    style={place(FLOAT.arcRight.x, FLOAT.arcRight.y)}
                  />
                </>
              )}
            </div>
          </div>
        </section>
        <TrustStrip />
        <StatusBadge />
      </div>
      <CredentialDialog />
      <WaveOverlay />
    </div>
  )
}

type HeroSectionProps = {
  header: ReactNode
  headline: HeadlineType
  credentials: CredentialType[]
  certificate: CertificateType
}

const HeroSection = ({ header, headline, credentials, certificate }: HeroSectionProps) => {
  return (
    <>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-55-fallback-faces' precedence='default'>
        {FALLBACK_FACES}
      </style>
      <style href='hero-section-55-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>
      <MotionConfig reducedMotion='user'>
        <VerificationProvider credentials={credentials} certificate={certificate}>
          <HeroLayout header={header} headline={headline} />
        </VerificationProvider>
      </MotionConfig>
    </>
  )
}

export default HeroSection
