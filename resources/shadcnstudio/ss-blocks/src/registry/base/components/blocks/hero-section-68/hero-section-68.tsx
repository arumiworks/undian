'use client'

import { Fragment, useEffect, useId, useRef, useState } from 'react'
import type { MouseEvent } from 'react'

import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useMedia } from 'react-use'

import { cn } from '@/lib/utils'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  EASE_OUT,
  FOCUS,
  FONTS_URL,
  KEYFRAMES,
  LAST_STEP,
  LEDGER,
  NO_SCRIPT_STYLES,
  TIMING
} from '@/components/shadcn-studio/blocks/hero-section-68/data'
import ProcessCard from '@/components/shadcn-studio/blocks/hero-section-68/process-card'
import StreamCanvas from '@/components/shadcn-studio/blocks/hero-section-68/stream-canvas'
import type { StreamApiType } from '@/components/shadcn-studio/blocks/hero-section-68/stream-canvas'

import ArclineLogo from '@/assets/svg/arcline-logo'

type LinkType = {
  label: string
  href: string
}

type NavigationType = {
  brand: { name: string; href: string }
  links: LinkType[]
  current: string
  signIn: LinkType
  action: LinkType
}

type HeroDataType = {
  eyebrow: string
  title: { first: string; lead: string; highlight: string }
  description: string
  primary: LinkType
  secondary: LinkType
}

const INSET = 'px-4 sm:px-7 lg:px-10'

const BUTTON_RESET = 'border-0 bg-transparent tracking-normal active:not-aria-[haspopup]:translate-y-0'

const GLASS =
  'bg-[color-mix(in_srgb,var(--arc-panel)_72%,transparent)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent),0_8px_24px_-12px_rgb(0_0_0/0.8)] backdrop-blur-[12px] backdrop-saturate-140'

const ACTION_BASE =
  'group/action relative isolate inline-flex items-center overflow-hidden rounded-[10px] border-0 font-semibold tracking-normal transition-[transform,background-color,box-shadow] duration-300 ease-[ease] active:[transform:scale(0.97)] active:not-aria-[haspopup]:translate-y-0 before:absolute before:inset-0 before:-z-1 before:[translate:-120%_0] before:bg-[linear-gradient(105deg,transparent_35%,var(--arc-sweep)_50%,transparent_65%)] before:transition-[translate] before:duration-800 before:ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:before:[translate:120%_0] motion-reduce:before:hidden'

const ACTION_VARIANTS = {
  primary:
    'bg-primary text-primary-foreground hover:text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.45),inset_0_-1px_0_rgb(0_0_0/0.12),0_10px_30px_-12px_color-mix(in_srgb,color-mix(in_srgb,var(--primary),var(--arc-hot))_75%,transparent)] [--arc-sweep:rgb(255_255_255/0.55)] hover:bg-[color-mix(in_srgb,var(--primary)_86%,white)] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.5),inset_0_-1px_0_rgb(0_0_0/0.12),0_14px_40px_-10px_color-mix(in_srgb,color-mix(in_srgb,var(--primary),var(--arc-hot))_95%,transparent)]',
  secondary:
    'text-foreground hover:text-foreground bg-[color-mix(in_srgb,var(--arc-panel)_55%,transparent)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_14%,transparent)] backdrop-blur-[8px] [--arc-sweep:color-mix(in_srgb,var(--foreground)_12%,transparent)] hover:bg-[color-mix(in_srgb,var(--foreground)_7%,transparent)] hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--primary)_45%,transparent),0_10px_30px_-14px_color-mix(in_srgb,color-mix(in_srgb,var(--primary),var(--arc-hot))_50%,transparent)]'
}

const ACTION_SIZES = {
  md: 'h-10 gap-2 px-4! text-[14px]',
  lg: 'h-12 gap-2.5 px-5! text-[15px] max-sm:h-11 max-sm:px-4! max-sm:text-[14px]'
}

// Two copies of each icon: on hover one slides out the way it points and the other follows it in
const SWAP_MOTION = {
  arrow: ['group-hover/action:translate-x-full', '-translate-x-full group-hover/action:translate-x-0'],
  'arrow-up': [
    'group-hover/action:translate-x-full group-hover/action:-translate-y-full',
    '-translate-x-full translate-y-full group-hover/action:translate-x-0 group-hover/action:translate-y-0'
  ],
  play: ['group-hover/action:scale-0', 'scale-0 group-hover/action:scale-100']
}

