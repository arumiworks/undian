'use client'

import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

import { AnimatePresence, m } from 'motion/react'
import { useTheme } from 'next-themes'
import { flushSync } from 'react-dom'

import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  CONTAINER,
  EASE_OUT,
  ENTRANCE,
  FRAME,
  INSET,
  buttonClass
} from '@/components/shadcn-studio/blocks/hero-section-72/data'

import LintelLogo from '@/assets/svg/lintel-logo'

// TypeScript 5.5's DOM types don't include the View Transitions API
type ViewTransitionDocumentType = Document & {
  startViewTransition?: (update: () => void) => unknown
}

type LinkType = {
  label: string
  href: string
}

export type NavigationType = {
  brand: LinkType
  links: LinkType[]
  activeLink: string
  signIn: LinkType
  action: LinkType
}

// How far the page scrolls, in px, before the bar frosts over
const FROST_AFTER = 12

const ROLL = 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'

const ARROW = cn('absolute inset-0 size-4', ROLL)

type ActionButtonProps = {
  children: ReactNode

  // A link when given, otherwise a submit button for the form it sits in
  href?: string
  size?: 'md' | 'lg'

  // Hides the label on phones and keeps the arrow; the label stays for screen readers
  isCompact?: boolean
  className?: string
}

export const ActionButton = ({ children, href, size = 'md', isCompact = false, className }: ActionButtonProps) => {
  const classes = buttonClass(
    'group bg-primary text-primary-foreground inline-flex shrink-0 items-center justify-center gap-2 rounded-[12px] font-semibold whitespace-nowrap transition-[background-color,transform] [transition-duration:250ms,150ms] ease-[ease] hover:bg-[color-mix(in_srgb,var(--primary)_86%,black)] active:not-aria-[haspopup]:scale-[0.97] motion-reduce:transition-none',
    size === 'md' ? 'h-11 px-5! text-[14.5px]' : 'h-12 px-6! text-[15px]',
    isCompact && 'max-sm:w-11 max-sm:px-0!',
    className
  )

  const content = (
    <>
      <span className={cn('relative block overflow-hidden leading-[1.3]', isCompact && 'max-sm:sr-only')}>
        <span className={cn('block group-hover:-translate-y-full', ROLL)}>{children}</span>
        <span aria-hidden className={cn('absolute inset-x-0 top-full block group-hover:-translate-y-full', ROLL)}>
          {children}
        </span>
      </span>
      <span aria-hidden className='relative size-4 overflow-hidden'>
        <IconPlaceholder
          lucide='ArrowRightIcon'
          tabler='IconArrowRight'
          hugeicons='ArrowRight02Icon'
          phosphor='ArrowRightIcon'
          remixicon='RiArrowRightLine'
          strokeWidth={2.2}
          className={cn(ARROW, 'group-hover:translate-x-[150%]')}
        />
        <IconPlaceholder
          lucide='ArrowRightIcon'
          tabler='IconArrowRight'
          hugeicons='ArrowRight02Icon'
          phosphor='ArrowRightIcon'
          remixicon='RiArrowRightLine'
          strokeWidth={2.2}
          className={cn(ARROW, '-translate-x-[150%] group-hover:translate-x-0')}
        />
      </span>
    </>
  )

  if (href) {
    return (
      <Button variant='ghost' nativeButton={false} render={<a href={href} />} className={classes}>
        {content}
      </Button>
    )
  }

  return (
    <Button type='submit' variant='ghost' className={classes}>
      {content}
    </Button>
  )
}

const SWAP =
  'absolute size-[18px] transition-[translate,rotate,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'

const ThemeSwitch = () => {
  const { resolvedTheme, setTheme } = useTheme()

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
      type='button'
      variant='ghost'
      aria-label='Toggle theme'
      onClick={handleClick}
      className={buttonClass(
        'text-foreground/75 hover:text-foreground hover:bg-foreground/5 relative grid size-11 place-items-center overflow-hidden rounded-[12px] transition-colors'
      )}
    >
      <IconPlaceholder
        lucide='SunIcon'
        tabler='IconSun'
        hugeicons='Sun03Icon'
        phosphor='SunIcon'
        remixicon='RiSunLine'
        aria-hidden
        className={cn(SWAP, 'translate-y-0 rotate-0 opacity-100 dark:translate-y-5 dark:rotate-45 dark:opacity-0')}
      />
      <IconPlaceholder
        lucide='MoonIcon'
        tabler='IconMoon'
        hugeicons='Moon02Icon'
        phosphor='MoonIcon'
        remixicon='RiMoonLine'
        aria-hidden
        className={cn(SWAP, '-translate-y-5 -rotate-90 opacity-0 dark:translate-y-0 dark:rotate-0 dark:opacity-100')}
      />
    </Button>
  )
}

