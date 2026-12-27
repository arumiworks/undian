'use client'

import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'

import { flushSync } from 'react-dom'

import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { useTheme } from 'next-themes'

import { cn } from '@/lib/utils'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import CircuitBoard from '@/components/shadcn-studio/blocks/hero-section-66/circuit-board'

import {
  BADGES,
  BOARD,
  BUTTON_BASE,
  EASE,
  FONTS_URL,
  KEY,
  SANS,
  STYLES,
  TERMINAL
} from '@/components/shadcn-studio/blocks/hero-section-66/data'

import IndexLogo from '@/assets/svg/index-logo'

// TypeScript 5.5's DOM types don't include the View Transitions API
type ViewTransitionDocumentType = Document & {
  startViewTransition?: (update: () => void) => unknown
}

type LinkType = { label: string; href: string }

export type NavigationType = {
  brand: string
  links: LinkType[]
  current: string
  action: LinkType
}

export type HeroDataType = {
  eyebrow: string
  title: string
  lede: string
  primary: LinkType
}

const MenuGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='MenuIcon'
    tabler='IconMenu2'
    hugeicons='Menu01Icon'
    phosphor='ListIcon'
    remixicon='RiMenuLine'
    aria-hidden
    className={className}
  />
)

const CloseGlyph = ({ className }: { className?: string }) => (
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

const SunGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='SunIcon'
    tabler='IconSun'
    hugeicons='Sun03Icon'
    phosphor='SunIcon'
    remixicon='RiSunLine'
    aria-hidden
    className={className}
  />
)

const MoonGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='MoonIcon'
    tabler='IconMoon'
    hugeicons='Moon02Icon'
    phosphor='MoonIcon'
    remixicon='RiMoonLine'
    aria-hidden
    className={className}
  />
)

const ROUND_KEY =
  'text-foreground hover:text-foreground grid size-10 place-items-center rounded-full bg-(image:--dfl-button-bg) [box-shadow:var(--dfl-raised)]'

const RULE = 'mx-1 hidden h-[18px] w-0.5 bg-(image:--dfl-rule-bg) md:block'

type Props = {
  navigationData: NavigationType
  onTheme: () => void
}