type IconNameType = keyof typeof SWAP_MOTION

const ActionIcon = ({ icon, className }: { icon: IconNameType; className: string }) => {
  if (icon === 'play') {
    return (
      <IconPlaceholder
        lucide='PlayIcon'
        tabler='IconPlayerPlay'
        hugeicons='PlayIcon'
        phosphor='PlayIcon'
        remixicon='RiPlayLine'
        aria-hidden
        className={cn(className, 'fill-current')}
      />
    )
  }

  if (icon === 'arrow-up') {
    return (
      <IconPlaceholder
        lucide='ArrowUpRightIcon'
        tabler='IconArrowUpRight'
        hugeicons='ArrowUpRight01Icon'
        phosphor='ArrowUpRightIcon'
        remixicon='RiArrowRightUpLine'
        aria-hidden
        className={className}
      />
    )
  }

  return (
    <IconPlaceholder
      lucide='ArrowRightIcon'
      tabler='IconArrowRight'
      hugeicons='ArrowRight02Icon'
      phosphor='ArrowRightIcon'
      remixicon='RiArrowRightLine'
      aria-hidden
      className={className}
    />
  )
}

type ActionButtonProps = {
  link: LinkType
  variant?: keyof typeof ACTION_VARIANTS
  size?: keyof typeof ACTION_SIZES
  icon?: IconNameType
  className?: string
}

const ActionButton = ({ link, variant = 'primary', size = 'lg', icon = 'arrow', className }: ActionButtonProps) => (
  <Button
    variant='ghost'
    nativeButton={false}
    render={<a href={link.href} />}
    className={cn(ACTION_BASE, ACTION_VARIANTS[variant], ACTION_SIZES[size], FOCUS, className, 'leading-[1.5]')}
  >
    <span className='relative'>{link.label}</span>
    <span
      aria-hidden
      className={cn(
        'relative block size-4 overflow-hidden transition-colors duration-300',
        variant === 'secondary' && 'group-hover/action:text-primary'
      )}
    >
      {SWAP_MOTION[icon].map(motionClass => (
        <ActionIcon
          key={motionClass}
          icon={icon}
          className={cn('absolute inset-0 size-4 transition-transform duration-300 ease-out', motionClass)}
        />
      ))}
    </span>
  </Button>
)

