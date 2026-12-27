'use client'

// React Imports
import { useEffect, useRef } from 'react'
import type { PointerEvent } from 'react'

// Third-party Imports
import { AnimatePresence, motion } from 'motion/react'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

// Component Imports
import ProvablyHintArrow from '@/assets/svg/provably-hint-arrow'
import ProvablySeal from '@/assets/svg/provably-seal'
import ProvablyTick from '@/assets/svg/provably-tick'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Context Imports
import { SweepButton, useReady, useVerification } from '@/registry/radix/components/blocks/hero-section-55/verification'

const ENTRANCE = {
  eyebrow: 0.1,
  headline: 0.15,
  headlineStep: 0.08,
  toggle: 0.4,
  copy: 0.6,
  hint: 1.4
}

const AUTOPLAY = { verifyAfter: 2.6 }

const SANS = 'font-[family-name:"Plus_Jakarta_Sans","Pv_Sans_Fallback",ui-sans-serif,system-ui,sans-serif]'

const HALO =
  'pointer-events-none absolute -z-10 top-[-36px] bottom-[-28px] left-1/2 w-full -translate-x-1/2 bg-white [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,#000_18%,#000_82%,transparent),linear-gradient(to_bottom,transparent,#000_16%,#000_84%,transparent)] lg:top-[calc(-44*var(--pv-u))] lg:bottom-[calc(-34*var(--pv-u))] lg:w-[calc(980*var(--pv-u))]'

const LABEL = 'leading-none [text-box:trim-both_cap_alphabetic]'

const ARROW_NUDGE =
  'transition-[translate] duration-400 ease-[cubic-bezier(0.3,1.4,0.5,1)] group-hover/button:translate-x-[3px] group-focus-visible/button:translate-x-[3px] motion-reduce:duration-10'

type LinkType = { label: string; href: string }

type ToggleType = {
  label: string
  hint: { pointer: string; touch: string }
}

export type HeadlineType = {
  eyebrow: string
  lines: [string, string]
  lastWord: string
  subtext: string
  explore: LinkType
  howItWorks: LinkType
  toggle: ToggleType
}

const EASE = [0.22, 1, 0.36, 1] as const

const KNOB_TRAVEL = 0.99

const lineReveal = (index: number, ready: boolean) => ({
  initial: { opacity: 0, transform: 'translateY(0.28em)' },
  animate: ready ? { opacity: 1, transform: 'translateY(0em)' } : { opacity: 0, transform: 'translateY(0.28em)' },
  transition: { duration: 0.5, delay: ENTRANCE.headline + index * ENTRANCE.headlineStep, ease: EASE }
})

const fadeUp = (delay: number, ready: boolean) => ({
  initial: { opacity: 0, transform: 'translateY(12px)' },
  animate: ready ? { opacity: 1, transform: 'translateY(0px)' } : { opacity: 0, transform: 'translateY(12px)' },
  transition: { duration: 0.5, delay, ease: EASE }
})

// A headline word whose letters get a little bolder as a mouse pointer nears them; each letter's width is locked to its normal advance first, so nothing moves
const KineticText = ({ text }: { text: string }) => {
  const rootRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    if (!root || !finePointer.matches || reduceMotion.matches) return

    const chars = [...root.querySelectorAll<HTMLSpanElement>('[data-pv-char]')]
    let centres: number[][] = []
    let frame = 0
    let radius = 0

    const readRadius = () => {
      radius = parseFloat(getComputedStyle(root).fontSize) * 1.15
    }

    const lock = () => {
      root.dataset.locked = 'false'
      chars.forEach(char => (char.style.width = ''))

      const widths = chars.map(char => char.getBoundingClientRect().width)

      chars.forEach((char, index) => (char.style.width = `${widths[index]}px`))
      root.dataset.locked = 'true'
      readRadius()
    }

    const measure = () => {
      centres = chars.map(char => {
        const box = char.getBoundingClientRect()

        return [box.left + box.width / 2, box.top + box.height / 2]
      })
    }

    const handleMove = (event: globalThis.PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (!centres.length) measure()

        chars.forEach((char, index) => {
          const [x, y] = centres[index]
          const distance = Math.hypot(event.clientX - x, (event.clientY - y) * 0.6)
          const reach = Math.max(0, 1 - distance / radius)

          char.style.fontWeight = `${Math.round(700 + 100 * reach * reach)}`
        })
      })
    }

    const handleLeave = () => {
      cancelAnimationFrame(frame)
      centres = []
      chars.forEach(char => (char.style.fontWeight = ''))
    }

    const observer = new ResizeObserver(() => {
      centres = []
      lock()
    })

    readRadius()
    document.fonts.ready.then(lock)
    observer.observe(root.parentElement ?? root)
    root.addEventListener('pointerenter', measure)
    root.addEventListener('pointermove', handleMove)
    root.addEventListener('pointerleave', handleLeave)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      root.removeEventListener('pointerenter', measure)
      root.removeEventListener('pointermove', handleMove)
      root.removeEventListener('pointerleave', handleLeave)
    }
  }, [])

  return (
    <span ref={rootRef}>
      <span className='sr-only'>{text}</span>
      <span aria-hidden>
        {[...text].map((char, index) => (
          <span
            key={`${char}-${index}`}
            data-pv-char
            className='transition-[font-weight] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] [[data-locked=true]_&]:inline-block [[data-locked=true]_&]:text-center'
          >
            {char === ' ' ? ' ' : char}
          </span>
        ))}
      </span>
    </span>
  )
}