const Navbar = ({ navigationData, onTheme }: Props) => {
  const { brand, links, current, action } = navigationData

  const [open, setOpen] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)

  const raised = hovered ?? current

  useEffect(() => {
    if (!open) return

    const wide = window.matchMedia('(min-width: 768px)')

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    const handleWideChange = () => {
      if (wide.matches) setOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    wide.addEventListener('change', handleWideChange)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      wide.removeEventListener('change', handleWideChange)
    }
  }, [open])

  return (
    <header className='relative z-20 flex w-full justify-center px-(--dfl-frame) pt-3.5 max-md:pt-2.5 lg:pt-5 min-[2000px]:[@media(min-height:1200px)]:[zoom:1.3]'>
      <nav
        aria-label='Primary'
        className='flex items-center gap-1 rounded-full bg-(image:--dfl-nav-bg) p-[5px] [box-shadow:var(--dfl-carved)] max-md:w-full max-md:justify-between'
      >
        <Button
          variant='ghost'
          nativeButton={false}
          render={<a href='#dfl-home' aria-label={`${brand} home`} />}
          className={cn(
            BUTTON_BASE,
            'text-foreground hover:text-foreground inline-flex h-9 gap-[9px] rounded-full pr-3! text-[15px] font-semibold tracking-[-0.02em] [text-shadow:var(--dfl-brand-text-shadow)]',
            'leading-[1.5]'
          )}
        >
          <span className='block size-9 rounded-full [box-shadow:var(--dfl-raised)]'>
            <IndexLogo className='block size-full' />
          </span>
          <span>{brand}</span>
        </Button>

        <span aria-hidden className={RULE} />

        <ul onPointerLeave={() => setHovered(null)} className='hidden items-center gap-0.5 md:flex'>
          {links.map(link => (
            <li key={link.label}>
              <Button
                variant='ghost'
                nativeButton={false}
                render={
                  <a
                    href={link.href}
                    aria-current={link.label === current ? 'page' : undefined}
                    onPointerEnter={() => setHovered(link.label)}
                    onFocus={() => setHovered(link.label)}
                    onBlur={() => setHovered(null)}
                  />
                }
                className={cn(
                  BUTTON_BASE,
                  'relative inline-flex h-9 rounded-full px-3.5! text-[14px] tracking-[-0.01em] transition-colors duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]',
                  raised === link.label
                    ? 'text-foreground hover:text-foreground'
                    : 'text-muted-foreground hover:text-muted-foreground',
                  'leading-[1.5]'
                )}
              >
                {raised === link.label && (
                  <motion.span
                    layoutId='dfl-nav-slider'
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                    className='absolute inset-0 z-0 rounded-full bg-(image:--dfl-slider-bg) [box-shadow:var(--dfl-raised)]'
                  />
                )}
                <span className='relative z-1'>{link.label}</span>
              </Button>
            </li>
          ))}
        </ul>

        <span aria-hidden className={RULE} />

        <div className='flex items-center gap-1'>
          <Button
            type='button'
            variant='ghost'
            aria-label='Toggle theme'
            onClick={onTheme}
            className={cn(BUTTON_BASE, ROUND_KEY, 'cursor-pointer md:size-9', 'leading-[1.5]')}
          >
            <SunGlyph className='size-4 dark:hidden' />
            <MoonGlyph className='hidden size-4 dark:block' />
          </Button>

          <Button
            variant='ghost'
            nativeButton={false}
            render={<a href={action.href} />}
            className={cn(
              BUTTON_BASE,
              KEY,
              'hidden h-9 rounded-full px-4! text-[14px] md:inline-flex',
              'leading-[1.5]'
            )}
          >
            {action.label}
          </Button>

          <Button
            type='button'
            variant='ghost'
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls='dfl-mobile-menu'
            onClick={() => setOpen(value => !value)}
            className={cn(BUTTON_BASE, ROUND_KEY, 'md:hidden', 'leading-[1.5]')}
          >
            {open ? <CloseGlyph className='size-[18px]' /> : <MenuGlyph className='size-[18px]' />}
          </Button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.nav
            id='dfl-mobile-menu'
            aria-label='Primary'
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.16 } }}
            transition={{ duration: 0.26, ease: EASE }}
            className='absolute inset-x-(--dfl-frame) top-[calc(100%+10px)] rounded-[20px] bg-(color:--dfl-menu-bg) p-2 [box-shadow:var(--dfl-menu-shadow)] backdrop-blur-[14px] md:hidden'
          >
            <ul>
              {links.map(link => (
                <li key={link.label}>
                  <Button
                    variant='ghost'
                    nativeButton={false}
                    render={
                      <a
                        href={link.href}
                        aria-current={link.label === current ? 'page' : undefined}
                        onClick={() => setOpen(false)}
                      />
                    }
                    className={cn(
                      BUTTON_BASE,
                      'text-foreground hover:text-foreground flex min-h-12 w-full justify-start rounded-[12px] px-3.5! text-[16px] hover:bg-(color:--dfl-menu-hover) aria-[current=page]:bg-(color:--dfl-menu-hover)',
                      'leading-[1.5]'
                    )}
                  >
                    {link.label}
                  </Button>
                </li>
              ))}
            </ul>
            <Button
              variant='ghost'
              nativeButton={false}
              render={<a href={action.href} onClick={() => setOpen(false)} />}
              className={cn(BUTTON_BASE, KEY, 'mt-1.5 flex w-full', 'leading-[1.5]')}
            >
              {action.label}
            </Button>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

const BlocksGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='BlocksIcon'
    tabler='IconBlocks'
    hugeicons='BlockGameIcon'
    phosphor='SquaresFourIcon'
    remixicon='RiGalleryView2'
    aria-hidden
    strokeWidth={1.8}
    className={className}
  />
)

const DIAL_VARS = {
  '--dfl-board-w': BOARD.width,
  '--dfl-board-h': BOARD.height,
  '--dfl-board-max': `${BOARD.maxWidth}px`,
  '--dfl-board-phone': BOARD.phoneWidth,
  '--dfl-board-lift': BOARD.lift,
  '--dfl-board-lift-short': BOARD.liftShort,
  '--dfl-board-gap': `${BOARD.bottomGap}px`,
  '--dfl-board-rise': BOARD.rise,
  '--dfl-term-top': TERMINAL.top,
  '--dfl-term-rows': TERMINAL.rows,
  '--dfl-chip': BOARD.chip,
  '--dfl-chip-min': `${BOARD.chipMin}px`,
  '--dfl-chip-min-phone': `${BOARD.chipMinPhone}px`,
  '--dfl-hub': BOARD.hub.size,
  '--dfl-hub-min': `${BOARD.hubMin}px`,
  '--dfl-hub-y': BOARD.hub.y,
  '--dfl-badge-gap': BADGES.gap
} as CSSProperties

// The copy's sizes live here because the board works out where the copy ends from them, without measuring
const LAYOUT_VARS =
  '[--dfl-actions-mt:clamp(1.25rem,3.2dvh,2rem)] [--dfl-copy-end:calc(var(--dfl-head-h)*var(--dfl-zoom-head)_+_var(--dfl-copy-pt)_+_28px*var(--dfl-zoom-copy)_+_var(--dfl-title-mt)_+_var(--dfl-title-fs)*1.05_+_var(--dfl-lede-mt)_+_var(--dfl-lede-fs)*1.5*var(--dfl-lede-lines)_+_(var(--dfl-actions-mt)_+_44px)*var(--dfl-zoom-copy))] [--dfl-copy-pt:clamp(2.5rem,10dvh,6.5rem)] [--dfl-frame:12px] [--dfl-head-h:64px] [--dfl-lede-fs:clamp(1rem,0.9rem_+_0.3vw,1.375rem)] [--dfl-lede-lines:3] [--dfl-lede-mt:clamp(0.875rem,2dvh,1.25rem)] [--dfl-radius:22px] [--dfl-title-fs:clamp(2.25rem,min(1rem_+_3.4vw,7.4dvh),4.75rem)] [--dfl-title-mt:clamp(1rem,2.4dvh,1.5rem)] [--dfl-zoom-copy:1] [--dfl-zoom-head:1] max-md:[--dfl-actions-mt:1rem] max-md:[--dfl-lede-mt:0.625rem] max-md:[--dfl-title-mt:0.75rem] max-md:[@media(max-height:760px)]:[--dfl-actions-mt:0.75rem] max-md:[@media(max-height:760px)]:[--dfl-lede-fs:0.875rem] max-md:[@media(max-height:760px)]:[--dfl-title-fs:2rem] sm:[--dfl-frame:16px] sm:[--dfl-radius:28px] md:[--dfl-head-h:60px] lg:[--dfl-head-h:66px] lg:[--dfl-lede-lines:2] lg:[--dfl-radius:36px] lg:[@media(max-height:880px)]:[--dfl-copy-pt:5.5dvh] md:max-lg:[--dfl-copy-pt:clamp(1.25rem,4.5dvh,3.5rem)] min-[2000px]:[@media(min-height:1200px)]:[--dfl-zoom-copy:1.25] min-[2000px]:[@media(min-height:1200px)]:[--dfl-zoom-head:1.3]'

const ZOOM = 'min-[2000px]:[@media(min-height:1200px)]:[zoom:1.25]'

