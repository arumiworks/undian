'use client'

// React Imports
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, RefObject } from 'react'

// Third-party Imports
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'motion/react'
import type { TargetAndTransition, Transition } from 'motion/react'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import ProvablyChartBars from '@/assets/svg/provably-chart-bars'
import ProvablySeal from '@/assets/svg/provably-seal'
import ProvablyTick from '@/assets/svg/provably-tick'

// Context Imports
import {
  SweepButton,
  useMediaQuery,
  useReady,
  useVerification,
  useWaveReach
} from '@/registry/radix/components/blocks/hero-section-55/verification'
import type { CredentialType } from '@/registry/radix/components/blocks/hero-section-55/verification'

const AUTOPLAY = { cycleAfter: 4.2, cycleEvery: 2.6 }

const ENTRANCE = { sideCards: 0.5 }

const FLOAT = {
  stats: { x: -552, y: 50 },
  certificate: { x: 365, y: 100 }
} as const

const FLOAT_CLASS =
  'lg:pointer-events-auto lg:absolute lg:top-[calc(var(--y)*var(--pv-u))] lg:left-[calc(50%+var(--x)*var(--pv-u))]'

const STATS = {
  value: 125000,
  suffix: '+',
  word: 'Skills',
  states: { off: 'completed', on: 'verified' },
  note: 'Across every Provably learner'
}

const format = (value: number) => Math.round(value).toLocaleString('en-US')