type DragType = { x: number; from: number; moved: boolean; id: number }

// The switch that stands in for the "o" of "official": click it, press V, or drag the knob and the colour wave follows by hand
const VerifyToggle = ({ toggle: copy }: { toggle: ToggleType }) => {
  const dragRef = useRef<DragType | null>(null)
  const dragEndedRef = useRef(false)

  const { verified, interacted, toggle, toggleRef, scrub, release, progress } = useVerification()
  const ready = useReady()

  useEffect(() => {
    if (interacted || !AUTOPLAY.verifyAfter || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = window.setTimeout(toggle, AUTOPLAY.verifyAfter * 1000)

    return () => window.clearTimeout(timer)
  }, [interacted, toggle])

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement

      if (event.key.toLowerCase() !== 'v' || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return
      if (target.closest('input, textarea, select, [contenteditable="true"]')) return

      toggle()
    }

    window.addEventListener('keydown', handleKey)

    return () => window.removeEventListener('keydown', handleKey)
  }, [toggle])

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return

    dragRef.current = { x: event.clientX, from: progress.get(), moved: false, id: event.pointerId }
  }

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    const button = event.currentTarget

    if (!drag) return

    const dx = event.clientX - drag.x

    if (!drag.moved) {
      if (Math.abs(dx) < 5) return

      drag.moved = true
      button.setPointerCapture(drag.id)
      button.dataset.dragging = 'true'
    }

    const travel = KNOB_TRAVEL * parseFloat(getComputedStyle(button).fontSize)
    const value = Math.min(1, Math.max(0, drag.from + dx / travel))

    button.style.setProperty('--pv-knob-x', `${value * KNOB_TRAVEL}em`)
    scrub(value)
  }

  const handlePointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    const button = event.currentTarget

    dragRef.current = null

    if (!drag?.moved) return

    dragEndedRef.current = true
    delete button.dataset.dragging
    button.style.removeProperty('--pv-knob-x')
    release(progress.get() > 0.5)
  }

  const handleClick = () => {
    if (dragEndedRef.current) {
      dragEndedRef.current = false

      return
    }

    toggle()
  }

  return (
    <motion.span
      className='relative inline-block'
      initial={{ opacity: 0, transform: 'scale(0.72)' }}
      animate={ready ? { opacity: 1, transform: 'scale(1)' } : { opacity: 0, transform: 'scale(0.72)' }}
      transition={{
        opacity: { duration: 0.25, delay: ENTRANCE.toggle },
        transform: { type: 'spring', stiffness: 320, damping: 17, delay: ENTRANCE.toggle }
      }}
    >
      <button
        ref={toggleRef}
        type='button'
        role='switch'
        aria-checked={verified}
        aria-label={copy.label}
        aria-keyshortcuts='V'
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className='group/toggle focus-visible:outline-foreground relative mr-[0.08em] inline-block h-[0.72em] w-[1.72em] cursor-pointer touch-pan-y rounded-full align-baseline outline-offset-[5px] [--pv-knob-x:0em] [-webkit-tap-highlight-color:transparent] focus-visible:outline-3 focus-visible:outline-solid aria-checked:[--pv-knob-x:0.99em] data-[dragging=true]:cursor-grabbing'
      >
        <span className='group-aria-checked/toggle:border-primary absolute inset-0 rounded-[inherit] border-[0.045em] border-solid border-(--pv-off) bg-[#f3f3f7] shadow-[inset_0_0.02em_0.06em_rgb(20_21_31/0.08)] transition-[border-color,background-color,box-shadow] duration-300 ease-[ease] group-aria-checked/toggle:bg-(--pv-lavender) group-aria-checked/toggle:shadow-[inset_0_0.02em_0.06em_rgb(70_57_226/0.15),0_0.06em_0.2em_-0.04em_rgb(90_79_240/0.45)] group-[:hover:not([aria-checked=true])]/toggle:border-[#a9abb8]' />
        <motion.span
          className='absolute top-1/2 left-[0.085em] -mt-[0.28em] size-[0.56em] [translate:var(--pv-knob-x)_0] rounded-full bg-white shadow-[0_0.03em_0.08em_rgb(20_21_31/0.16),0_0_0_0.02em_rgb(20_21_31/0.04)] [transition:translate_0.46s_cubic-bezier(0.3,1.35,0.5,1),scale_0.18s_ease] group-active/toggle:[scale:1.1_0.92] group-data-[dragging=true]/toggle:[translate:var(--pv-knob-x)_0]! group-data-[dragging=true]/toggle:[scale:1.06] group-data-[dragging=true]/toggle:[transition:scale_0.18s_ease] group-[:hover:not([aria-checked=true])]/toggle:[translate:calc(var(--pv-knob-x)+0.04em)_0] group-[[aria-checked=true]:hover]/toggle:[translate:calc(var(--pv-knob-x)-0.04em)_0] motion-reduce:[transition-duration:0.01s]'
          initial={false}
          animate={{
            transform:
              interacted || !ready
                ? 'translateX(0em)'
                : ['0em', '0em', '0.2em', '0em', '0.09em', '0em'].map(value => `translateX(${value})`)
          }}
          transition={
            interacted
              ? { duration: 0.2 }
              : { duration: 1.3, delay: ENTRANCE.hint + 0.55, times: [0, 0.05, 0.3, 0.55, 0.75, 1], ease: 'easeInOut' }
          }
        >
          <motion.span
            className='absolute inset-[6%] block'
            animate={verified ? { transform: ['scale(1)', 'scale(1.16)', 'scale(1)'] } : { transform: 'scale(1)' }}
            transition={{ duration: 0.42, ease: [0.3, 0, 0.3, 1] }}
          >
            <ProvablySeal className='group-aria-checked/toggle:text-primary absolute inset-0 size-full text-(--pv-off) transition-colors duration-300 ease-[ease]' />
            <motion.span
              className='absolute inset-0 block text-white'
              animate={{ opacity: verified ? 1 : 0.6 }}
              transition={{ duration: 0.25 }}
            >
              <ProvablyTick drawn className='size-full' />
            </motion.span>
          </motion.span>
        </motion.span>
      </button>
      <AnimatePresence>
        {!interacted && (
          <motion.span
            className='pointer-events-none absolute inset-0'
            initial={{ opacity: 0 }}
            animate={{ opacity: ready ? 1 : 0, transition: { duration: 0.5, delay: ENTRANCE.hint } }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            aria-hidden
          >
            <span className='absolute top-[calc(100%+0.18em)] left-1/2 flex -translate-x-1/2 items-start gap-1 text-[12px] leading-none font-medium tracking-normal whitespace-nowrap text-(--pv-muted) [word-spacing:normal] lg:top-auto lg:right-[calc(100%-0.06em)] lg:bottom-[72%] lg:left-auto lg:translate-x-0 lg:text-[13px]'>
              <span className='[@media(pointer:coarse)]:hidden'>
                {copy.hint.pointer}{' '}
                <kbd className='text-muted-foreground ml-[0.25em] inline-grid min-w-[1.6em] place-items-center rounded-[0.35em] border border-b-2 border-[#d9dbe4] bg-white px-[0.35em] py-[0.15em] [font-family:inherit] text-[0.85em] leading-none font-semibold'>
                  V
                </kbd>
              </span>
              <span className='hidden [@media(pointer:coarse)]:inline'>{copy.hint.touch}</span>
              {ready && (
                <ProvablyHintArrow delay={ENTRANCE.hint + 0.15} className='mt-[6px] hidden h-auto w-[40px] lg:block' />
              )}
            </span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.span>
  )
}

const HeadlineToggle = ({ headline }: { headline: HeadlineType }) => {
  const ready = useReady()

  return (
    <div className='relative z-10 mx-auto flex w-full max-w-[1280px] flex-col items-center px-4 text-center sm:px-6'>
      <div className={HALO} aria-hidden />
      <motion.p
        className='mb-[max(14px,calc(20*var(--pv-u)))] inline-flex items-center gap-2 rounded-full border border-[#e5e3fd] bg-[#f4f3fe] py-1.5 pr-3.5 pl-1.5 text-[10.5px] font-semibold tracking-[0.24em] text-(--pv-violet-deep) uppercase lg:text-[max(10.5px,calc(11.5*var(--pv-u)))]'
        {...fadeUp(ENTRANCE.eyebrow, ready)}
      >
        <span className='text-primary relative block size-[18px]' aria-hidden>
          <ProvablySeal className='absolute inset-0 size-full' />
          <ProvablyTick drawn className='absolute inset-0 size-full text-white' />
        </span>
        {headline.eyebrow}
      </motion.p>
      <h1
        id='pv-hero-title'
        className={cn(
          'text-[length:var(--pv-hs)] font-bold tracking-[-0.045em] [--pv-hs:min(66px,12.6cqi)] [word-spacing:0.08em] lg:[--pv-hs:max(54px,calc(88*var(--pv-u)))]',
          SANS,
          'leading-[0.94]'
        )}
      >
        <motion.span className='block' {...lineReveal(0, ready)}>
          <KineticText text={headline.lines[0]} />
        </motion.span>
        <motion.span className='block' {...lineReveal(1, ready)}>
          <span className='relative inline-block'>
            <KineticText text={headline.lines[1]} />
            <SweepButton
              asChild
              appearance='solid'
              className={cn(
                'absolute top-1/2 left-[calc(100%+0.66em)] size-[max(44px,0.56em)] -translate-y-[46%] text-[length:inherit] [font-weight:inherit] hover:-translate-y-[calc(46%+3px)] focus-visible:-translate-y-[calc(46%+3px)]',
                'leading-[inherit]'
              )}
            >
              <motion.a
                href={headline.explore.href}
                aria-label={headline.explore.label}
                initial={{ opacity: 0, transform: 'scale(0.6)' }}
                animate={ready ? { opacity: 1, transform: 'scale(1)' } : { opacity: 0, transform: 'scale(0.6)' }}
                transition={{ type: 'spring', stiffness: 360, damping: 20, delay: ENTRANCE.toggle + 0.1 }}
              >
                <IconPlaceholder
                  lucide='ArrowUpRightIcon'
                  tabler='IconArrowUpRight'
                  hugeicons='ArrowUpRight01Icon'
                  phosphor='ArrowUpRightIcon'
                  remixicon='RiArrowRightUpLine'
                  strokeWidth={2.3}
                  aria-hidden
                  className='size-[40%] transition-[translate] duration-400 ease-[cubic-bezier(0.3,1.4,0.5,1)] group-hover/button:translate-[2px_-2px] group-focus-visible/button:translate-[2px_-2px] motion-reduce:duration-10'
                />
              </motion.a>
            </SweepButton>
          </span>
        </motion.span>
        <motion.span
          className='block text-[1.34em] leading-[0.9] tracking-[-0.05em] whitespace-nowrap'
          {...lineReveal(2, ready)}
        >
          <span className='sr-only'>{headline.lastWord}</span>
          <VerifyToggle toggle={headline.toggle} />
          <span aria-hidden>{headline.lastWord.slice(1)}</span>
        </motion.span>
      </h1>
      <motion.p
        className='text-muted-foreground mt-[30px] max-w-[25.2em] text-[15.5px] leading-[1.55] text-pretty lg:mt-[max(18px,calc(26*var(--pv-u)))] lg:text-[length:clamp(15px,calc(17.5*var(--pv-u)),17.5px)]'
        {...fadeUp(ENTRANCE.copy, ready)}
      >
        {headline.subtext}
      </motion.p>
      <div className='mt-[30px] flex flex-col items-center gap-3 sm:flex-row sm:gap-5 lg:mt-[max(26px,calc(38*var(--pv-u)))]'>
        <SweepButton
          asChild
          appearance='solid'
          className={cn(
            'h-14 gap-2.5 pr-6! pl-7! text-[15.5px] font-semibold sm:h-[58px] sm:pr-[26px]! sm:pl-[30px]!',
            'leading-[1.5]'
          )}
        >
          <motion.a href={headline.explore.href} {...fadeUp(ENTRANCE.copy + 0.1, ready)}>
            <span className={LABEL}>{headline.explore.label}</span>
            <IconPlaceholder
              lucide='ArrowRightIcon'
              tabler='IconArrowRight'
              hugeicons='ArrowRight02Icon'
              phosphor='ArrowRightIcon'
              remixicon='RiArrowRightLine'
              strokeWidth={2.3}
              aria-hidden
              className={cn('size-[18px]', ARROW_NUDGE)}
            />
          </motion.a>
        </SweepButton>
        <SweepButton
          asChild
          appearance='outline'
          className={cn(
            'h-14 gap-2.5 pr-7! pl-6! text-[15.5px] font-semibold sm:h-[58px] sm:pr-[30px]! sm:pl-[26px]!',
            'leading-[1.5]'
          )}
        >
          <motion.a href={headline.howItWorks.href} {...fadeUp(ENTRANCE.copy + 0.2, ready)}>
            <IconPlaceholder
              lucide='PlayIcon'
              tabler='IconPlayerPlay'
              hugeicons='PlayIcon'
              phosphor='PlayIcon'
              remixicon='RiPlayLine'
              strokeWidth={0}
              aria-hidden
              className='size-[18px] fill-current'
            />
            <span className={LABEL}>{headline.howItWorks.label}</span>
          </motion.a>
        </SweepButton>
      </div>
    </div>
  )
}

export default HeadlineToggle
