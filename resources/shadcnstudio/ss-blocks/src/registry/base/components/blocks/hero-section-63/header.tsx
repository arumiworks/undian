'use client'

// React Imports
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import type { ComponentType, FocusEvent, PointerEvent } from 'react'

import { flushSync } from 'react-dom'

// Third-party Imports
import { AnimatePresence, motion } from 'motion/react'
import { useTheme } from 'next-themes'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'

// Data Imports
import {
  BUTTON_BASE,
  COPY,
  EASE_OUT,
  FOCUS,
  INSET,
  MONO,
  NAV_LINKS,
  useIsDark
} from '@/components/shadcn-studio/blocks/hero-section-63/data'
import type { NavIconId, NavLinkType } from '@/components/shadcn-studio/blocks/hero-section-63/data'

// TypeScript 5.5's DOM types don't include the View Transitions API
type ViewTransitionDocumentType = Document & {
  startViewTransition?: (update: () => void) => unknown
}

type GlyphProps = { className?: string }

const MicGlyph = ({ className }: GlyphProps) => (
  <IconPlaceholder
    lucide='MicIcon'
    tabler='IconMicrophone'
    hugeicons='Mic02Icon'
    phosphor='MicrophoneIcon'
    remixicon='RiMicLine'
    aria-hidden
    className={className}
  />
)