const Navbar = ({ navigationData }: { navigationData: NavigationType }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)

  const menuId = useId()

  useEffect(() => {
    if (!isMenuOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  // data-stream-top: the shader starts pouring the streams from the header's lower edge
  return (
    <header data-stream-top className='relative z-20'>
      <motion.nav
        data-arc-reveal
        aria-label='Main'
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        className={cn(INSET, 'relative flex h-[68px] items-center justify-between')}
      >
        <Button
          variant='ghost'
          nativeButton={false}
          render={<a href={navigationData.brand.href} />}
          className={cn(
            BUTTON_RESET,
            FOCUS,
            'group/brand text-foreground hover:text-foreground flex h-auto items-center gap-2.5 rounded-[8px] p-0! text-[17px] font-semibold hover:bg-transparent',
            'leading-[1.5]'
          )}
        >
          <span className='grid size-8 place-items-center rounded-[9px] bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--primary)_22%,transparent)]'>
            <ArclineLogo className='text-primary size-5 transition-transform duration-500 group-hover/brand:rotate-90' />
          </span>
          <span className='tracking-[-0.02em]'>{navigationData.brand.name}</span>
        </Button>

        <ul
          onPointerLeave={() => setHovered(null)}
          className={cn(GLASS, 'absolute left-1/2 hidden -translate-x-1/2 items-center rounded-[12px] p-1 lg:flex')}
        >
          {navigationData.links.map(link => {
            const isCurrent = link.label === navigationData.current

            return (
              <li key={link.label} className='relative'>
                {hovered === link.label && (
                  <motion.span
                    layoutId='hero-section-68-nav-hover'
                    transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                    className='absolute inset-0 rounded-[9px] bg-white/7'
                  />
                )}
                <Button
                  variant='ghost'
                  nativeButton={false}
                  render={<a href={link.href} aria-current={isCurrent ? 'page' : undefined} />}
                  onPointerEnter={() => setHovered(link.label)}
                  onFocus={() => setHovered(link.label)}
                  onBlur={() => setHovered(null)}
                  className={cn(
                    BUTTON_RESET,
                    FOCUS,
                    'text-foreground/70 hover:text-foreground aria-[current=page]:text-foreground relative flex h-auto items-center gap-1.5 rounded-[9px] px-3.5! py-2 text-[13.5px] font-medium transition-colors hover:bg-transparent',
                    'leading-[1.5]'
                  )}
                >
                  {isCurrent && <span aria-hidden className='bg-primary size-1 rounded-full' />}
                  {link.label}
                </Button>
              </li>
            )
          })}
        </ul>

        <div className='flex items-center gap-2 sm:gap-3'>
          <Button
            variant='ghost'
            nativeButton={false}
            render={<a href={navigationData.signIn.href} />}
            className={cn(
              BUTTON_RESET,
              FOCUS,
              'text-foreground/80 hover:text-foreground hidden h-auto rounded-[6px] bg-[linear-gradient(currentColor,currentColor)] bg-size-[0_1px] bg-position-[0_85%] bg-no-repeat px-1! py-2 text-[14px] font-medium transition-[background-size,color] duration-300 ease-[ease] hover:bg-transparent hover:bg-size-[100%_1px] sm:inline',
              'leading-[1.5]'
            )}
          >
            {navigationData.signIn.label}
          </Button>
          <ActionButton link={navigationData.action} size='md' icon='arrow-up' className='max-sm:hidden' />
          <Button
            type='button'
            variant='ghost'
            aria-expanded={isMenuOpen}
            aria-controls={menuId}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setIsMenuOpen(open => !open)}
            className={cn(
              BUTTON_RESET,
              FOCUS,
              GLASS,
              'text-foreground hover:text-foreground grid size-10 cursor-pointer place-items-center rounded-[10px] p-0! text-[16px] font-normal hover:bg-[color-mix(in_srgb,var(--arc-panel)_72%,transparent)] aria-expanded:bg-[color-mix(in_srgb,var(--arc-panel)_72%,transparent)] lg:hidden',
              'leading-[1.5]'
            )}
          >
            {isMenuOpen ? (
              <IconPlaceholder
                lucide='XIcon'
                tabler='IconX'
                hugeicons='Cancel01Icon'
                phosphor='XIcon'
                remixicon='RiCloseLine'
                aria-hidden
                className='size-5'
              />
            ) : (
              <IconPlaceholder
                lucide='MenuIcon'
                tabler='IconMenu2'
                hugeicons='Menu01Icon'
                phosphor='ListIcon'
                remixicon='RiMenuLine'
                aria-hidden
                className='size-5'
              />
            )}
          </Button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id={menuId}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            className='absolute inset-x-3 top-full mt-2 rounded-[14px] border border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] p-2 shadow-[0_24px_48px_-28px_rgb(0_0_0/0.8)] [background:linear-gradient(180deg,rgb(255_255_255/0.025),transparent_38%),color-mix(in_srgb,var(--card)_97%,transparent)] lg:hidden'
          >
            <ul>
              {navigationData.links.map(link => {
                const isCurrent = link.label === navigationData.current

                return (
                  <li key={link.label}>
                    <Button
                      variant='ghost'
                      nativeButton={false}
                      render={
                        <a
                          href={link.href}
                          aria-current={isCurrent ? 'page' : undefined}
                          onClick={() => setIsMenuOpen(false)}
                        />
                      }
                      className={cn(
                        BUTTON_RESET,
                        FOCUS,
                        'text-muted-foreground hover:text-foreground aria-[current=page]:text-foreground flex h-auto w-full items-center justify-between rounded-[10px] px-3! py-3 text-[16px] font-normal transition-colors hover:bg-white/5',
                        'leading-[1.5]'
                      )}
                    >
                      {link.label}
                      {isCurrent && <span className='bg-primary size-1.5 rounded-full' />}
                    </Button>
                  </li>
                )
              })}
            </ul>
            <div className='mt-2 flex items-center justify-between gap-3 border-t border-white/8 px-1 pt-3 pb-1'>
              <Button
                variant='ghost'
                nativeButton={false}
                render={<a href={navigationData.signIn.href} />}
                className={cn(
                  BUTTON_RESET,
                  FOCUS,
                  'text-foreground/80 hover:text-foreground h-auto rounded-[6px] px-2! py-2.5 text-[15px] font-normal hover:bg-transparent',
                  'leading-[1.5]'
                )}
              >
                {navigationData.signIn.label}
              </Button>
              <ActionButton link={navigationData.action} size='md' icon='arrow-up' />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 14, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { duration: 0.7, delay: TIMING.copyDelay + delay, ease: EASE_OUT }
})

// data-copy-box: the shader dims the streams behind this box so they never cross the headline at full strength
const HeroCopy = ({ heroData, titleId }: { heroData: HeroDataType; titleId: string }) => {
  const words = heroData.title.first.split(' ')

  return (
    <div data-copy-box className='flex max-w-[920px] flex-col items-center text-center'>
      <motion.p data-arc-reveal {...rise(0)} className='flex'>
        <Badge
          variant='ghost'
          className='text-foreground/85 inline-flex h-auto items-center gap-2 overflow-visible rounded-full border-0 bg-[color-mix(in_srgb,var(--arc-panel)_60%,transparent)] py-1 pr-3! pl-1! text-[12px] leading-[1.5] font-medium shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)]'
        >
          <span aria-hidden className='bg-primary/15 grid size-5 place-items-center rounded-full'>
            <span className='bg-primary text-primary relative size-1.5 rounded-full after:absolute after:inset-0 after:animate-[arc-live_1.8s_ease-out_infinite] after:rounded-[inherit] after:bg-current after:will-change-[transform,opacity] motion-reduce:after:hidden' />
          </span>
          {heroData.eyebrow}
        </Badge>
      </motion.p>

      <h1
        id={titleId}
        className='mt-[clamp(12px,2.2vh,20px)] font-["Inter_Tight",ui-sans-serif,system-ui,sans-serif] text-[length:clamp(2.5rem,min(1rem_+_4.4vw,8.4vh),5rem)] leading-[1.02] font-semibold tracking-[-0.042em] text-balance'
      >
        <span className='block'>
          {words.map((word, index) => (
            <Fragment key={`${word}-${index}`}>
              {index > 0 && ' '}
              <motion.span data-arc-reveal {...rise(0.06 + index * 0.06)} className='inline-block'>
                {word}
              </motion.span>
            </Fragment>
          ))}
        </span>
        {/* The lead word rides with the highlight, so a narrow screen never strands it on its own line */}
        <motion.span data-arc-reveal {...rise(0.06 + words.length * 0.06)} className='block'>
          {heroData.title.lead}{' '}
          <span className='text-primary animate-[arc-sheen_1.6s_cubic-bezier(0.45,0,0.25,1)_1.5s_both] bg-[linear-gradient(100deg,var(--primary)_0%,var(--primary)_42%,color-mix(in_srgb,var(--primary)_20%,white)_50%,var(--primary)_58%,var(--primary)_100%)] bg-size-[300%_100%] bg-clip-text bg-position-[100%_0] [-webkit-text-fill-color:transparent] motion-reduce:animate-none motion-reduce:bg-position-[0_0]'>
            {heroData.title.highlight}
          </span>
        </motion.span>
      </h1>

      <motion.p
        data-arc-reveal
        {...rise(0.55)}
        className='text-muted-foreground mt-[clamp(10px,2vh,18px)] max-w-[540px] text-[15px] leading-[1.6] text-pretty sm:text-[17px]'
      >
        {heroData.description}
      </motion.p>

      <motion.div
        data-arc-reveal
        {...rise(0.68)}
        className='mt-[clamp(18px,3.4vh,30px)] flex flex-wrap items-center justify-center gap-2.5 sm:gap-3'
      >
        <ActionButton link={heroData.primary} />
        <ActionButton link={heroData.secondary} variant='secondary' icon='play' />
      </motion.div>
    </div>
  )
}

type HeroSectionProps = {
  navigationData: NavigationType
  heroData: HeroDataType
}

const HeroSection = ({ navigationData, heroData }: HeroSectionProps) => {
  const [{ cycle, step }, setProgress] = useState({ cycle: 0, step: 0 })
  const [isActive, setIsActive] = useState(true)

  const titleId = useId()
  const sectionRef = useRef<HTMLElement>(null)
  const streamRef = useRef<StreamApiType>(null)

  // How far into which cycle the loop had run when it last paused, in ms
  const elapsedRef = useRef({ cycle: 0, ms: 0 })

  const isReducedMotion = useMedia('(prefers-reduced-motion: reduce)', false)

  const payment = LEDGER.payments[cycle % LEDGER.payments.length]

  useEffect(() => {
    const section = sectionRef.current

    if (!section) return

    let isVisible = true

    const update = () => setIsActive(isVisible && !document.hidden)

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      update()
    })

    observer.observe(section)
    document.addEventListener('visibilitychange', update)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  // A pause keeps the time already run in this cycle, so the loop picks up where it stopped
  useEffect(() => {
    if (isReducedMotion || !isActive) return

    const toMs = (seconds: number) => seconds * 1000
    const start = cycle === 0 ? toMs(TIMING.loopDelay) : 0
    const elapsed = elapsedRef.current.cycle === cycle ? elapsedRef.current.ms : 0
    const begun = performance.now() - elapsed

    const schedule = (run: () => void, at: number) => (at > elapsed ? window.setTimeout(run, at - elapsed) : undefined)

    const timers = [
      ...LEDGER.steps
        .slice(1)
        .map((_, index) =>
          schedule(() => setProgress({ cycle, step: index + 1 }), start + toMs(LEDGER.stepSeconds) * (index + 1))
        ),
      schedule(
        () => setProgress({ cycle: cycle + 1, step: 0 }),
        start + toMs(LEDGER.stepSeconds) * LAST_STEP + toMs(LEDGER.holdSeconds)
      )
    ]

    return () => {
      elapsedRef.current = { cycle, ms: performance.now() - begun }
      timers.forEach(timer => window.clearTimeout(timer))
    }
  }, [cycle, isReducedMotion, isActive])

  const handleHeroClick = (event: MouseEvent<HTMLElement>) => {
    if (event.target instanceof Element && event.target.closest('[data-ui], a, button, nav')) return

    streamRef.current?.surge()
  }

  return (
    <MotionConfig reducedMotion='user'>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-68-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>
      <noscript>
        <style>{NO_SCRIPT_STYLES}</style>
      </noscript>

      <main>
        <section
          ref={sectionRef}
          aria-labelledby={titleId}
          onClick={handleHeroClick}
          className='relative isolate flex h-dvh min-h-[600px] flex-col overflow-hidden bg-(color:--arc-panel)'
        >
          {/* The streams drawn in CSS: shown until the live ones pour in, and kept if WebGL2 is missing */}
          <span
            aria-hidden
            className='absolute inset-0 -z-20 [background:radial-gradient(22%_14%_at_50%_84px,color-mix(in_srgb,color-mix(in_srgb,var(--primary),var(--foreground))_28%,transparent),transparent_72%),radial-gradient(34%_34%_at_50%_6%,color-mix(in_srgb,color-mix(in_srgb,var(--primary),var(--arc-hot))_16%,transparent),transparent_75%),radial-gradient(60%_34%_at_50%_100%,color-mix(in_srgb,var(--primary)_18%,transparent),transparent_72%)] after:absolute after:inset-0 after:[mask-image:radial-gradient(26%_30%_at_50%_4%,#000,transparent_75%),radial-gradient(52%_42%_at_50%_100%,#000_10%,transparent_75%)] after:opacity-55 after:[background:radial-gradient(circle,color-mix(in_srgb,var(--primary)_55%,transparent)_0.75px,transparent_1.15px)_0_0/3px_3px]'
          />
          <StreamCanvas apiRef={streamRef} reduce={isReducedMotion} />

          <Navbar navigationData={navigationData} />

          <div
            className={cn(
              INSET,
              'relative flex min-h-0 flex-1 flex-col items-center justify-center pb-[clamp(20px,6vh,72px)]'
            )}
          >
            <HeroCopy heroData={heroData} titleId={titleId} />

            <div className='mt-[clamp(22px,4.5vh,44px)] flex w-full justify-center'>
              <ProcessCard step={isReducedMotion ? LAST_STEP : step} payment={payment} />
            </div>
          </div>
        </section>
      </main>
    </MotionConfig>
  )
}

export default HeroSection
