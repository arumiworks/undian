'use client'

// React Imports
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

// Third-party Imports
import { AnimatePresence, motion } from 'motion/react'
import { useTheme } from 'next-themes'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import SonaVoiceMark from '@/assets/svg/sona-voice-mark'
import { Button } from '@/components/ui/button'
import {
  ArrowRightGlyph,
  ChevronDownGlyph,
  MenuGlyph,
  MoonGlyph,
  NAV_ICONS,
  PlayGlyph,
  SunGlyph,
  XGlyph
} from '@/components/shadcn-studio/blocks/hero-section-61/icons'

// Data Imports
import {
  BRAND,
  DISPLAY,
  EASE,
  FOCUS,
  FRAME,
  INSET,
  MONO,
  NAV,
  SCENARIO_EVENT
} from '@/components/shadcn-studio/blocks/hero-section-61/data'
import type { NavItemType, NavMenuType } from '@/components/shadcn-studio/blocks/hero-section-61/data'

// Hook Imports
import { useReducedMotion } from '@/components/shadcn-studio/blocks/hero-section-61/hooks'

const slug = (label: string) => label.toLowerCase().replace(/\s+/g, '-')

const GHOST =
  'h-auto gap-0 rounded-none border-0 bg-transparent p-0! text-base leading-[1.5] font-normal active:not-aria-[haspopup]:translate-y-0'

const NavDropdown = ({ id, menu, onPick }: { id: string; menu: NavMenuType; onPick: (item: NavItemType) => void }) => {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: reduceMotion ? 0 : 8, scale: reduceMotion ? 1 : 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: reduceMotion ? 0 : 6, scale: reduceMotion ? 1 : 0.98 }}
      transition={{ duration: 0.2, ease: EASE }}
      className='absolute top-full left-1/2 z-50 w-[32rem] origin-top -translate-x-1/2 pt-3'
    >
      <div className='border-border bg-card overflow-hidden rounded-[24px] border p-2 shadow-[0_24px_50px_-24px_var(--sn-shadow),0_2px_6px_-2px_var(--sn-shadow-soft)]'>
        <p className={cn(MONO, 'px-3 pt-2 pb-2.5 text-[10px] tracking-[0.18em] text-(--sn-mute) uppercase')}>
          {menu.intro}
        </p>

        <ul className='grid grid-cols-2 gap-1'>
          {menu.items.map(item => {
            const Icon = NAV_ICONS[item.icon]

            return (
              <li key={item.title}>
                <Button
                  variant='ghost'
                  render={<a href='#' />}
                  nativeButton={false}
                  onClick={event => {
                    if (item.scenario) event.preventDefault()
                    onPick(item)
                  }}
                  className={cn(
                    GHOST,
                    FOCUS,
                    'group hover:bg-background/70 w-full items-start justify-start gap-3 rounded-[16px] p-3! text-left whitespace-normal transition-colors duration-200 ease-[ease]'
                  )}
                >
                  <span className='bg-primary/12 text-primary group-hover:bg-primary group-hover:text-primary-foreground grid size-10 shrink-0 place-items-center rounded-[12px] transition-colors duration-200 dark:text-(--sn-end)'>
                    <Icon className='size-[18px]' />
                  </span>
                  <span className='min-w-0'>
                    <span className='text-foreground flex items-center gap-1.5 text-[14px] font-medium'>
                      {item.title}
                      {item.scenario && (
                        <PlayGlyph className='text-primary size-3 fill-current opacity-0 transition-opacity duration-200 group-hover:opacity-100 dark:text-(--sn-end)' />
                      )}
                    </span>
                    <span className='text-muted-foreground mt-0.5 block text-[12.5px] leading-snug'>{item.text}</span>
                  </span>
                </Button>
              </li>
            )
          })}
        </ul>

        <div className='bg-background/60 mt-2 flex items-center justify-between gap-4 rounded-[16px] px-4 py-3'>
          <span className='text-muted-foreground text-[12.5px]'>{menu.footer.text}</span>
          <Button
            variant='ghost'
            render={<a href='#' />}
            nativeButton={false}
            className={cn(
              GHOST,
              FOCUS,
              'group text-foreground hover:text-primary gap-1.5 text-[13px] font-medium transition-colors duration-200 ease-[ease]'
            )}
          >
            {menu.footer.link}
            <ArrowRightGlyph className='size-3.5 transition-transform duration-200 group-hover:translate-x-0.5' />
          </Button>
        </div>
      </div>
    </motion.div>
  )
}

