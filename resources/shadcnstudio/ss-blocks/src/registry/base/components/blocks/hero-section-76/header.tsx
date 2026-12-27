'use client'

import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

import { flushSync } from 'react-dom'

import { useTheme } from 'next-themes'

import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

import { buttonClass } from '@/components/shadcn-studio/blocks/hero-section-76/data'
import { FundraIcon, Wordmark } from '@/components/shadcn-studio/blocks/hero-section-76/icons'
import type { IconName } from '@/components/shadcn-studio/blocks/hero-section-76/icons'

// TypeScript 5.5's DOM types don't include the View Transitions API
type ViewTransitionDocumentType = Document & {
  startViewTransition?: (update: () => void) => unknown
}

export type NavItemType = {
  label: string
  description: string
  href: string
  icon: IconName
  tag?: string
}

export type NavLinkType = {
  label: string
  href: string

  // A link with items opens a dropdown instead of going somewhere
  items?: NavItemType[]
  feature?: { title: string; body: string; cta: { label: string; href: string } }
}

export type NavigationType = {
  brand: string
  links: NavLinkType[]
  signIn: { label: string; href: string }
  action: { label: string; href: string }
}

// Lets the pointer cross the gap to the panel without shutting it
const CLOSE_DELAY_MS = 140

const PrimaryArrows = ({ className }: { className: string }) => (
  <>
    <FundraIcon name='arrow-right' className={cn('fd-arrow-out', className)} strokeWidth={2.4} />
    <FundraIcon name='arrow-right' className={cn('fd-arrow-in absolute', className)} strokeWidth={2.4} />
  </>
)

const ThemeSwitch = ({ className }: { className?: string }) => {
  const { resolvedTheme, setTheme } = useTheme()

  const icon =
    'absolute size-[18px] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'

  const handleClick = () => {
    const next = resolvedTheme === 'dark' ? 'light' : 'dark'

    const viewDocument = document as ViewTransitionDocumentType

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !viewDocument.startViewTransition) {
      setTheme(next)

      return
    }

    viewDocument.startViewTransition(() => flushSync(() => setTheme(next)))
  }

  return (
    <Button
      variant='ghost'
      size='sm'
      type='button'
      aria-label='Toggle theme'
      onClick={handleClick}
      className={buttonClass(
        'fd-outline relative grid size-10 shrink-0 cursor-pointer items-center justify-items-center overflow-hidden rounded-full text-(--fd-ink)',
        className
      )}
    >
      <FundraIcon
        name='sun'
        strokeWidth={2}
        className={cn(icon, 'translate-y-0 rotate-0 opacity-100 dark:translate-y-6 dark:rotate-45 dark:opacity-0')}
      />
      <FundraIcon
        name='moon'
        strokeWidth={2}
        className={cn(icon, '-translate-y-6 -rotate-90 opacity-0 dark:translate-y-0 dark:rotate-0 dark:opacity-100')}
      />
    </Button>
  )
}

