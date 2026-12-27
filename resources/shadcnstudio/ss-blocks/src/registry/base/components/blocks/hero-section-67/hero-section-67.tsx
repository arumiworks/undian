'use client'

import { useEffect, useId, useRef, useState, Suspense, lazy } from 'react'
import type { CSSProperties, RefObject, SVGAttributes, PointerEvent as ReactPointerEvent, ReactNode } from 'react'

import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform
} from 'motion/react'
import type { MotionValue } from 'motion/react'
import { useWindowScroll, useMedia } from 'react-use'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import CereonLogo from '@/assets/svg/cereon-logo'
import {
  EASE,
  INTRO,
  FONTS_URL,
  KEYFRAMES,
  SCROLL,
  createSceneStore
} from '@/components/shadcn-studio/blocks/hero-section-67/data'

// three.js is heavy, so it loads in its own chunk once the copy is on screen
const SemiconductorScene = lazy(() => import('@/components/shadcn-studio/blocks/hero-section-67/semiconductor-scene'))

type LinkType = {
  label: string
  href: string
}

type NavigationType = {
  brand: string
  links: LinkType[]
  signIn: LinkType
  action: LinkType
}

// Lengths are shares of the button's perimeter (0–100)
const CTA_SIGNAL = {
  cycle: 4,
  hoverSpeed: 1.25,
  ease: 6,

  // Stacked tail to head: overlapping layers add up, so brightness steps up toward the head
  layers: [
    { length: 16, color: '#E7B879', opacity: 0.25 },
    { length: 10, color: '#E7B879', opacity: 0.35 },
    { length: 5, color: '#F6E4C2', opacity: 0.5 },
    { length: 2.5, color: '#F6E4C2', opacity: 1 }
  ],
  glow: 8
}

const HEAD_AT = 30

// Every layer's leading edge lands on HEAD_AT, so one shared offset moves them as a single signal
const dash = (length: number) => `0 ${HEAD_AT - length} ${length} ${100 - HEAD_AT}`

type BorderSignalProps = SVGAttributes<SVGSVGElement> & {
  hovered: RefObject<boolean>
  radius: number
}

const BorderSignal = ({ hovered, radius, ...props }: BorderSignalProps) => {
  const svgRef = useRef<SVGSVGElement>(null)
  const groupRef = useRef<SVGGElement>(null)
  const offset = useRef(0)
  const speed = useRef(1)

  const reduce = useReducedMotion()

  // The stroke sits on the centre line of the button's 1px border
  const r = radius - 0.5

  useEffect(() => {
    const svg = svgRef.current

    if (!svg || reduce) return

    let raf = 0
    let last = -1
    let onScreen = false

    const handleFrame = (now: number) => {
      raf = requestAnimationFrame(handleFrame)

      const group = groupRef.current

      // Capped, so after a pause the signal carries on from where it stopped
      const delta = last < 0 ? 1000 / 60 : Math.max(1, Math.min(now - last, 40))

      last = now

      if (!group) return

      const dt = delta / 1000
      const target = hovered.current ? CTA_SIGNAL.hoverSpeed : 1

      speed.current += (target - speed.current) * (1 - Math.exp(-dt * CTA_SIGNAL.ease))
      offset.current = (offset.current - (dt / CTA_SIGNAL.cycle) * 100 * speed.current) % 100
      group.style.strokeDashoffset = String(offset.current)
    }

    const sync = () => {
      const run = onScreen && !document.hidden

      if (run && !raf) {
        last = -1
        raf = requestAnimationFrame(handleFrame)
      } else if (!run && raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      sync()
    })

    observer.observe(svg)
    document.addEventListener('visibilitychange', sync)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      cancelAnimationFrame(raf)
    }
  }, [reduce, hovered])

  return (
    <svg ref={svgRef} aria-hidden {...props}>
      <g ref={groupRef} fill='none' strokeLinecap='butt'>
        <rect
          width='100%'
          height='100%'
          rx={r}
          pathLength={100}
          stroke='#E7B879'
          strokeWidth={3}
          strokeDasharray={dash(CTA_SIGNAL.glow)}
          className='opacity-[0.14] transition-opacity duration-500 group-hover/cta:opacity-[0.26]'
        />
        <g className='opacity-80 transition-opacity duration-500 group-hover/cta:opacity-100'>
          {CTA_SIGNAL.layers.map(layer => (
            <rect
              key={layer.length}
              width='100%'
              height='100%'
              rx={r}
              pathLength={100}
              stroke={layer.color}
              strokeOpacity={layer.opacity}
              strokeDasharray={dash(layer.length)}
            />
          ))}
        </g>
      </g>
    </svg>
  )
}