const subscribe = () => () => {}

const ThemeToggle = () => {
  const { resolvedTheme, setTheme } = useTheme()

  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )

  const dark = mounted && resolvedTheme === 'dark'
  const next = dark ? 'light' : 'dark'

  return (
    <Button
      type='button'
      variant='ghost'
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      onClick={() => setTheme(next)}
      className={cn(
        GHOST,
        FOCUS,
        'text-muted-foreground hover:bg-border/60 hover:text-foreground relative size-10 cursor-pointer justify-center overflow-hidden rounded-full transition-colors duration-200 ease-[ease]'
      )}
    >
      <AnimatePresence initial={false} mode='wait'>
        <motion.span
          key={dark ? 'dark' : 'light'}
          initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
          transition={{ duration: 0.25 }}
          className='grid place-items-center'
        >
          {dark ? (
            <SunGlyph className='size-[18px]' strokeWidth={1.8} />
          ) : (
            <MoonGlyph className='size-[18px]' strokeWidth={1.8} />
          )}
        </motion.span>
      </AnimatePresence>
    </Button>
  )
}

const Header = () => {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropdown, setDropdown] = useState<string | null>(null)
  const [mobileSection, setMobileSection] = useState<string | null>(null)

  const headerRef = useRef<HTMLElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const closeTimer = useRef(0)
  const hoverOpenedAt = useRef(0)

  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > NAV.solidAfter)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const header = headerRef.current
    const root = header?.closest<HTMLElement>('[data-sn-root]')

    if (!header || !root) return

    const measure = () => root.style.setProperty('--sn-nav-space', `${header.offsetHeight}px`)
    const observer = new ResizeObserver(measure)

    measure()
    observer.observe(header)
    window.addEventListener('resize', measure)
    document.fonts?.ready.then(measure)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return

    const handleKey = (event: KeyboardEvent) => event.key === 'Escape' && setMenuOpen(false)

    const wide = window.matchMedia('(min-width: 1024px)')
    const handleWide = () => wide.matches && setMenuOpen(false)

    document.addEventListener('keydown', handleKey)
    wide.addEventListener('change', handleWide)

    return () => {
      document.removeEventListener('keydown', handleKey)
      wide.removeEventListener('change', handleWide)
    }
  }, [menuOpen])

  useEffect(() => {
    if (!dropdown) return

    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return

      listRef.current?.querySelector<HTMLButtonElement>(`[aria-controls='sn-menu-${slug(dropdown)}']`)?.focus()
      setDropdown(null)
    }

    const handlePress = (event: PointerEvent) => {
      if (!listRef.current?.contains(event.target as Node)) setDropdown(null)
    }

    document.addEventListener('keydown', handleKey)
    document.addEventListener('pointerdown', handlePress)

    return () => {
      document.removeEventListener('keydown', handleKey)
      document.removeEventListener('pointerdown', handlePress)
    }
  }, [dropdown])

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  const handleEnter = (label: string, at: number) => {
    window.clearTimeout(closeTimer.current)

    if (dropdown !== label) hoverOpenedAt.current = at
    setDropdown(label)
  }

  const handleToggle = (label: string, at: number) => {
    const justHovered = at - hoverOpenedAt.current < 400

    setDropdown(current => (current === label && !justHovered ? null : label))
  }

  const handleLeave = () => {
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setDropdown(null), NAV.closeDelay)
  }

  const handlePick = (item: NavItemType) => {
    setDropdown(null)
    setMenuOpen(false)

    if (item.scenario) window.dispatchEvent(new CustomEvent(SCENARIO_EVENT, { detail: item.scenario }))
  }

  return (
    <header
      ref={headerRef}
      data-scrolled={scrolled || menuOpen}
      className={cn(
        FRAME,
        'data-[scrolled=true]:border-border sticky top-0 z-40 border-b border-transparent transition-[background-color,border-color] duration-300 ease-[ease] data-[scrolled=true]:bg-[color-mix(in_srgb,var(--background)_80%,transparent)] data-[scrolled=true]:backdrop-blur-[14px]'
      )}
    >
      <motion.nav
        aria-label='Main'
        initial={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
        className={cn(INSET, 'mx-auto flex h-16 max-w-[90rem] items-center justify-between lg:h-[4.5rem]')}
      >
        <Button
          variant='ghost'
          render={<a href='#' />}
          nativeButton={false}
          className={cn(GHOST, FOCUS, 'text-foreground hover:text-foreground min-h-11 gap-2.5')}
        >
          <SonaVoiceMark className='size-8' />
          <span className={cn(DISPLAY, 'text-[21px] font-semibold tracking-[-0.03em]')}>{BRAND.name}</span>
          <span className={cn(MONO, 'hidden text-[10px] tracking-[0.16em] text-(--sn-mute) uppercase sm:inline')}>
            {BRAND.tagline}
          </span>
        </Button>

        <ul ref={listRef} className='border-border bg-card/50 hidden items-center rounded-full border p-1 lg:flex'>
          {NAV.links.map(link => {
            const open = dropdown === link.label

            return (
              <li
                key={link.label}
                className='relative'
                onPointerEnter={event =>
                  link.menu && event.pointerType === 'mouse' && handleEnter(link.label, event.timeStamp)
                }
                onPointerLeave={event => link.menu && event.pointerType === 'mouse' && handleLeave()}
              >
                {link.menu ? (
                  <Button
                    type='button'
                    variant='ghost'
                    aria-expanded={open}
                    aria-controls={`sn-menu-${slug(link.label)}`}
                    onClick={event => handleToggle(link.label, event.timeStamp)}
                    className={cn(
                      GHOST,
                      FOCUS,
                      'text-muted-foreground hover:bg-border/60 hover:text-foreground h-10 gap-1 rounded-full px-4! text-[14px] transition-colors duration-200 ease-[ease]',
                      open && 'bg-border/60 text-foreground'
                    )}
                  >
                    {link.label}
                    <ChevronDownGlyph
                      className={cn('size-3.5 opacity-70 transition-transform duration-200', open && 'rotate-180')}
                      strokeWidth={2.2}
                    />
                  </Button>
                ) : (
                  <Button
                    variant='ghost'
                    render={<a href='#' />}
                    nativeButton={false}
                    className={cn(
                      GHOST,
                      FOCUS,
                      'text-muted-foreground hover:bg-border/60 hover:text-foreground h-10 rounded-full px-4! text-[14px] transition-colors duration-200 ease-[ease]'
                    )}
                  >
                    {link.label}
                  </Button>
                )}

                <AnimatePresence>
                  {open && link.menu && (
                    <NavDropdown id={`sn-menu-${slug(link.label)}`} menu={link.menu} onPick={handlePick} />
                  )}
                </AnimatePresence>
              </li>
            )
          })}
        </ul>

        <div className='flex items-center gap-1.5'>
          <ThemeToggle />
          <Button
            variant='ghost'
            render={<a href='#' />}
            nativeButton={false}
            className={cn(
              GHOST,
              FOCUS,
              'text-muted-foreground hover:text-foreground hidden min-h-11 px-4! text-[14px] transition-colors duration-200 ease-[ease] sm:inline-flex'
            )}
          >
            {NAV.login}
          </Button>
          <Button
            variant='ghost'
            render={<a href='#' />}
            nativeButton={false}
            className={cn(
              GHOST,
              FOCUS,
              'bg-foreground text-background hover:bg-primary hover:text-primary-foreground hidden h-11 rounded-full px-5! text-[14px] font-medium transition-colors duration-200 ease-[ease] sm:inline-flex'
            )}
          >
            {NAV.action}
          </Button>
          <Button
            type='button'
            variant='ghost'
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls='sn-mobile-menu'
            onClick={() => setMenuOpen(open => !open)}
            className={cn(GHOST, FOCUS, 'text-foreground hover:text-foreground -mr-2 size-11 justify-center lg:hidden')}
          >
            {menuOpen ? <XGlyph className='size-5' /> : <MenuGlyph className='size-5' />}
          </Button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id='sn-mobile-menu'
            initial={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
            transition={{ duration: 0.2, ease: EASE }}
            className='border-border bg-background absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b px-4 pt-2 pb-4 lg:hidden'
          >
            <ul className='flex flex-col'>
              {NAV.links.map(link => {
                const expanded = mobileSection === link.label

                return (
                  <li key={link.label} className='border-border border-b'>
                    {link.menu ? (
                      <>
                        <Button
                          type='button'
                          variant='ghost'
                          aria-expanded={expanded}
                          onClick={() => setMobileSection(expanded ? null : link.label)}
                          className={cn(
                            GHOST,
                            FOCUS,
                            'text-foreground hover:text-foreground min-h-12 w-full justify-between text-base'
                          )}
                        >
                          {link.label}
                          <ChevronDownGlyph
                            className={cn(
                              'text-muted-foreground size-4 transition-transform duration-200',
                              expanded && 'rotate-180'
                            )}
                          />
                        </Button>
                        <AnimatePresence initial={false}>
                          {expanded && (
                            <motion.ul
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: reduceMotion ? 0 : 0.25, ease: EASE }}
                              className='overflow-hidden'
                            >
                              {link.menu.items.map(item => {
                                const Icon = NAV_ICONS[item.icon]

                                return (
                                  <li key={item.title}>
                                    <Button
                                      variant='ghost'
                                      render={<a href='#' />}
                                      nativeButton={false}
                                      onClick={event => {
                                        if (item.scenario) event.preventDefault()
                                        handlePick(item)
                                      }}
                                      className={cn(
                                        GHOST,
                                        FOCUS,
                                        'hover:text-foreground min-h-12 w-full justify-start gap-3 py-1.5! text-left whitespace-normal'
                                      )}
                                    >
                                      <span className='bg-primary/12 text-primary grid size-9 shrink-0 place-items-center rounded-[12px]'>
                                        <Icon className='size-4' />
                                      </span>
                                      <span>
                                        <span className='text-foreground block text-[14px]'>{item.title}</span>
                                        <span className='text-muted-foreground block text-[12.5px]'>{item.text}</span>
                                      </span>
                                    </Button>
                                  </li>
                                )
                              })}
                              <li className='h-2' />
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </>
                    ) : (
                      <Button
                        variant='ghost'
                        render={<a href='#' />}
                        nativeButton={false}
                        onClick={() => setMenuOpen(false)}
                        className={cn(
                          GHOST,
                          FOCUS,
                          'text-foreground hover:text-foreground min-h-12 w-full justify-start text-base'
                        )}
                      >
                        {link.label}
                      </Button>
                    )}
                  </li>
                )
              })}
            </ul>
            <div className='mt-4 flex gap-2'>
              <Button
                variant='ghost'
                render={<a href='#' />}
                nativeButton={false}
                className={cn(
                  GHOST,
                  FOCUS,
                  'border-border! text-foreground hover:text-foreground h-12 flex-1 justify-center rounded-full border text-[15px]'
                )}
              >
                {NAV.login}
              </Button>
              <Button
                variant='ghost'
                render={<a href='#' />}
                nativeButton={false}
                className={cn(
                  GHOST,
                  FOCUS,
                  'text-primary-foreground hover:text-primary-foreground h-12 flex-1 justify-center rounded-full bg-[linear-gradient(120deg,var(--sn-start),var(--primary)_50%,#3b78f2)] text-[15px] font-medium'
                )}
              >
                {NAV.action}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Header