const NavMenu = ({ links }: { links: NavLinkType[] }) => {
  const [openLabel, setOpenLabel] = useState<string | null>(null)

  const listRef = useRef<HTMLUListElement>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!openLabel) return

    const handlePointerDown = (event: PointerEvent) => {
      if (!listRef.current?.contains(event.target as Node)) setOpenLabel(null)
    }

    document.addEventListener('pointerdown', handlePointerDown)

    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [openLabel])

  useEffect(() => () => clearTimeout(closeTimerRef.current ?? undefined), [])

  const handleOpen = (label: string) => {
    clearTimeout(closeTimerRef.current ?? undefined)
    setOpenLabel(label)
  }

  const handleLeave = () => {
    clearTimeout(closeTimerRef.current ?? undefined)
    closeTimerRef.current = setTimeout(() => setOpenLabel(null), CLOSE_DELAY_MS)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLLIElement>) => {
    if (event.key !== 'Escape' || !openLabel) return

    event.currentTarget.querySelector('button')?.focus()
    setOpenLabel(null)
  }

  return (
    <ul ref={listRef} className='absolute left-1/2 hidden -translate-x-1/2 items-center gap-0.5 lg:flex'>
      {links.map(link => {
        const isOpen = openLabel === link.label
        const panelId = `fd-menu-${link.label.toLowerCase()}`

        if (!link.items) {
          return (
            <li key={link.label}>
              <Button
                variant='ghost'
                size='sm'
                nativeButton={false}
                render={<a href={link.href} />}
                className={buttonClass(
                  'inline-flex min-h-10 items-center rounded-[14px] px-2.5 text-[0.9rem] font-medium whitespace-nowrap text-(--fd-soft) hover:bg-(--fd-ink)/5 hover:text-(--fd-ink) xl:px-3.5'
                )}
              >
                {link.label}
              </Button>
            </li>
          )
        }

        return (
          <li
            key={link.label}
            className='relative'
            onPointerEnter={event => event.pointerType === 'mouse' && handleOpen(link.label)}
            onPointerLeave={event => event.pointerType === 'mouse' && handleLeave()}
            onKeyDown={handleKeyDown}
          >
            <Button
              variant='ghost'
              size='sm'
              type='button'
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenLabel(isOpen ? null : link.label)}
              className={buttonClass(
                'inline-flex min-h-10 items-center gap-1 rounded-[14px] px-2.5 text-[0.9rem] font-medium whitespace-nowrap xl:px-3.5',
                isOpen
                  ? 'bg-(--fd-accent)/8 text-(--fd-accent)'
                  : 'text-(--fd-soft) hover:bg-(--fd-ink)/5 hover:text-(--fd-ink)'
              )}
            >
              {link.label}
              <FundraIcon
                name='chevron-down'
                className={cn('size-3.5 opacity-60 transition-transform duration-200', isOpen && 'rotate-180')}
              />
            </Button>

            {isOpen && (
              <div id={panelId} className='absolute top-full left-1/2 -translate-x-1/2 pt-3'>
                <Card className='fd-dropdown w-[47rem] flex-row gap-2 overflow-visible rounded-[22px] p-2 text-base leading-[1.5] ring-0'>
                  <div className='flex min-w-0 flex-1 flex-col p-1'>
                    <ul className='grid grid-cols-2 gap-1.5'>
                      {link.items.map(item => (
                        <li key={item.label}>
                          <a
                            href={item.href}
                            onClick={() => setOpenLabel(null)}
                            className='fd-dropdown-item group flex h-full flex-col rounded-[16px] p-3.5'
                          >
                            <span className='flex items-start justify-between gap-2'>
                              <span className='fd-dropdown-icon flex size-10 shrink-0 items-center justify-center rounded-[11px]'>
                                <FundraIcon name={item.icon} className='size-[18px]' strokeWidth={1.5} />
                              </span>
                              {item.tag ? (
                                <span className='fd-dropdown-tag rounded-full px-2 py-0.5 text-[0.66rem] font-bold tracking-[0.04em] uppercase'>
                                  {item.tag}
                                </span>
                              ) : (
                                <FundraIcon
                                  name='arrow-up-right'
                                  className='fd-dropdown-arrow size-4 text-(--fd-accent)'
                                  strokeWidth={2.2}
                                />
                              )}
                            </span>
                            <span className='mt-3 block text-[0.94rem] font-semibold text-(--fd-ink)'>
                              {item.label}
                            </span>
                            <span className='mt-0.5 block text-[0.8rem] leading-snug text-(--fd-soft)'>
                              {item.description}
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>

                    <a
                      href={link.href}
                      onClick={() => setOpenLabel(null)}
                      className='fd-dropdown-all group mt-1.5 flex items-center justify-between rounded-[14px] px-3.5 py-2.5 text-[0.84rem] font-semibold text-(--fd-ink)'
                    >
                      See all {link.label.toLowerCase()}
                      <FundraIcon
                        name='arrow-right'
                        className='size-4 text-(--fd-accent) transition-transform duration-300 group-hover:translate-x-0.5'
                        strokeWidth={2.2}
                      />
                    </a>
                  </div>

                  {link.feature && (
                    <a
                      href={link.feature.cta.href}
                      onClick={() => setOpenLabel(null)}
                      className='fd-dropdown-feature group relative flex w-[15rem] shrink-0 flex-col justify-end overflow-hidden rounded-[16px] p-5 text-white'
                    >
                      <span className='relative font-(family-name:--font-fd-display) text-[1.45rem] leading-[1.05] font-bold tracking-[-0.02em]'>
                        {link.feature.title}
                      </span>
                      <span className='relative mt-2 text-[0.82rem] leading-snug text-white/75'>
                        {link.feature.body}
                      </span>
                      <span className='fd-primary relative mt-4 inline-flex w-fit items-center gap-2 rounded-full py-1 pr-1 pl-3.5 text-[0.8rem] font-bold'>
                        {link.feature.cta.label}
                        <span className='fd-primary-badge relative flex size-7 items-center justify-center overflow-hidden rounded-full'>
                          <PrimaryArrows className='size-3.5' />
                        </span>
                      </span>
                    </a>
                  )}
                </Card>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

const Header = ({ navigationData }: { navigationData: NavigationType }) => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [openGroup, setOpenGroup] = useState<string | null>(null)

  const headerRef = useRef<HTMLElement>(null)

  // The panel fills exactly what the bar leaves of the first screen
  useEffect(() => {
    const header = headerRef.current
    const root = header?.closest<HTMLElement>('[data-fd-root]')

    if (!header || !root) return

    const measure = () => root.style.setProperty('--fd-nav-space', `${header.offsetHeight}px`)
    const observer = new ResizeObserver(measure)

    measure()
    observer.observe(header)
    document.fonts?.ready.then(measure)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleClose = () => {
    setIsOpen(false)
    setOpenGroup(null)
  }

  return (
    <header ref={headerRef} data-solid={isScrolled || isOpen} className='fd-bar sticky top-0 z-40'>
      <nav aria-label='Main' className='fd-frame relative'>
        {/* Shares the hero's container, so the logo and buttons line up with the copy and the phone */}
        <div className='fd-container relative flex h-[68px] items-center justify-between'>
          <Button
            variant='ghost'
            size='sm'
            nativeButton={false}
            render={<a href='#' />}
            aria-label={navigationData.brand}
            className={buttonClass('flex min-h-11 items-center text-(--fd-ink)')}
          >
            <Wordmark name={navigationData.brand} className='text-[1.45rem]' />
          </Button>

          <NavMenu links={navigationData.links} />

          <div className='flex items-center gap-2'>
            <ThemeSwitch className='max-sm:hidden' />
            <Button
              variant='ghost'
              size='sm'
              nativeButton={false}
              render={<a href={navigationData.signIn.href} />}
              className={buttonClass(
                'fd-outline hidden min-h-10 items-center rounded-full px-5 text-[0.88rem] font-semibold text-(--fd-ink) sm:inline-flex'
              )}
            >
              {navigationData.signIn.label}
            </Button>
            <Button
              variant='ghost'
              size='sm'
              nativeButton={false}
              render={<a href={navigationData.action.href} />}
              className={buttonClass(
                'fd-primary inline-flex min-h-10 items-center gap-2 rounded-full py-1 pr-1 pl-4 text-[0.88rem] font-bold whitespace-nowrap'
              )}
            >
              {navigationData.action.label}
              <span className='fd-primary-badge relative flex size-8 items-center justify-center overflow-hidden rounded-full'>
                <PrimaryArrows className='size-3.5' />
              </span>
            </Button>
            <Button
              variant='ghost'
              size='sm'
              type='button'
              onClick={() => setIsOpen(open => !open)}
              aria-expanded={isOpen}
              aria-controls='fd-mobile-menu'
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
              className={buttonClass(
                'inline-flex size-11 items-center justify-center rounded-[14px] text-(--fd-ink) hover:bg-(--fd-ink)/5 lg:hidden'
              )}
            >
              <FundraIcon name={isOpen ? 'x' : 'menu'} className='size-5' />
            </Button>
          </div>
        </div>

        {/* Floats below the bar, so opening it never changes the space the hero reserves */}
        {isOpen && (
          <ul
            id='fd-mobile-menu'
            className='fd-menu absolute inset-x-2 top-full max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-[18px] p-2 sm:inset-x-3 lg:hidden'
          >
            {navigationData.links.map(link => {
              const isGroupOpen = openGroup === link.label

              if (!link.items) {
                return (
                  <li key={link.label}>
                    <Button
                      variant='ghost'
                      size='sm'
                      nativeButton={false}
                      render={<a href={link.href} />}
                      onClick={handleClose}
                      className={buttonClass(
                        'flex min-h-12 items-center rounded-[14px] px-4 text-[1rem] font-medium text-(--fd-ink) hover:bg-(--fd-ink)/5'
                      )}
                    >
                      {link.label}
                    </Button>
                  </li>
                )
              }

              return (
                <li key={link.label}>
                  <Button
                    variant='ghost'
                    size='sm'
                    type='button'
                    aria-expanded={isGroupOpen}
                    onClick={() => setOpenGroup(isGroupOpen ? null : link.label)}
                    className={buttonClass(
                      'flex min-h-12 w-full items-center justify-between rounded-[14px] px-4 text-[1rem] font-medium text-(--fd-ink) hover:bg-(--fd-ink)/5'
                    )}
                  >
                    {link.label}
                    <FundraIcon name='chevron-down' className={cn('size-4 opacity-60', isGroupOpen && 'rotate-180')} />
                  </Button>
                  {isGroupOpen && (
                    <ul className='pb-2'>
                      {link.items.map(item => (
                        <li key={item.label}>
                          <a
                            href={item.href}
                            onClick={handleClose}
                            className='flex min-h-12 items-center gap-3 rounded-[14px] px-4 py-2 hover:bg-(--fd-ink)/5'
                          >
                            <span className='fd-dropdown-icon flex size-8 shrink-0 items-center justify-center rounded-[9px]'>
                              <FundraIcon name={item.icon} className='size-4' strokeWidth={1.5} />
                            </span>
                            <span>
                              <span className='block text-[0.92rem] font-semibold text-(--fd-ink)'>{item.label}</span>
                              <span className='block text-[0.8rem] text-(--fd-soft)'>{item.description}</span>
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              )
            })}
            <li className='fd-rule mt-1 pt-1 sm:hidden'>
              <div className='flex min-h-12 items-center justify-between rounded-[14px] pr-1 pl-4 text-[1rem] font-medium text-(--fd-ink)'>
                Theme
                <ThemeSwitch />
              </div>
              <Button
                variant='ghost'
                size='sm'
                nativeButton={false}
                render={<a href={navigationData.signIn.href} />}
                onClick={handleClose}
                className={buttonClass(
                  'flex min-h-12 items-center rounded-[14px] px-4 text-[1rem] font-medium text-(--fd-ink) hover:bg-(--fd-ink)/5'
                )}
              >
                {navigationData.signIn.label}
              </Button>
            </li>
          </ul>
        )}
      </nav>
    </header>
  )
}

export default Header