const ListChecksGlyph = ({ className }: GlyphProps) => (
  <IconPlaceholder
    lucide='ListChecksIcon'
    tabler='IconListCheck'
    hugeicons='ListChecks'
    phosphor='ListChecksIcon'
    remixicon='RiListCheck'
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

const SendGlyph = ({ className }: GlyphProps) => (
  <IconPlaceholder
    lucide='SendIcon'
    tabler='IconSend'
    hugeicons='SentIcon'
    phosphor='PaperPlaneTiltIcon'
    remixicon='RiSendPlaneLine'
    aria-hidden
    className={className}
  />
)

const VideoGlyph = ({ className }: GlyphProps) => (
  <IconPlaceholder
    lucide='VideoIcon'
    tabler='IconVideo'
    hugeicons='Video02Icon'
    phosphor='VideoCameraIcon'
    remixicon='RiVideoOnLine'
    aria-hidden
    className={className}
  />
)

const MessageGlyph = ({ className }: GlyphProps) => (
  <IconPlaceholder
    lucide='MessageSquareTextIcon'
    tabler='IconMessage'
    hugeicons='Chat01Icon'
    phosphor='ChatTextIcon'
    remixicon='RiMessageLine'
    aria-hidden
    className={className}
  />
)

const FileTextGlyph = ({ className }: GlyphProps) => (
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

const ChevronGlyph = ({ className }: GlyphProps) => (
  <IconPlaceholder
    lucide='ChevronDownIcon'
    tabler='IconChevronDown'
    hugeicons='ArrowDown01Icon'
    phosphor='CaretDownIcon'
    remixicon='RiArrowDownSLine'
    aria-hidden
    className={className}
  />
)

const ArrowGlyph = ({ className }: GlyphProps) => (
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

const NAV_ICONS: Record<NavIconId, ComponentType<GlyphProps>> = {
  mic: MicGlyph,
  'list-checks': ListChecksGlyph,
  search: SearchGlyph,
  send: SendGlyph,
  video: VideoGlyph,
  'message-square-text': MessageGlyph,
  'file-text': FileTextGlyph
}

const OPEN_DELAY = 60
const CLOSE_DELAY = 140

type PillType = { x: number; width: number; isShown: boolean }

export const LogoMark = ({ className }: GlyphProps) => (
  <svg viewBox='0 0 28 28' fill='none' aria-hidden className={className}>
    <path
      d='M14 3.5c6 0 10.5 4.2 10.5 9.6S20 22.7 14 22.7c-1.3 0-2.6-.2-3.7-.6L5 24.5l1.3-4.6a9.2 9.2 0 0 1-2.8-6.8C3.5 7.7 8 3.5 14 3.5Z'
      stroke='currentColor'
      strokeWidth='2.2'
      strokeLinejoin='round'
    />
    <path
      d='M14 8.4v4.9l3.4 2'
      className='stroke-primary'
      strokeWidth='2.2'
      strokeLinecap='round'
      strokeLinejoin='round'
    />
  </svg>
)

const NavCta = ({ href, label, className }: { href: string; label: string; className?: string }) => (
  <Button
    nativeButton={false}
    render={<a href={href} aria-label={label} />}
    className={cn(
      BUTTON_BASE,
      'group/cta relative isolate h-10 gap-2 overflow-hidden rounded-[12px] bg-(color:--mm-cta-bg) px-4! text-[14px] font-medium text-(color:--mm-cta-fg) shadow-(--mm-cta-shadow) transition-[transform,box-shadow] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] hover:[transform:translateY(-1px)] hover:bg-(color:--mm-cta-bg) hover:text-(color:--mm-cta-fg) hover:shadow-(--mm-cta-shadow-hover) focus-visible:[transform:translateY(-1px)] focus-visible:bg-(color:--mm-cta-bg) focus-visible:shadow-(--mm-cta-shadow-hover) active:[transform:translateY(1px)_scale(0.97)]',
      'leading-[1.5]',
      className
    )}
  >
    <span
      aria-hidden
      className='absolute inset-y-0 left-0 -z-10 w-1/2 [transform:translateX(-110%)] animate-[mm-glint_4.8s_cubic-bezier(0.4,0,0.2,1)_1.5s_infinite] bg-[linear-gradient(105deg,transparent_25%,rgb(255_120_180/0.5)_50%,transparent_75%)] motion-reduce:animate-none'
    />

    <span aria-hidden className='flex'>
      {label.split('').map((letter, i) => (
        <span key={i} className='relative block h-5 overflow-hidden leading-5'>
          <span
            style={{ transitionDelay: `${i * 22}ms` }}
            className={cn(
              'flex flex-col transition-transform duration-[420ms] ease-[cubic-bezier(0.65,0,0.2,1)] group-[:is(:hover,:focus-visible)]/cta:[transform:translateY(-50%)] motion-reduce:transition-none'
            )}
          >
            <span className='h-5'>{letter === ' ' ? ' ' : letter}</span>
            <span className='h-5'>{letter === ' ' ? ' ' : letter}</span>
          </span>
        </span>
      ))}
    </span>

    <span
      aria-hidden
      className='relative size-4 overflow-hidden text-(color:--mm-cta-key) transition-colors duration-300 group-[:is(:hover,:focus-visible)]/cta:text-(color:--mm-cta-key-hover)'
    >
      <ArrowGlyph className='absolute inset-0 size-4 transition-transform duration-400 ease-[cubic-bezier(0.65,0,0.2,1)] group-[:is(:hover,:focus-visible)]/cta:[transform:translateX(150%)]' />
      <ArrowGlyph className='absolute inset-0 size-4 [transform:translateX(-150%)] transition-transform duration-400 ease-[cubic-bezier(0.65,0,0.2,1)] group-[:is(:hover,:focus-visible)]/cta:[transform:translateX(0)]' />
    </span>
  </Button>
)

const subscribe = () => () => {}

const ThemeSwitch = () => {
  const { setTheme } = useTheme()
  const isDark = useIsDark()

  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )

  const isLight = mounted && !isDark

  const icon =
    'absolute size-[18px] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'

  const handleClick = () => {
    const next = isLight ? 'dark' : 'light'
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const viewDocument = document as ViewTransitionDocumentType

    if (isReduced || !viewDocument.startViewTransition) {
      setTheme(next)

      return
    }

    viewDocument.startViewTransition(() => flushSync(() => setTheme(next)))
  }

  return (
    <Button
      type='button'
      variant='ghost'
      size='icon'
      aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
      onClick={handleClick}
      className={cn(
        BUTTON_BASE,
        'text-foreground/80 hover:text-foreground relative grid size-10 place-items-center overflow-hidden rounded-[12px] transition-colors duration-150 hover:bg-(color:--mm-tint)/7',
        'leading-[1.5]'
      )}
    >
      <IconPlaceholder
        lucide='MoonIcon'
        tabler='IconMoon'
        hugeicons='Moon02Icon'
        phosphor='MoonIcon'
        remixicon='RiMoonLine'
        aria-hidden
        className={cn(icon, isLight ? 'translate-y-5 rotate-45 opacity-0' : 'translate-y-0 rotate-0 opacity-100')}
      />
      <IconPlaceholder
        lucide='SunIcon'
        tabler='IconSun'
        hugeicons='Sun03Icon'
        phosphor='SunIcon'
        remixicon='RiSunLine'
        aria-hidden
        className={cn(icon, isLight ? 'translate-y-0 rotate-0 opacity-100' : '-translate-y-5 -rotate-90 opacity-0')}
      />
    </Button>
  )
}

type NavMenuProps = { id: string; link: NavLinkType; onNavigate: () => void }

const NavMenu = ({ id, link, onNavigate }: NavMenuProps) => {
  const groups = link.menu ?? []
  const footer = groups.find(group => group.footer)?.footer
  const isSingle = groups.length === 1

  return (
    <div id={id} className='bg-popover w-max rounded-[20px] p-2 shadow-(--mm-menu-shadow)'>
      <div className={cn('grid gap-1', !isSingle && 'grid-cols-2')}>
        {groups.map(group => (
          <div key={group.label} className='flex flex-col'>
            {!isSingle && (
              <p
                className={cn(
                  MONO,
                  'text-muted-foreground px-3 pt-2.5 pb-1.5 text-[10.5px] tracking-[0.08em] uppercase'
                )}
              >
                {group.label}
              </p>
            )}
            <ul className={cn('grid gap-0.5', isSingle ? 'w-[560px] grid-cols-2' : 'w-[200px]')}>
              {group.items.map(item => {
                const Icon = NAV_ICONS[item.icon]

                return (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      onClick={onNavigate}
                      className={cn(
                        FOCUS,
                        'group/item flex rounded-[12px] transition-colors hover:bg-(color:--mm-tint)/5',
                        item.description ? 'items-start gap-3 p-3' : 'h-10 items-center gap-2.5 px-3'
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          'bg-primary/12 text-primary group-hover/item:bg-primary/20 grid shrink-0 place-items-center transition-colors',
                          item.description ? 'size-9 rounded-[10px]' : 'size-6 rounded-[7px]'
                        )}
                      >
                        <Icon className={item.description ? 'size-[18px]' : 'size-3.5'} />
                      </span>
                      <span className='flex min-w-0 flex-col'>
                        <span className='text-foreground text-[14px] leading-5 font-medium'>{item.label}</span>
                        {item.description && (
                          <span className='text-muted-foreground mt-0.5 text-[12.5px] leading-[1.4]'>
                            {item.description}
                          </span>
                        )}
                      </span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>

      {footer && (
        <div className='mt-2 border-t border-(color:--mm-tint)/7 px-1 pt-2'>
          <a
            href={footer.href}
            onClick={onNavigate}
            className={cn(
              FOCUS,
              'group/foot text-foreground/80 hover:text-foreground flex h-10 items-center justify-between rounded-[12px] px-3 text-[13.5px] transition-colors hover:bg-(color:--mm-tint)/5'
            )}
          >
            {footer.label}
            <ArrowGlyph className='text-primary size-4 transition-transform group-hover/foot:translate-x-0.5' />
          </a>
        </div>
      )}
    </div>
  )
}

const LINK =
  'h-10 rounded-[12px] px-4! text-[14.5px] text-foreground/75 transition-colors hover:bg-transparent hover:text-foreground focus-visible:text-foreground'

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [openLink, setOpenLink] = useState<string | null>(null)
  const [mobileLink, setMobileLink] = useState<string | null>(null)
  const [pill, setPill] = useState<PillType>({ x: 0, width: 0, isShown: false })

  const headerRef = useRef<HTMLElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const timerRef = useRef(0)

  const menuId = useId()
  const panelId = useId()

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // The hero runs up under the nav, so it reads the nav's height from the block's root
  useEffect(() => {
    const header = headerRef.current
    const root = header?.parentElement

    if (!header || !root) return

    const measure = () => root.style.setProperty('--mm-nav-space', `${header.offsetHeight}px`)
    const observer = new ResizeObserver(measure)

    observer.observe(header)

    return () => observer.disconnect()
  }, [])

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  useEffect(() => {
    if (!isMenuOpen) return

    const query = window.matchMedia('(min-width: 1024px)')

    const handleWide = () => {
      if (query.matches) setIsMenuOpen(false)
    }

    const handleKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && setIsMenuOpen(false)

    query.addEventListener('change', handleWide)
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      query.removeEventListener('change', handleWide)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMenuOpen])

  useEffect(() => {
    if (!openLink) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return

      document.getElementById(`${panelId}-trigger-${openLink}`)?.focus()
      setOpenLink(null)
    }

    const handlePointerDown = (event: globalThis.PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) setOpenLink(null)
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [openLink, panelId])

  const handleMenuClose = () => {
    setIsMenuOpen(false)
    setMobileLink(null)
  }

  const handleLinkEnter = (event: PointerEvent<HTMLElement> | FocusEvent<HTMLElement>) => {
    const item = event.currentTarget.parentElement

    if (item) setPill({ x: item.offsetLeft, width: item.offsetWidth, isShown: true })
  }

  const handleLinksLeave = () => {
    setPill(current => ({ ...current, isShown: false }))
  }

  const handleItemEnter = (event: PointerEvent<HTMLLIElement>, label: string) => {
    if (event.pointerType !== 'mouse') return

    window.clearTimeout(timerRef.current)

    if (openLink) setOpenLink(label)
    else timerRef.current = window.setTimeout(() => setOpenLink(label), OPEN_DELAY)
  }

  const handleItemLeave = (event: PointerEvent<HTMLLIElement>) => {
    if (event.pointerType !== 'mouse') return

    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setOpenLink(null), CLOSE_DELAY)
  }

  const handleItemBlur = (event: FocusEvent<HTMLLIElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpenLink(null)
  }

  const handleTriggerClick = (label: string) => {
    window.clearTimeout(timerRef.current)
    setOpenLink(current => (current === label ? null : label))
  }

  return (
    <header ref={headerRef} className={cn(INSET, 'sticky top-0 z-50 pt-3 lg:pt-4')}>
      <a
        href='#main'
        className={cn(
          FOCUS,
          'sr-only rounded-[10px] bg-white px-4 py-2.5 text-[14px] font-medium text-[#120b0f] focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[60]'
        )}
      >
        Skip to content
      </a>
      <nav
        ref={navRef}
        aria-label='Primary'
        className={cn(
          'relative mx-auto grid h-14 max-w-[1128px] grid-cols-[1fr_auto] items-center gap-4 rounded-[20px] px-2 shadow-(--mm-nav-shadow) transition-colors duration-300 lg:grid-cols-[1fr_auto_1fr]',
          isScrolled || isMenuOpen ? 'bg-(color:--mm-nav-bg-solid)' : 'bg-(color:--mm-nav-bg)'
        )}
      >
        <span
          aria-hidden
          className='pointer-events-none absolute inset-x-[22%] top-0 h-px bg-[linear-gradient(90deg,transparent,rgb(255_122_181/0.75),transparent)]'
        />

        <a
          href='#top'
          className={cn(FOCUS, 'text-foreground flex h-10 items-center gap-2.5 justify-self-start rounded-[12px] px-3')}
        >
          <LogoMark className='size-6' />
          <span translate='no' className='text-[19px] font-semibold tracking-[-0.04em]'>
            {COPY.brand}
          </span>
        </a>

        <ul onPointerLeave={handleLinksLeave} className='relative hidden items-center lg:flex'>
          <li
            aria-hidden
            style={{ width: pill.width, transform: `translateX(${pill.x}px)` }}
            className={cn(
              'pointer-events-none absolute top-0 left-0 h-10 rounded-[12px] bg-(color:--mm-tint)/8 transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-opacity',
              pill.isShown || openLink ? 'opacity-100' : 'opacity-0'
            )}
          />
          {NAV_LINKS.map(link =>
            link.menu ? (
              <li
                key={link.label}
                onPointerEnter={event => handleItemEnter(event, link.label)}
                onPointerLeave={handleItemLeave}
                onBlur={handleItemBlur}
                className='relative flex'
              >
                <Button
                  type='button'
                  variant='ghost'
                  id={`${panelId}-trigger-${link.label}`}
                  aria-expanded={openLink === link.label}
                  aria-controls={`${panelId}-${link.label}`}
                  onClick={() => handleTriggerClick(link.label)}
                  onPointerEnter={handleLinkEnter}
                  onFocus={handleLinkEnter}
                  className={cn(
                    BUTTON_BASE,
                    LINK,
                    'gap-1.5 pr-3! pl-4! aria-expanded:bg-transparent',
                    openLink === link.label && 'text-foreground',
                    'leading-[1.5]'
                  )}
                >
                  {link.label}
                  <ChevronGlyph
                    className={cn(
                      'size-3.5 opacity-70 transition-transform duration-300',
                      openLink === link.label && 'rotate-180'
                    )}
                  />
                </Button>

                <AnimatePresence>
                  {openLink === link.label && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: EASE_OUT }}
                      className='absolute top-full left-1/2 z-10 -translate-x-1/2 pt-4'
                    >
                      <NavMenu id={`${panelId}-${link.label}`} link={link} onNavigate={() => setOpenLink(null)} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            ) : (
              <li key={link.label} className='relative flex'>
                <Button
                  variant='ghost'
                  nativeButton={false}
                  render={
                    <a
                      href={link.href}
                      onPointerEnter={handleLinkEnter}
                      onFocus={handleLinkEnter}
                      onBlur={handleLinksLeave}
                    />
                  }
                  className={cn(BUTTON_BASE, LINK, 'leading-[1.5]')}
                >
                  {link.label}
                </Button>
              </li>
            )
          )}
        </ul>

        <div className='flex items-center gap-1.5 justify-self-end'>
          <ThemeSwitch />
          <Button
            variant='ghost'
            nativeButton={false}
            render={<a href='#login' />}
            className={cn(
              BUTTON_BASE,
              'text-foreground/85 hover:text-foreground hidden h-10 rounded-[12px] px-4! text-[14.5px] transition-colors duration-150 hover:bg-(color:--mm-tint)/6 sm:flex',
              'leading-[1.5]'
            )}
          >
            {COPY.login}
          </Button>
          <NavCta href='#start' label={COPY.navCta} className='hidden sm:inline-flex' />
          <Button
            type='button'
            variant='ghost'
            size='icon'
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls={menuId}
            onClick={() => setIsMenuOpen(open => !open)}
            className={cn(
              BUTTON_BASE,
              'text-foreground hover:text-foreground size-10 rounded-[12px] bg-(color:--mm-tint)/7 hover:bg-(color:--mm-tint)/7 aria-expanded:bg-(color:--mm-tint)/7 lg:hidden',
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
      </nav>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id={menuId}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
            className='bg-popover absolute inset-x-[max(20px,env(safe-area-inset-left))] top-[calc(100%+8px)] flex max-h-[calc(100dvh-96px)] flex-col overflow-y-auto rounded-[20px] p-2 shadow-(--mm-sheet-shadow) sm:inset-x-8 lg:hidden'
          >
            {NAV_LINKS.map(link =>
              link.menu ? (
                <div key={link.label}>
                  <Button
                    type='button'
                    variant='ghost'
                    aria-expanded={mobileLink === link.label}
                    aria-controls={`${menuId}-${link.label}`}
                    onClick={() => setMobileLink(current => (current === link.label ? null : link.label))}
                    className={cn(
                      BUTTON_BASE,
                      'text-foreground hover:text-foreground h-12 w-full justify-between rounded-[12px] px-4! text-[15px] hover:bg-(color:--mm-tint)/5 aria-expanded:bg-transparent',
                      'leading-[1.5]'
                    )}
                  >
                    {link.label}
                    <ChevronGlyph
                      className={cn(
                        'text-muted-foreground size-4 transition-transform duration-300',
                        mobileLink === link.label && 'rotate-180'
                      )}
                    />
                  </Button>
                  {mobileLink === link.label && (
                    <ul
                      id={`${menuId}-${link.label}`}
                      className='grid animate-[mm-fade-up_0.5s_cubic-bezier(0.22,1,0.36,1)_both] gap-0.5 pb-2 pl-2 motion-reduce:animate-none sm:grid-cols-2'
                    >
                      {link.menu
                        .flatMap(group => group.items)
                        .map(item => {
                          const Icon = NAV_ICONS[item.icon]

                          return (
                            <li key={item.label}>
                              <Button
                                variant='ghost'
                                nativeButton={false}
                                render={<a href={item.href} onClick={handleMenuClose} />}
                                className={cn(
                                  BUTTON_BASE,
                                  'text-foreground/90 hover:text-foreground h-11 w-full justify-start gap-3 rounded-[12px] px-3! text-[14.5px] hover:bg-(color:--mm-tint)/5',
                                  'leading-[1.5]'
                                )}
                              >
                                <span
                                  aria-hidden
                                  className='bg-primary/12 text-primary grid size-7 shrink-0 place-items-center rounded-[8px]'
                                >
                                  <Icon className='size-4' />
                                </span>
                                {item.label}
                              </Button>
                            </li>
                          )
                        })}
                    </ul>
                  )}
                </div>
              ) : (
                <Button
                  key={link.label}
                  variant='ghost'
                  nativeButton={false}
                  render={<a href={link.href} onClick={handleMenuClose} />}
                  className={cn(
                    BUTTON_BASE,
                    'text-foreground hover:text-foreground h-12 w-full justify-start rounded-[12px] px-4! text-[15px] hover:bg-(color:--mm-tint)/5',
                    'leading-[1.5]'
                  )}
                >
                  {link.label}
                </Button>
              )
            )}
            <div className='mt-2 grid grid-cols-2 gap-2 p-1 pb-1.5 sm:hidden'>
              <Button
                variant='ghost'
                nativeButton={false}
                render={<a href='#login' onClick={handleMenuClose} />}
                className={cn(
                  BUTTON_BASE,
                  'text-foreground hover:text-foreground h-12 justify-center rounded-[12px] bg-(color:--mm-tint)/7 text-[15px] hover:bg-(color:--mm-tint)/7',
                  'leading-[1.5]'
                )}
              >
                {COPY.login}
              </Button>
              <Button
                variant='ghost'
                nativeButton={false}
                render={<a href='#start' onClick={handleMenuClose} />}
                className={cn(
                  BUTTON_BASE,
                  'bg-foreground text-background hover:bg-foreground hover:text-background h-12 justify-center rounded-[12px] text-[15px] font-medium',
                  'leading-[1.5]'
                )}
              >
                {COPY.navCta}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Header