const MenuGlyph = () => (
  <IconPlaceholder
    lucide='MenuIcon'
    tabler='IconMenu2'
    hugeicons='Menu01Icon'
    phosphor='ListIcon'
    remixicon='RiMenuLine'
    aria-hidden
    strokeWidth={1.6}
    className='size-5'
  />
)

const CloseGlyph = () => (
  <IconPlaceholder
    lucide='XIcon'
    tabler='IconX'
    hugeicons='Cancel01Icon'
    phosphor='XIcon'
    remixicon='RiCloseLine'
    aria-hidden
    strokeWidth={1.6}
    className='size-5'
  />
)

const BUTTON_RESET =
  'border-0 bg-transparent font-normal tracking-normal transition-colors duration-300 focus-visible:ring-0 active:not-aria-[haspopup]:translate-y-0'

// Button turns outlines off, so the style has to be set again for the ring to paint
const FOCUS_OUTLINE =
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-(--crn-champagne)'

const UNDERLINE =
  'bg-foreground/70 absolute bottom-0.5 h-px origin-center scale-x-0 transition-transform duration-300 ease-out group-hover/link:scale-x-100 group-focus-visible/link:scale-x-100'

const NAV_LINK = cn(
  BUTTON_RESET,
  'group/link text-foreground/60 hover:text-foreground focus-visible:text-foreground relative h-auto gap-0 rounded-none py-2 text-[14px] hover:bg-transparent focus-visible:outline-none',
  'leading-[1.5]'
)