export const StatsCard = () => {
  const ready = useReady()
  const cardRef = useRef<HTMLDivElement>(null)
  const numberRef = useRef<HTMLSpanElement>(null)

  const reached = useWaveReach(cardRef)

  const position = { '--x': FLOAT.stats.x, '--y': FLOAT.stats.y } as CSSProperties
  const word = reached ? STATS.states.on : STATS.states.off

  useEffect(() => {
    const el = numberRef.current

    if (!el || !ready || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    el.textContent = format(0)

    const controls = animate(0, STATS.value, {
      duration: 1.5,
      delay: ENTRANCE.sideCards + 0.15,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: value => {
        el.textContent = format(value)
      }
    })

    return () => controls.stop()
  }, [ready])

  return (
    <motion.div
      className={FLOAT_CLASS}
      style={position}
      initial={{ opacity: 0, transform: 'translateX(-20px)' }}
      animate={ready ? { opacity: 1, transform: 'translateX(0px)' } : { opacity: 0, transform: 'translateX(-20px)' }}
      transition={{ duration: 0.6, delay: ENTRANCE.sideCards, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        ref={cardRef}
        data-active={reached}
        className='group/stats flex items-start gap-[0.95em] rounded-[1.15em] border border-black/[0.035] bg-white py-[0.95em] pr-[1.4em] pl-[0.95em] text-[length:calc(16*var(--pv-uc))] shadow-[0_0.9em_2em_-1em_rgb(70_60_200/0.22),0_0.12em_0.3em_rgb(20_21_31/0.04)] [transition:translate_0.35s_cubic-bezier(0.3,1.2,0.5,1),box-shadow_0.35s_ease,border-color_0.35s_ease] hover:-translate-y-1 hover:shadow-[0_1.3em_2.4em_-1em_rgb(70_60_200/0.3),0_0.12em_0.3em_rgb(20_21_31/0.05)]! data-[active=true]:border-[rgb(90_79_240/0.14)] data-[active=true]:shadow-[0_1.1em_2.2em_-1em_rgb(70_60_200/0.32),0_0.12em_0.3em_rgb(20_21_31/0.05)] motion-reduce:[transition-duration:0.01s] max-lg:text-[15px]'
      >
        <span className='text-primary grid size-[2.75em] shrink-0 place-items-center rounded-[0.8em] bg-(--pv-lavender)'>
          <ProvablyChartBars active={reached} className='size-[1.45em]' />
        </span>
        <span className='flex flex-col text-left'>
          <span className='text-muted-foreground flex gap-[0.28em] text-[0.82em] leading-[1.35] font-medium'>
            {STATS.word}
            <span className='relative inline-flex overflow-hidden'>
              <AnimatePresence initial={false} mode='popLayout'>
                <motion.span
                  key={word}
                  className='block'
                  initial={{ transform: 'translateY(105%)' }}
                  animate={{ transform: 'translateY(0%)' }}
                  exit={{ transform: 'translateY(-105%)' }}
                  transition={{ duration: 0.42, ease: [0.65, 0, 0.35, 1] }}
                >
                  {word}
                </motion.span>
              </AnimatePresence>
            </span>
          </span>
          <span className='text-[1.2em] leading-[1.3] font-semibold tracking-[-0.01em] tabular-nums'>
            <span ref={numberRef}>{format(STATS.value)}</span>
            {STATS.suffix}
          </span>
          <span className='grid w-0 min-w-full grid-rows-[0fr] opacity-0 [transition:grid-template-rows_0.35s_cubic-bezier(0.3,0,0.2,1),opacity_0.25s_ease] group-hover/stats:grid-rows-[1fr] group-hover/stats:opacity-100 motion-reduce:[transition-duration:0.01s]'>
            <span className='overflow-hidden'>
              <span className='block pt-[0.3em] text-[0.72em] leading-[1.3] text-(--pv-muted)'>{STATS.note}</span>
            </span>
          </span>
        </span>
      </div>
    </motion.div>
  )
}

type IconProps = { className?: string; strokeWidth?: number }

const PenGlyph = ({ className, strokeWidth }: IconProps) => (
  <IconPlaceholder
    lucide='PenToolIcon'
    tabler='IconBallpen'
    hugeicons='PenTool03Icon'
    phosphor='PenNibIcon'
    remixicon='RiPenNibLine'
    strokeWidth={strokeWidth}
    aria-hidden
    className={className}
  />
)

const ChartGlyph = ({ className, strokeWidth }: IconProps) => (
  <IconPlaceholder
    lucide='ChartColumnIcon'
    tabler='IconChartBar'
    hugeicons='ChartColumnIcon'
    phosphor='ChartBarIcon'
    remixicon='RiBarChart2Line'
    strokeWidth={strokeWidth}
    aria-hidden
    className={className}
  />
)

const TypeGlyph = ({ className, strokeWidth }: IconProps) => (
  <IconPlaceholder
    lucide='TypeIcon'
    tabler='IconTextSize'
    hugeicons='TextIcon'
    phosphor='TextTIcon'
    remixicon='RiText'
    strokeWidth={strokeWidth}
    aria-hidden
    className={className}
  />
)

const ICONS = { pen: PenGlyph, chart: ChartGlyph, type: TypeGlyph }

const SHADOWS = {
  rest: '0 18px 36px -22px rgba(70, 60, 200, 0.32), 0 2px 6px rgba(20, 21, 31, 0.04)',
  verified: '0 26px 46px -22px rgba(70, 60, 200, 0.45), 0 2px 6px rgba(20, 21, 31, 0.05)',
  hover: '0 34px 54px -22px rgba(70, 60, 200, 0.5), 0 2px 6px rgba(20, 21, 31, 0.05)',
  back: '0 10px 24px -18px rgba(70, 60, 200, 0.35), 0 1px 3px rgba(20, 21, 31, 0.04)'
}

const SPRING = { type: 'spring' as const, stiffness: 170, damping: 19 }

const stackPose = (place: number, tilt: number, unit: number, count: number) => ({
  x: -0.75 * unit * place,
  y: 0.6 * unit * place,
  rotate: tilt + 4 * place,
  scale: 1 - 0.035 * place,
  zIndex: count - place
})

const CertificateFace = ({
  credential,
  reached,
  lifted,
  stampDelay
}: {
  credential: CredentialType
  reached: boolean
  lifted: boolean
  stampDelay: number
}) => {
  const Icon = ICONS[credential.icon]
  const { certificate } = useVerification()

  return (
    <>
      <span className='pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(120%_90%_at_100%_0%,color-mix(in_srgb,var(--pv-accent)_16%,transparent),transparent_62%)]' />
      <span className='pointer-events-none absolute inset-[0.4em] rounded-[0.8em] border border-[color-mix(in_srgb,var(--pv-accent)_16%,transparent)]' />
      <span className='relative flex w-full items-center justify-between'>
        <span className='flex items-center gap-[0.45em]'>
          <span className='grid size-[1.65em] place-items-center rounded-[0.5em] bg-[color-mix(in_srgb,var(--pv-accent)_13%,white)] text-(--pv-accent)'>
            <Icon className='size-[0.95em]' strokeWidth={2.2} />
          </span>
          <span className='text-[0.62em] font-semibold tracking-[0.24em] text-(--pv-muted) uppercase'>
            {certificate.kicker}
          </span>
        </span>
        <AnimatePresence>
          {reached && (
            <motion.span
              className='rounded-full bg-[color-mix(in_srgb,var(--pv-accent)_13%,white)] px-[0.6em] py-[0.15em] text-[0.64em] font-semibold text-(--pv-accent)'
              initial={{ opacity: 0, transform: 'translateY(4px)' }}
              animate={{
                opacity: 1,
                transform: 'translateY(0px)',
                transition: { delay: stampDelay + 0.25, duration: 0.3 }
              }}
              exit={{ opacity: 0, transform: 'translateY(4px)', transition: { duration: 0.15 } }}
            >
              {certificate.status.on}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span className='relative mt-[0.5em] text-[1.02em] leading-tight font-semibold tracking-[-0.01em]'>
        {credential.title}
      </span>
      <span className='relative mt-[0.3em] text-[0.62em] leading-none text-(--pv-muted)'>
        {certificate.recipientLabel} <span className='text-muted-foreground font-semibold'>{credential.recipient}</span>
      </span>
      <span className='relative mt-auto flex w-full items-end justify-between'>
        <span className='relative grid'>
          <motion.span
            className='col-start-1 row-start-1 flex gap-[0.3em]'
            initial={false}
            animate={{ opacity: lifted ? 0 : 1, transform: `translateY(${lifted ? -4 : 0}px)` }}
            transition={{ duration: 0.22 }}
          >
            {credential.skills.slice(0, 2).map(skill => (
              <span
                key={skill}
                className='text-muted-foreground rounded-full border border-black/[0.08] bg-white/70 px-[0.55em] py-[0.25em] text-[0.56em] font-medium whitespace-nowrap'
              >
                {skill}
              </span>
            ))}
          </motion.span>
          <motion.span
            className='col-start-1 row-start-1 flex items-center gap-[0.3em] self-center text-[0.66em] font-semibold whitespace-nowrap text-(--pv-accent)'
            initial={false}
            animate={{ opacity: lifted ? 1 : 0, transform: `translateY(${lifted ? 0 : 4}px)` }}
            transition={{ duration: 0.22 }}
          >
            {certificate.hover}
            <IconPlaceholder
              lucide='ArrowRightIcon'
              tabler='IconArrowRight'
              hugeicons='ArrowRight02Icon'
              phosphor='ArrowRightIcon'
              remixicon='RiArrowRightLine'
              strokeWidth={2.4}
              aria-hidden
              className='size-[1.1em]'
            />
          </motion.span>
        </span>
        <span className='relative -mr-[0.15em] -mb-[0.15em] block size-[2.2em]'>
          <motion.span
            className='absolute inset-[8%] rounded-full border-[1.5px] border-dashed border-[#cfd0da]'
            initial={false}
            animate={{ opacity: reached ? 0 : 1, transform: `scale(${reached ? 0.8 : 1})` }}
            transition={{ duration: 0.25, delay: reached ? stampDelay : 0 }}
          />
          <motion.span
            className='absolute inset-0 block text-(--pv-accent)'
            initial={false}
            animate={
              reached
                ? { opacity: 1, transform: 'scale(1) rotate(0deg)' }
                : { opacity: 0, transform: 'scale(1.6) rotate(-28deg)' }
            }
            transition={
              reached
                ? {
                    type: 'spring',
                    stiffness: 420,
                    damping: 20,
                    delay: stampDelay,
                    opacity: { duration: 0.12, delay: stampDelay }
                  }
                : { duration: 0.22, ease: [0.4, 0, 1, 1] }
            }
          >
            <ProvablySeal className='absolute inset-0 size-full drop-shadow-[0_4px_8px_rgb(70_60_200/0.3)]' />
            <ProvablyTick drawn={reached} delay={stampDelay + 0.18} className='absolute inset-0 size-full text-white' />
          </motion.span>
        </span>
      </span>
    </>
  )
}

type StackCardProps = {
  credential: CredentialType
  isTop: boolean
  reached: boolean
  lifted: boolean
  stampDelay: number
  target: TargetAndTransition
  transition: Transition
  shadow: string
  layoutId?: string
  triggerRef: RefObject<HTMLButtonElement | null>
  draggedRef: RefObject<boolean>
  onOpen: () => void
  onHover: (hovered: boolean) => void
  onThrow: (direction: 1 | -1) => void
  onKey: (event: KeyboardEvent<HTMLButtonElement>) => void
  onLanded: () => void
}

const StackCard = ({
  credential,
  isTop,
  reached,
  lifted,
  stampDelay,
  target,
  transition,
  shadow,
  layoutId,
  triggerRef,
  draggedRef,
  onOpen,
  onHover,
  onThrow,
  onKey,
  onLanded
}: StackCardProps) => {
  const { certificate } = useVerification()
  const x = useMotionValue(0)
  const lean = useTransform(x, [-240, 0, 240], [-10, 0, 10])

  return (
    <motion.button
      ref={isTop ? triggerRef : undefined}
      layoutId={layoutId}
      type='button'
      inert={!isTop}
      tabIndex={isTop ? 0 : -1}
      aria-hidden={!isTop}
      aria-haspopup='dialog'
      aria-keyshortcuts='ArrowLeft ArrowRight'
      aria-label={`${credential.title}, ${certificate.sampleLabel.toLowerCase()}: ${certificate.hover.toLowerCase()}. Drag or use the arrow keys for other certificates`}
      onClick={onOpen}
      onKeyDown={onKey}
      onHoverStart={() => isTop && onHover(true)}
      onHoverEnd={() => onHover(false)}
      onFocus={event => onHover(event.currentTarget.matches(':focus-visible'))}
      onBlur={() => onHover(false)}
      drag={isTop ? 'x' : false}
      dragSnapToOrigin
      dragElastic={0.5}
      dragMomentum={false}
      onDragStart={() => {
        draggedRef.current = true
        onHover(false)
      }}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > 70 || Math.abs(info.velocity.x) > 500) {
          onThrow(info.offset.x + info.velocity.x * 0.1 > 0 ? 1 : -1)
        }

        setTimeout(() => (draggedRef.current = false), 0)
      }}
      className={cn(
        'focus-visible:outline-foreground absolute inset-0 flex flex-col items-start overflow-hidden bg-white p-[1.15em] text-left outline-offset-4 focus-visible:outline-3 focus-visible:outline-solid',
        isTop && 'cursor-grab active:cursor-grabbing'
      )}
      style={{
        x,
        rotateZ: lean,
        borderRadius: 17,
        touchAction: 'pan-y',
        ...({ '--pv-accent': credential.accent } as CSSProperties)
      }}
      initial={false}
      animate={{ ...target, boxShadow: shadow }}
      transition={{ ...transition, boxShadow: { duration: 0.35 } }}
      onAnimationComplete={onLanded}
    >
      <svg className='pointer-events-none absolute inset-0 size-full overflow-visible' aria-hidden>
        <motion.rect
          x='0.75'
          y='0.75'
          rx='16.5'
          fill='none'
          stroke={credential.accent}
          strokeWidth='1.5'
          style={{ width: 'calc(100% - 1.5px)', height: 'calc(100% - 1.5px)' }}
          initial={false}
          animate={{ pathLength: reached ? 1 : 0, opacity: reached ? 0 : 1 }}
          transition={
            reached
              ? {
                  pathLength: { duration: 0.8, ease: [0.65, 0, 0.35, 1] },
                  opacity: { duration: 0.4, delay: 0.85 }
                }
              : { duration: 0 }
          }
        />
      </svg>
      <CertificateFace credential={credential} reached={reached} lifted={lifted} stampDelay={stampDelay} />
    </motion.button>
  )
}

const CertificateStack = () => {
  const [hovered, setHovered] = useState(false)
  const [flip, setFlip] = useState<{ card: number; direction: 1 | -1 } | null>(null)
  const [unit, setUnit] = useState(16)

  const wrapRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)
  const draggedRef = useRef(false)
  const stoppedRef = useRef(false)
  const liveRef = useRef({ hovered: false, open: false, advance: () => {} })

  const { credentials, certificate, credentialOpen, setCredentialOpen, credentialIndex, setCredentialIndex } =
    useVerification()

  const COUNT = credentials.length

  const reached = useWaveReach(wrapRef)
  const isMobile = useMediaQuery('(max-width: 639.98px)')

  const position = { '--x': FLOAT.certificate.x, '--y': FLOAT.certificate.y } as CSSProperties
  const lifted = hovered && !credentialOpen
  const tilt = reached ? certificate.tilt.verified : certificate.tilt.rest

  const topPose = useMemo(() => {
    if (lifted) return { ...stackPose(0, certificate.tilt.hover, unit, COUNT), y: -0.5 * unit }

    if (reached) return { ...stackPose(0, 0, unit, COUNT), rotate: [null, 0, 0, certificate.tilt.verified] }

    return stackPose(0, certificate.tilt.rest, unit, COUNT)
  }, [lifted, reached, unit, COUNT, certificate.tilt])

  useEffect(() => {
    const wrap = wrapRef.current

    if (!wrap) return

    const observer = new ResizeObserver(() => setUnit(parseFloat(getComputedStyle(wrap).fontSize) || 16))

    observer.observe(wrap)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const wrap = wrapRef.current

    if (!wrap || !AUTOPLAY.cycleAfter || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const every = AUTOPLAY.cycleEvery * 1000
    let visible = true
    let next = performance.now() + AUTOPLAY.cycleAfter * 1000

    const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting))

    const tick = window.setInterval(() => {
      const { hovered: isHovered, open, advance } = liveRef.current
      const now = performance.now()

      if (stoppedRef.current) return

      if (
        isHovered ||
        open ||
        draggedRef.current ||
        !visible ||
        document.hidden ||
        wrap.contains(document.activeElement)
      ) {
        next = Math.max(next, now + every)

        return
      }

      if (now < next) return

      advance()
      next = now + every
    }, 200)

    observer.observe(wrap)

    return () => {
      window.clearInterval(tick)
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    if (wasOpen.current && !credentialOpen) {
      requestAnimationFrame(() => triggerRef.current?.focus())
    }

    wasOpen.current = credentialOpen
  }, [credentialOpen])

  const cycle = (step: 1 | -1, direction: 1 | -1 = step) => {
    const leaving = credentialIndex

    setHovered(false)
    setCredentialIndex((credentialIndex + step + COUNT) % COUNT)
    setFlip({ card: step === 1 ? leaving : (credentialIndex - 1 + COUNT) % COUNT, direction })
  }

  useEffect(() => {
    liveRef.current = { hovered, open: credentialOpen, advance: () => cycle(1) }
  })

  const handleKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return

    event.preventDefault()
    stoppedRef.current = true
    cycle(event.key === 'ArrowRight' ? 1 : -1)
  }

  const handleLanded = (index: number) => {
    if (flip?.card === index) setFlip(null)
  }

  const handleOpen = () => {
    if (draggedRef.current) return

    stoppedRef.current = true
    setHovered(false)
    setCredentialOpen(true)
  }

  return (
    <motion.div
      className={FLOAT_CLASS}
      style={position}
      initial={{ opacity: 0, transform: 'translateX(20px)' }}
      animate={{ opacity: 1, transform: 'translateX(0px)' }}
      transition={{ duration: 0.6, delay: ENTRANCE.sideCards + 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      <div ref={wrapRef} className='relative h-[8.9em] w-[15em] text-[length:calc(16*var(--pv-uc))]'>
        {credentials.map((credential, index) => {
          const place = (index - credentialIndex + COUNT) % COUNT
          const isTop = place === 0
          const flying = flip?.card === index
          const back = stackPose(COUNT - 1, tilt, unit, COUNT)

          if (isTop && credentialOpen && !isMobile) return null

          const target =
            flip && flying && !isTop
              ? {
                  x: [null, 10 * unit * flip.direction, back.x],
                  y: [null, -1.4 * unit, back.y],
                  rotate: [null, tilt + 16 * flip.direction, back.rotate],
                  scale: [null, 1.02, back.scale],
                  zIndex: [COUNT + 1, COUNT + 1, 1]
                }
              : flying && isTop
                ? {
                    x: [back.x, -10 * unit, 0],
                    y: [back.y, -1.4 * unit, 0],
                    rotate: [back.rotate, tilt - 14, tilt],
                    scale: [back.scale, 1.02, 1],
                    zIndex: [COUNT + 1, COUNT + 1, COUNT]
                  }
                : isTop
                  ? topPose
                  : stackPose(place, tilt, unit, COUNT)

          const transition = flying
            ? { duration: 0.5, times: [0, 0.4, 1], ease: [0.33, 0, 0.2, 1] as const }
            : isTop && reached && !lifted
              ? {
                  rotate: { duration: 1.25, times: [0, 0.28, 0.62, 1], ease: 'easeInOut' as const },
                  default: SPRING
                }
              : SPRING

          return (
            <StackCard
              key={credential.title}
              credential={credential}
              isTop={isTop}
              reached={reached}
              lifted={isTop && lifted}
              stampDelay={0.32 + place * 0.14}
              target={target as TargetAndTransition}
              transition={transition}
              shadow={!isTop ? SHADOWS.back : lifted ? SHADOWS.hover : reached ? SHADOWS.verified : SHADOWS.rest}
              layoutId={isTop && !isMobile ? 'pv-credential' : undefined}
              triggerRef={triggerRef}
              draggedRef={draggedRef}
              onOpen={handleOpen}
              onHover={setHovered}
              onThrow={direction => {
                stoppedRef.current = true
                cycle(1, direction)
              }}
              onKey={handleKey}
              onLanded={() => handleLanded(index)}
            />
          )
        })}
      </div>
    </motion.div>
  )
}

// Memoised so the headline font becoming ready doesn't re-render the stack while its springs are still settling
export const CertificateCard = memo(CertificateStack)

const LABEL = 'leading-none [text-box:trim-both_cap_alphabetic]'

export const CredentialDialog = () => {
  const [copied, setCopied] = useState(false)

  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  const { credentials, certificate, credentialOpen, setCredentialOpen, credentialIndex, verified, toggle } =
    useVerification()

  const isMobile = useMediaQuery('(max-width: 639.98px)')

  const status = verified ? certificate.status.on : certificate.status.off
  const credential = credentials[credentialIndex]

  useEffect(() => {
    if (!credentialOpen) return

    closeRef.current?.focus({ preventScroll: true })

    const handleKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCredentialOpen(false)

        return
      }

      if (event.key !== 'Tab' || !dialogRef.current) return

      const focusable = dialogRef.current.querySelectorAll<HTMLElement>('button, a[href]')
      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }

    window.addEventListener('keydown', handleKey)

    return () => window.removeEventListener('keydown', handleKey)
  }, [credentialOpen, setCredentialOpen])

  const handleShare = async () => {
    const slug = credential.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')

    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}#credential-${slug}`)
    } catch {
      return
    }

    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  const handleClose = () => {
    setCredentialOpen(false)
  }

  return (
    <AnimatePresence>
      {credentialOpen && (
        <div
          data-pv-dialog
          className={cn(
            'fixed inset-0 z-40 grid p-4',
            isMobile ? 'items-end justify-stretch p-0' : 'place-items-center'
          )}
        >
          <motion.div
            className='absolute inset-0 bg-[#f3f2fb]/75 backdrop-blur-[2px]'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={handleClose}
            aria-hidden
          />
          <motion.div
            ref={dialogRef}
            layoutId={isMobile ? undefined : 'pv-credential'}
            role='dialog'
            aria-modal='true'
            aria-labelledby='pv-credential-title'
            aria-describedby='pv-credential-note'
            className={cn('relative w-full bg-white p-2', isMobile ? 'max-h-[88svh] overflow-y-auto' : 'max-w-[560px]')}
            style={{ borderRadius: isMobile ? '24px 24px 0 0' : 24 }}
            {...(isMobile
              ? {
                  initial: { y: '100%' },
                  animate: { y: 0, boxShadow: '0 -20px 60px -30px rgba(70, 60, 200, 0.45)' },
                  exit: { y: '100%' },
                  transition: { type: 'spring', stiffness: 320, damping: 34 }
                }
              : {
                  initial: { rotate: certificate.tilt.hover },
                  animate: { rotate: 0, boxShadow: '0 40px 80px -30px rgba(70, 60, 200, 0.45)' },
                  transition: { type: 'spring', stiffness: 200, damping: 26 }
                })}
          >
            <motion.div
              className='rounded-[18px] border border-[rgb(90_79_240/0.16)] p-5 sm:p-7'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: isMobile ? 0.1 : 0.18, duration: 0.25 } }}
              exit={{ opacity: 0, transition: { duration: 0.08 } }}
            >
              <div className='flex items-start justify-between gap-4'>
                <div>
                  <p className='text-[11px] font-semibold tracking-[0.24em] text-(--pv-muted) uppercase'>
                    {certificate.type}
                  </p>
                  <h2
                    id='pv-credential-title'
                    className='mt-2 text-[28px] leading-none font-semibold tracking-[-0.025em] sm:text-[32px]'
                  >
                    {credential.title}
                  </h2>
                </div>
                <SweepButton
                  ref={closeRef}
                  variant='ghost'
                  size='sm'
                  onClick={handleClose}
                  aria-label='Close credential'
                  className={cn(
                    'text-muted-foreground hover:text-foreground focus-visible:outline-foreground -mt-1.5 -mr-1.5 grid size-10 shrink-0 place-items-center rounded-full transition-colors hover:bg-black/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2',
                    'leading-6'
                  )}
                >
                  <IconPlaceholder
                    lucide='XIcon'
                    tabler='IconX'
                    hugeicons='Cancel01Icon'
                    phosphor='XIcon'
                    remixicon='RiCloseLine'
                    aria-hidden
                    className='size-[18px]'
                  />
                </SweepButton>
              </div>
              <p
                id='pv-credential-note'
                className='mt-4 inline-flex rounded-full bg-(--pv-lavender)/60 px-3 py-1 text-[12px] font-semibold text-(--pv-violet-deep)'
              >
                {certificate.sampleLabel} · {certificate.demoNote}
              </p>

              <div className='mt-6'>
                <p className='text-[12px] font-medium text-(--pv-muted)'>{certificate.recipientLabel}</p>
                <p className='mt-1 text-[18px] font-semibold tracking-[-0.01em]'>
                  {credential.recipient}{' '}
                  <span className='text-[13px] font-medium text-(--pv-muted)'>({certificate.recipientNote})</span>
                </p>
              </div>

              <div className='mt-5'>
                <p className='text-[12px] font-medium text-(--pv-muted)'>Skills covered</p>
                <ul className='mt-2 flex flex-wrap gap-2'>
                  {credential.skills.map(skill => (
                    <li
                      key={skill}
                      className='rounded-full border border-black/[0.08] px-3 py-1.5 text-[13px] font-medium'
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>

              <div className='mt-6 flex items-center gap-4 border-t border-black/[0.06] pt-5'>
                <span className={cn('relative block size-12 shrink-0', verified ? 'text-primary' : 'text-(--pv-off)')}>
                  <motion.span
                    className='absolute inset-0 block'
                    key={verified ? 'on' : 'off'}
                    initial={verified ? { transform: 'scale(1.4) rotate(-20deg)', opacity: 0 } : { opacity: 0.4 }}
                    animate={{ transform: 'scale(1) rotate(0deg)', opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                  >
                    <ProvablySeal className='absolute inset-0 size-full' />
                    <ProvablyTick drawn={verified} delay={0.15} className='absolute inset-0 size-full text-white' />
                  </motion.span>
                </span>
                <div className='min-w-0 flex-1'>
                  <p
                    className={cn(
                      'text-[15px] font-semibold',
                      verified ? 'text-(--pv-violet-deep)' : 'text-foreground'
                    )}
                  >
                    {status}
                  </p>
                  <p className='mt-0.5 text-[13px] leading-snug text-(--pv-muted)'>
                    {verified ? certificate.statusDetail.on : certificate.statusDetail.off}
                  </p>
                </div>
                <button
                  type='button'
                  role='switch'
                  aria-checked={verified}
                  aria-label='Verification'
                  onClick={toggle}
                  className={cn(
                    'focus-visible:outline-foreground relative h-7 w-12 shrink-0 rounded-full border-[1.5px] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2',
                    verified ? 'border-primary bg-(--pv-lavender)' : 'border-(--pv-off) bg-[#f3f3f7]'
                  )}
                >
                  <motion.span
                    className={cn(
                      'absolute top-1/2 left-[3px] block size-5 -translate-y-1/2 rounded-full shadow-[0_1px_3px_rgb(20_21_31/0.2)]',
                      verified ? 'bg-primary' : 'bg-white'
                    )}
                    initial={false}
                    animate={{ transform: `translateX(${verified ? 19 : 0}px)` }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                </button>
              </div>
              <SweepButton
                variant='ghost'
                size='sm'
                onClick={handleShare}
                disabled={!verified}
                appearance={verified ? 'outline' : 'sweep'}
                className={cn(
                  'mt-5 h-11 w-full gap-2 text-[14px] font-semibold disabled:opacity-100',
                  !verified && 'cursor-not-allowed border border-dashed border-black/15 text-(--pv-muted)',
                  'leading-[1.5]'
                )}
              >
                <AnimatePresence initial={false} mode='popLayout'>
                  <motion.span
                    key={!verified ? 'locked' : copied ? 'done' : 'idle'}
                    className={cn(LABEL, 'inline-flex items-center gap-2')}
                    initial={{ opacity: 0, transform: 'translateY(8px)' }}
                    animate={{ opacity: 1, transform: 'translateY(0px)' }}
                    exit={{ opacity: 0, transform: 'translateY(-8px)' }}
                    transition={{ duration: 0.22 }}
                  >
                    {!verified ? (
                      <IconPlaceholder
                        lucide='LockIcon'
                        tabler='IconLock'
                        hugeicons='SquareLock02Icon'
                        phosphor='LockIcon'
                        remixicon='RiLockLine'
                        strokeWidth={2.2}
                        aria-hidden
                        className='size-4'
                      />
                    ) : copied ? (
                      <IconPlaceholder
                        lucide='CheckIcon'
                        tabler='IconCheck'
                        hugeicons='Tick02Icon'
                        phosphor='CheckIcon'
                        remixicon='RiCheckLine'
                        strokeWidth={2.6}
                        aria-hidden
                        className='size-4'
                      />
                    ) : (
                      <IconPlaceholder
                        lucide='LinkIcon'
                        tabler='IconLink'
                        hugeicons='Link01Icon'
                        phosphor='LinkIcon'
                        remixicon='RiLinksLine'
                        strokeWidth={2.2}
                        aria-hidden
                        className='size-4'
                      />
                    )}
                    {!verified ? certificate.share.locked : copied ? certificate.share.done : certificate.share.idle}
                  </motion.span>
                </AnimatePresence>
              </SweepButton>
            </motion.div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