// Sticky and outside the hero panel: inside it, the panel's overflow clip would become the scrollport
const Header = ({ navigationData }: { navigationData: NavigationType }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)

  const headerRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const header = headerRef.current
    const root = header?.closest<HTMLElement>('[data-lintel-root]')

    if (!header || !root) return

    // The exact height, not offsetHeight's whole pixels, so the page is never a fraction taller than the screen
    const measure = () => root.style.setProperty('--lintel-nav-space', `${header.getBoundingClientRect().height}px`)
    const observer = new ResizeObserver(measure)

    observer.observe(header)
    document.fonts.ready.then(measure)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > FROST_AFTER)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!isOpen) return

    const desktop = window.matchMedia('(min-width: 1024px)')

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return

      setIsOpen(false)
      toggleRef.current?.focus()
    }

    const handleResize = () => {
      if (desktop.matches) setIsOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    desktop.addEventListener('change', handleResize)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      desktop.removeEventListener('change', handleResize)
    }
  }, [isOpen])

  return (
    <header
      ref={headerRef}
      className={cn(
        'sticky top-0 z-40 border-b border-transparent [transition:background-color_0.3s_ease,border-color_0.3s_ease,box-shadow_0.3s_ease]',
        (isScrolled || isOpen) &&
          'border-b-border bg-[color-mix(in_srgb,var(--background)_82%,transparent)] shadow-[0_8px_24px_-18px_var(--lintel-shadow)] backdrop-blur-[14px] backdrop-saturate-[1.2]',
        ENTRANCE.nav
      )}
    >
      <div className={FRAME}>
        <div className={INSET}>
          <nav aria-label='Main' className={cn('relative flex h-[68px] items-center gap-10', CONTAINER)}>
            <Button
              variant='ghost'
              nativeButton={false}
              render={<a href={navigationData.brand.href} />}
              className={buttonClass(
                'text-foreground flex items-center gap-2.5 rounded-[8px] text-[21px] font-semibold tracking-[-0.03em]'
              )}
            >
              <LintelLogo className='size-[26px]' />
              {navigationData.brand.label}
            </Button>

            <ul className='-ml-3.5 hidden items-center gap-1 lg:flex' onMouseLeave={() => setHovered(null)}>
              {navigationData.links.map(link => (
                <li key={link.label}>
                  <Button
                    variant='ghost'
                    nativeButton={false}
                    render={
                      <a
                        href={link.href}
                        aria-current={link.label === navigationData.activeLink ? 'page' : undefined}
                      />
                    }
                    onMouseEnter={() => setHovered(link.label)}
                    onFocus={() => setHovered(link.label)}
                    onBlur={() => setHovered(null)}
                    className={buttonClass(
                      'text-foreground/65 hover:text-foreground aria-[current=page]:text-foreground relative block rounded-[10px] px-3.5! py-2! text-[14.5px] font-medium transition-colors'
                    )}
                  >
                    {(hovered ?? navigationData.activeLink) === link.label && (
                      <m.span
                        layoutId='lintel-nav-pill'
                        transition={{ type: 'spring', bounce: 0.18, duration: 0.45 }}
                        className='bg-foreground/[0.07] absolute inset-0 rounded-[10px]'
                      />
                    )}
                    <span className='relative'>{link.label}</span>
                  </Button>
                </li>
              ))}
            </ul>

            <div className='ml-auto flex items-center gap-2'>
              <ThemeSwitch />
              <Button
                variant='ghost'
                nativeButton={false}
                render={<a href={navigationData.signIn.href} />}
                className={buttonClass(
                  'text-foreground/80 hover:text-foreground hidden rounded-[8px] px-3! py-2.5! text-[14.5px] font-medium transition-colors sm:inline'
                )}
              >
                {navigationData.signIn.label}
              </Button>
              <ActionButton href={navigationData.action.href} className='max-sm:hidden'>
                {navigationData.action.label}
              </ActionButton>
              <Button
                ref={toggleRef}
                type='button'
                variant='ghost'
                aria-expanded={isOpen}
                aria-controls='lintel-menu'
                aria-label={isOpen ? 'Close menu' : 'Open menu'}
                onClick={() => setIsOpen(value => !value)}
                className={buttonClass(
                  'border-border text-foreground grid size-11 place-items-center rounded-[12px] border lg:hidden'
                )}
              >
                {isOpen ? (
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

            <AnimatePresence>
              {isOpen && (
                <m.div
                  id='lintel-menu'
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }}
                  transition={{ duration: 0.25, ease: EASE_OUT }}
                  className='absolute inset-x-0 top-full lg:hidden'
                >
                  <Card className='border-border bg-card block overflow-visible rounded-[18px] border p-2 text-base leading-[1.5] shadow-[0_24px_48px_-20px_var(--lintel-shadow)] ring-0'>
                    <ul>
                      {navigationData.links.map(link => (
                        <li key={link.label}>
                          <Button
                            variant='ghost'
                            nativeButton={false}
                            render={
                              <a
                                href={link.href}
                                aria-current={link.label === navigationData.activeLink ? 'page' : undefined}
                                onClick={() => setIsOpen(false)}
                              />
                            }
                            className={buttonClass(
                              'text-foreground/75 aria-[current=page]:text-foreground hover:bg-foreground/5 flex w-full justify-start rounded-[14px] px-3! py-3! text-[16px] font-medium transition-colors'
                            )}
                          >
                            {link.label}
                          </Button>
                        </li>
                      ))}
                    </ul>
                    <div className='border-border mt-2 flex items-center justify-between gap-3 border-t px-1 pt-3 pb-1'>
                      <Button
                        variant='ghost'
                        nativeButton={false}
                        render={<a href={navigationData.signIn.href} />}
                        className={buttonClass('text-foreground/80 inline rounded-[8px] px-2! py-2.5! text-[15px]')}
                      >
                        {navigationData.signIn.label}
                      </Button>
                      <ActionButton href={navigationData.action.href}>{navigationData.action.label}</ActionButton>
                    </div>
                  </Card>
                </m.div>
              )}
            </AnimatePresence>
          </nav>
        </div>
      </div>
    </header>
  )
}

export default Header