const Header = ({ navigationData }: { navigationData: NavigationType }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const ctaHovered = useRef(false)
  const menuId = useId()

  const reduce = useReducedMotion()
  const { y } = useWindowScroll()

  const isScrolled = y > 12

  const handleCtaEnter = () => {
    ctaHovered.current = true
  }

  const handleCtaLeave = () => {
    ctaHovered.current = false
  }

  const handleMenuClose = () => {
    setIsMenuOpen(false)
  }

  return (
    <MotionConfig reducedMotion='user'>
      {/* `backwards`, not `both`: a filling animation keeps the header a backdrop root and kills the blur */}
      <header
        className='fixed inset-x-0 top-0 z-50 animate-[crn-drop_550ms_cubic-bezier(0.16,1,0.3,1)_var(--crn-delay)_backwards] motion-reduce:animate-[crn-fade_550ms_ease_var(--crn-delay)_backwards]'
        style={{ '--crn-delay': `${INTRO.nav}s` } as CSSProperties}
      >
        <div
          className={cn(
            'border-b border-transparent transition-[background-color,border-color] duration-300 ease-[ease]',
            (isScrolled || isMenuOpen) && 'border-b-white/6 bg-[rgb(7_8_10/0.72)] backdrop-blur-[14px]',
            isMenuOpen && 'bg-[rgb(7_8_10/0.94)] backdrop-blur-[20px]'
          )}
        >
          <nav
            aria-label='Primary'
            className='mx-auto flex h-16 max-w-360 items-center justify-between px-5 sm:px-8 lg:h-19 lg:px-14'
          >
            <Button
              variant='ghost'
              nativeButton={false}
              render={<a href='#top' aria-label={`${navigationData.brand} home`} />}
              className={cn(
                BUTTON_RESET,
                FOCUS_OUTLINE,
                'text-foreground hover:text-foreground flex h-auto items-center gap-2.5 rounded-none p-0! text-[16px] hover:bg-transparent',
                'leading-[1.5]'
              )}
            >
              <CereonLogo className='size-6' />
              <span className='text-[17px] font-semibold tracking-[-0.025em]'>{navigationData.brand}</span>
            </Button>

            <ul className='hidden items-center gap-9 lg:flex'>
              {navigationData.links.map(link => (
                <li key={link.label}>
                  <Button
                    variant='ghost'
                    nativeButton={false}
                    render={<a href={link.href} />}
                    className={cn(NAV_LINK, 'inline px-0!')}
                  >
                    {link.label}
                    <span aria-hidden className={cn(UNDERLINE, 'inset-x-0')} />
                  </Button>
                </li>
              ))}
            </ul>

            <div className='flex items-center gap-1 sm:gap-2'>
              <Button
                variant='ghost'
                nativeButton={false}
                render={<a href={navigationData.signIn.href} />}
                className={cn(NAV_LINK, 'hidden px-3! lg:block')}
              >
                {navigationData.signIn.label}
                <span aria-hidden className={cn(UNDERLINE, 'inset-x-3')} />
              </Button>
              <Button
                variant='ghost'
                nativeButton={false}
                render={<a href={navigationData.action.href} />}
                onPointerEnter={handleCtaEnter}
                onPointerLeave={handleCtaLeave}
                onFocus={handleCtaEnter}
                onBlur={handleCtaLeave}
                className={cn(
                  BUTTON_RESET,
                  'group/cta text-foreground/90 hover:text-foreground focus-visible:text-foreground relative ml-1 hidden h-10 items-center gap-1.5 overflow-visible rounded-full border border-white/15 pr-3.5! pl-4! text-[14px] hover:border-white/30 hover:bg-white/4 focus-visible:border-white/40 focus-visible:bg-white/4 focus-visible:outline-none min-[400px]:inline-flex',
                  'leading-[1.5]'
                )}
              >
                <BorderSignal
                  hovered={ctaHovered}
                  radius={20}
                  className='pointer-events-none absolute inset-[0.5px] h-[calc(100%-1px)]! w-[calc(100%-1px)]! overflow-visible'
                />
                {navigationData.action.label}
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                  aria-hidden
                  strokeWidth={1.8}
                  className='size-3.5 transition-transform duration-300 ease-out group-hover/cta:translate-x-[3.5px] group-focus-visible/cta:translate-x-[3.5px]'
                />
              </Button>
              <Button
                type='button'
                variant='ghost'
                aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={isMenuOpen}
                aria-controls={menuId}
                onClick={() => setIsMenuOpen(open => !open)}
                className={cn(
                  BUTTON_RESET,
                  FOCUS_OUTLINE,
                  'text-foreground/80 hover:text-foreground grid size-11 place-items-center rounded-full p-0! text-[16px] hover:bg-transparent aria-expanded:bg-transparent lg:hidden',
                  'leading-[1.5]'
                )}
              >
                {isMenuOpen ? <CloseGlyph /> : <MenuGlyph />}
              </Button>
            </div>
          </nav>

          <AnimatePresence initial={false}>
            {isMenuOpen && (
              <motion.div
                id={menuId}
                initial={reduce ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: EASE }}
                className='px-5 pb-5 sm:px-8 lg:hidden'
              >
                <ul className='flex flex-col border-t border-white/[0.07] pt-2'>
                  {[...navigationData.links, navigationData.signIn].map(link => (
                    <li key={link.label}>
                      <Button
                        variant='ghost'
                        nativeButton={false}
                        render={<a href={link.href} onClick={handleMenuClose} />}
                        className={cn(
                          BUTTON_RESET,
                          FOCUS_OUTLINE,
                          'text-foreground/75 hover:text-foreground flex h-12 w-full items-center justify-start gap-0 rounded-none px-0! text-[15px] hover:bg-transparent',
                          'leading-[1.5]'
                        )}
                      >
                        {link.label}
                      </Button>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>
    </MotionConfig>
  )
}

type HeroDataType = {
  label: string
  eyebrow: string
  title: { first: string; second: string; accent: string }
  description: { first: string; second: string }
  primary: { label: string; href: string }
}

const delayStyle = (delay: number) => ({ '--crn-delay': `${delay}s` }) as CSSProperties

type RevealProps = {
  delay: number
  className?: string
  children: ReactNode
}

// CSS entrances play from the first paint, so the copy never waits for hydration
const Reveal = ({ delay, className, children }: RevealProps) => (
  <div
    style={delayStyle(delay)}
    className={cn(
      'animate-[crn-rise_500ms_cubic-bezier(0.16,1,0.3,1)_var(--crn-delay)_backwards] motion-reduce:animate-[crn-fade_500ms_ease_var(--crn-delay)_backwards]',
      className
    )}
  >
    {children}
  </div>
)

const Line = ({ delay, children }: { delay: number; children: ReactNode }) => (
  <span className='mb-[-0.1em] block overflow-hidden pb-[0.1em]'>
    <span
      style={delayStyle(delay)}
      className='block animate-[crn-line_750ms_cubic-bezier(0.16,1,0.3,1)_var(--crn-delay)_backwards] motion-reduce:animate-none'
    >
      {children}
    </span>
  </span>
)

const PrimaryButton = ({ primary }: { primary: HeroDataType['primary'] }) => {
  const reduce = useReducedMotion()
  const targetX = useMotionValue(0)
  const targetY = useMotionValue(0)
  const x = useSpring(targetX, { stiffness: 240, damping: 20, mass: 0.5 })
  const y = useSpring(targetY, { stiffness: 240, damping: 20, mass: 0.5 })

  // Magnetic pull, capped at 5px sideways and 4px vertically
  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (reduce || event.pointerType !== 'mouse') return

    const rect = event.currentTarget.getBoundingClientRect()

    targetX.set(((event.clientX - rect.left) / rect.width - 0.5) * 10)
    targetY.set(((event.clientY - rect.top) / rect.height - 0.5) * 8)
  }

  const handlePointerLeave = () => {
    targetX.set(0)
    targetY.set(0)
  }

  return (
    <Button
      variant='ghost'
      nativeButton={false}
      render={<motion.a href={primary.href} style={{ x, y }} />}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        'group/cta bg-primary text-primary-foreground hover:text-primary-foreground relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-full border-0 pr-5! pl-6! text-[15px] font-medium tracking-normal transition-colors duration-300 hover:bg-(color:--crn-button-hover) focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-(--crn-champagne) focus-visible:outline-solid active:not-aria-[haspopup]:translate-y-0',
        'leading-[1.5]'
      )}
    >
      {/* No transition at rest, so the sweep snaps back unseen after the pointer leaves */}
      <span
        aria-hidden
        className='pointer-events-none absolute inset-y-0 left-0 w-2/5 [transform:translateX(-120%)] bg-[linear-gradient(100deg,rgb(255_255_255/0)_20%,rgb(255_255_255/0.8)_50%,rgb(255_255_255/0)_80%)] group-hover/cta:[transform:translateX(290%)] group-hover/cta:transition-transform group-hover/cta:duration-900 group-hover/cta:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:hidden'
      />
      <span className='relative'>{primary.label}</span>
      <IconPlaceholder
        lucide='ArrowRightIcon'
        tabler='IconArrowRight'
        hugeicons='ArrowRight02Icon'
        phosphor='ArrowRightIcon'
        remixicon='RiArrowRightLine'
        aria-hidden
        strokeWidth={1.8}
        className='relative size-4 transition-transform duration-300 ease-out group-hover/cta:translate-x-[3.5px]'
      />
    </Button>
  )
}

const HeroCopy = ({ heroData, progress }: { heroData: HeroDataType; progress: MotionValue<number> }) => {
  const reduce = useReducedMotion()

  // The reduced-motion check lives inside the transforms, so server and client render the same markup
  const y = useTransform(progress, value => (reduce ? 0 : -SCROLL.copyLift * Math.min(1, value / SCROLL.range)))

  const opacity = useTransform(progress, value =>
    reduce ? 1 : 1 - SCROLL.copyFade * Math.min(1, value / SCROLL.range)
  )

  return (
    <motion.div
      style={{ y, opacity }}
      className='relative z-10 mx-auto flex max-w-270 flex-col items-center px-5 pt-25 text-center sm:px-8 sm:pt-31 lg:px-14 lg:pt-29.5'
    >
      <Reveal delay={INTRO.eyebrow}>
        <p className='flex items-center gap-3 font-["Geist_Mono",ui-monospace,monospace] text-[10.5px] tracking-[0.16em] text-(--crn-ink-soft) uppercase sm:text-[11px] sm:tracking-[0.22em]'>
          <span aria-hidden className='hidden h-px w-6 bg-(--crn-champagne)/50 sm:block' />
          {heroData.eyebrow}
          <span aria-hidden className='hidden h-px w-6 bg-(--crn-champagne)/50 sm:block' />
        </p>
      </Reveal>

      <h1 className='mt-5 font-["Geist",ui-sans-serif,system-ui,sans-serif] text-[length:clamp(2.2rem,0.9rem_+_3.75vw,4.25rem)] leading-[0.99] font-medium tracking-[-0.042em] text-balance [text-shadow:0_2px_24px_rgb(7_8_10/0.6)] sm:mt-6'>
        <Line delay={INTRO.headline}>{heroData.title.first}</Line>
        <Line delay={INTRO.headline + INTRO.headlineStagger}>
          <span className='text-(--crn-ink-soft)'>{heroData.title.second}</span>
          <span className='bg-[linear-gradient(180deg,#e8d9bd_10%,#c2a57a_95%)] bg-clip-text text-transparent'>
            {heroData.title.accent}
          </span>
        </Line>
      </h1>

      <Reveal delay={INTRO.description}>
        <p className='text-muted-foreground mt-5 max-w-136 text-[15px] leading-relaxed text-pretty sm:mt-6 sm:text-[17px]'>
          {heroData.description.first} <br className='hidden sm:block' />
          {heroData.description.second}
        </p>
      </Reveal>

      <Reveal
        delay={INTRO.actions}
        className='mt-7 flex w-full max-w-80 flex-col items-stretch gap-3 sm:mt-9 sm:w-auto sm:max-w-none sm:flex-row sm:items-center'
      >
        <PrimaryButton primary={heroData.primary} />
      </Reveal>
    </motion.div>
  )
}

type HeroSectionProps = {
  navigationData: NavigationType
  heroData: HeroDataType
}

const HeroSection = ({ navigationData, heroData }: HeroSectionProps) => {
  const [isSceneOn, setIsSceneOn] = useState(false)

  const heroRef = useRef<HTMLElement>(null)
  const storeRef = useRef(createSceneStore())

  const reduce = useReducedMotion()
  const isCompact = useMedia('(max-width: 767px)', false)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })

  useMotionValueEvent(scrollYProgress, 'change', value => {
    storeRef.current.scroll = Math.min(1, Math.max(0, value / SCROLL.range))
  })

  // Waits for an idle moment so the scene never competes with hydration
  useEffect(() => {
    const handleIdle = () => setIsSceneOn(true)

    if (!('requestIdleCallback' in window)) {
      const id = setTimeout(handleIdle, 200)

      return () => clearTimeout(id)
    }

    const id = window.requestIdleCallback(handleIdle, { timeout: 1500 })

    return () => window.cancelIdleCallback(id)
  }, [])

  useEffect(() => {
    storeRef.current.reducedMotion = !!reduce
    storeRef.current.compact = isCompact
  }, [reduce, isCompact])

  // Cursor parallax: fine pointers only, and never under reduced motion
  useEffect(() => {
    const store = storeRef.current
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const root = document.documentElement

    const handlePointerMove = (event: PointerEvent) => {
      const hero = heroRef.current

      if (!hero || !fine.matches || store.reducedMotion) return

      const rect = hero.getBoundingClientRect()
      const x = Math.min(1, Math.max(-1, ((event.clientX - rect.left) / rect.width) * 2 - 1))

      const y = Math.min(
        1,
        Math.max(-1, ((event.clientY - rect.top) / Math.min(rect.height, window.innerHeight)) * 2 - 1)
      )

      store.pointer.x = x
      store.pointer.y = y

      // Resting on the copy or a button is not exploring the board
      const isOverUi = event.target instanceof Element && !!event.target.closest('h1, p, a, button, nav')

      store.pointerActive = event.clientY >= rect.top && event.clientY <= rect.bottom && !isOverUi
      store.pointerMovedAt = (performance.now() - store.mountedAt) / 1000
    }

    const handlePointerLeave = () => {
      store.pointerActive = false
      store.pointer.x = 0
      store.pointer.y = 0
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })

    // pointerleave doesn't bubble, so a listener on window would never fire
    root.addEventListener('pointerleave', handlePointerLeave)
    window.addEventListener('blur', handlePointerLeave)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      root.removeEventListener('pointerleave', handlePointerLeave)
      window.removeEventListener('blur', handlePointerLeave)
    }
  }, [])

  return (
    <MotionConfig reducedMotion='user'>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-67-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>

      <Header navigationData={navigationData} />

      <main>
        {/* svh, not vh, so a mobile URL bar never pushes the chip off screen; the floor keeps it clear of the copy */}
        <section
          id='top'
          ref={heroRef}
          aria-label={heroData.label}
          className='bg-background relative isolate min-h-[max(100svh,860px)] overflow-hidden md:min-h-[max(100svh,940px)] lg:min-h-[max(100svh,860px)]'
        >
          <div aria-hidden className='absolute inset-0 z-0'>
            {isSceneOn && (
              <Suspense fallback={null}>
                <SemiconductorScene storeRef={storeRef} compact={isCompact} />
              </Suspense>
            )}
          </div>

          <div
            aria-hidden
            className='pointer-events-none absolute inset-0 z-1 [background:linear-gradient(to_bottom,rgb(7_8_10/0.9)_0%,rgb(7_8_10/0.5)_22%,rgb(7_8_10/0)_46%),linear-gradient(to_top,rgb(7_8_10)_0%,rgb(7_8_10/0.55)_9%,rgb(7_8_10/0)_26%),radial-gradient(ellipse_75%_80%_at_50%_66%,rgb(7_8_10/0)_55%,rgb(7_8_10/0.65)_100%)]'
          />

          <div className='pointer-events-none relative z-10 [&_a]:pointer-events-auto [&_button]:pointer-events-auto'>
            <HeroCopy heroData={heroData} progress={scrollYProgress} />
          </div>
        </section>
      </main>
    </MotionConfig>
  )
}

export default HeroSection