const HeroCopy = ({ heroData }: { heroData: HeroDataType }) => (
  <div className='relative z-10 flex max-w-[60rem] flex-col items-center px-6 pt-(--dfl-copy-pt) text-center max-md:my-auto max-md:pt-3 max-md:pb-2'>
    <Badge
      variant='ghost'
      className={cn(
        'h-7 gap-1.5 rounded-full border-0 bg-(image:--dfl-eyebrow-bg) py-0 pr-3 pl-2.5 text-[13px] font-medium text-(color:--dfl-eyebrow-ink) [box-shadow:var(--dfl-raised)]',
        ZOOM,
        'leading-[1.5]'
      )}
    >
      <BlocksGlyph className='size-3.5 text-(--dfl-muted)' />
      {heroData.eyebrow}
    </Badge>

    <h1
      id='dfl-title'
      className={cn(
        'text-foreground mt-(--dfl-title-mt) text-[length:var(--dfl-title-fs)] font-medium tracking-[-0.035em] text-balance [text-shadow:var(--dfl-title-text-shadow)]',
        SANS,
        'leading-[1.05]'
      )}
    >
      {heroData.title}
    </h1>

    <p className='text-muted-foreground mt-(--dfl-lede-mt) max-w-[27em] text-[length:var(--dfl-lede-fs)] leading-[1.5] tracking-[-0.01em] text-balance [text-shadow:var(--dfl-lede-text-shadow)] md:max-lg:max-w-[21.5em]'>
      {heroData.lede}
    </p>

    <div className={cn('mt-(--dfl-actions-mt)', ZOOM)}>
      <Button
        variant='ghost'
        nativeButton={false}
        render={<a href={heroData.primary.href} />}
        className={cn(BUTTON_BASE, KEY, 'leading-[1.5]')}
      >
        {heroData.primary.label}
      </Button>
    </div>
  </div>
)

type HeroSectionProps = {
  navigationData: NavigationType
  heroData: HeroDataType
}

const HeroSection = ({ navigationData, heroData }: HeroSectionProps) => {
  const { resolvedTheme, setTheme } = useTheme()

  const handleTheme = () => {
    const next = resolvedTheme === 'dark' ? 'light' : 'dark'

    const viewDocument = document as ViewTransitionDocumentType

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !viewDocument.startViewTransition) {
      setTheme(next)

      return
    }

    viewDocument.startViewTransition(() => flushSync(() => setTheme(next)))
  }

  return (
    <MotionConfig reducedMotion='user'>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-66-styles' precedence='default'>
        {STYLES}
      </style>
      <section
        id='dfl-home'
        aria-labelledby='dfl-title'
        style={DIAL_VARS}
        className={cn('bg-background text-foreground min-h-dvh w-full p-(--dfl-frame) antialiased', SANS, LAYOUT_VARS)}
      >
        <div className='[container-type:inline-size] relative isolate flex min-h-[max(calc(100dvh_-_var(--dfl-frame)*2),700px)] flex-col items-center overflow-hidden rounded-(--dfl-radius) bg-(color:--dfl-panel) [box-shadow:var(--dfl-panel-shadow)] md:h-[calc(100dvh_-_var(--dfl-frame)*2)] md:min-h-[640px] md:max-lg:[--dfl-term-rows:5] md:max-lg:[@media(max-height:820px)]:[--dfl-term-rows:3]! lg:[@media(max-height:880px)]:[--dfl-term-rows:4]! md:[@media(orientation:portrait)_and_(min-height:1000px)]:[--dfl-term-rows:9]!'>
          <div aria-hidden className='pointer-events-none absolute inset-0 -z-1 bg-(image:--dfl-surface-bg)'>
            <span
              data-dfl-grain
              className='absolute inset-0 [opacity:var(--dfl-grain-opacity)] [mix-blend-mode:var(--dfl-grain-blend)]'
            />
          </div>
          <CircuitBoard />
          <Navbar navigationData={navigationData} onTheme={handleTheme} />
          <HeroCopy heroData={heroData} />
        </div>
      </section>
    </MotionConfig>
  )
}

export default HeroSection
