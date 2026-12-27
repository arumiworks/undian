'use client'

import { useEffect, useRef, useState } from 'react'

import { AnimatePresence, m } from 'motion/react'

import { useTheme } from 'next-themes'

import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { VIEW_ORDER, buttonClass, useReducedMotion } from '@/components/shadcn-studio/blocks/hero-section-74/data'
import type { ViewCopyType, ViewId } from '@/components/shadcn-studio/blocks/hero-section-74/data'

import NoorStudioLogo from '@/assets/svg/noor-studio-logo'

// Measures itself into --noor-nav-space, so the grid fills the rest of the first screen. No blur: the tiles move behind
// it
const DOT_CLASS =
  'bg-primary size-1.5 shrink-0 rounded-full transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]'

const DOT_HIDDEN = 'scale-0 group-hover:scale-100 group-focus-visible:scale-100'

export type NavigationType = {
  brand: { name: string; suffix: string }
  action: { label: string; href: string }
}

type HeaderProps = {
  navigationData: NavigationType
  views: Record<ViewId, ViewCopyType>
  view: ViewId
  onViewChange: (view: ViewId) => void
}

const Header = ({ navigationData, views, view, onViewChange }: HeaderProps) => {
  const { resolvedTheme, setTheme } = useTheme()

  const [isScrolled, setIsScrolled] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  const headerRef = useRef<HTMLElement>(null)

  const isReducedMotion = useReducedMotion()

  useEffect(() => {
    const header = headerRef.current

    if (!header) return

    const root = header.closest<HTMLElement>('[data-noor-root]')
    const measure = () => root?.style.setProperty('--noor-nav-space', `${header.offsetHeight}px`)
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

  const handleToggle = () => {
    setIsOpen(open => !open)
  }

  const handleView = (next: ViewId) => {
    onViewChange(next)
    setIsOpen(false)
  }

  return (
    <header ref={headerRef} className='sticky top-0 z-40'>
      <nav
        aria-label='Main'
        className={cn(
          'relative border-b border-transparent transition-[background-color,border-color,box-shadow] duration-300',
          (isScrolled || isOpen) &&
            'border-border bg-[color-mix(in_srgb,var(--background)_96%,transparent)] shadow-[0_10px_24px_-18px_rgb(0_0_0/0.35)]'
        )}
      >
        {/* Mirrors the hero's frame, so the logo and button line up with the headline and board */}
        <div className='mx-auto max-w-[1760px] px-4 sm:px-6 lg:px-8'>
          <div
            className={cn(
              'border-foreground/15 flex h-[4.5rem] items-center justify-between border-b transition-[border-color] duration-300 lg:mx-1.5',

              // Once the bar draws its own full-width line, this framed divider steps aside
              (isScrolled || isOpen) && 'border-transparent'
            )}
          >
            <Button
              variant='ghost'
              size='sm'
              nativeButton={false}
              render={<a href='#' />}
              aria-label={`${navigationData.brand.name}${navigationData.brand.suffix}, home`}
              className={buttonClass(
                'text-foreground flex min-h-11 items-center gap-2.5 text-[1.35rem] font-extrabold tracking-[-0.05em] max-sm:gap-2 max-sm:text-[1.2rem]'
              )}
            >
              <NoorStudioLogo className='size-7' />
              <span>
                {navigationData.brand.name}
                <span className='text-muted-foreground font-semibold max-[360px]:hidden'>
                  {navigationData.brand.suffix}
                </span>
              </span>
            </Button>

            <ul className='hidden items-center gap-1 lg:flex'>
              {VIEW_ORDER.map(id => (
                <li key={id}>
                  <Button
                    variant='ghost'
                    size='sm'
                    type='button'
                    aria-current={view === id ? 'page' : undefined}
                    onClick={() => handleView(id)}
                    className={buttonClass(
                      'group inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-[0.95rem] font-medium tracking-[-0.01em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-(--noor-accent-ink)',
                      view === id
                        ? 'text-(--noor-accent-ink)'
                        : 'hover:text-foreground focus-visible:text-foreground text-(--noor-soft)'
                    )}
                  >
                    <span aria-hidden className={cn(DOT_CLASS, view === id ? 'scale-100' : DOT_HIDDEN)} />
                    {views[id].label}
                  </Button>
                </li>
              ))}
            </ul>

            <div className='flex items-center gap-1.5 max-sm:gap-0.5'>
              <Button
                variant='ghost'
                size='sm'
                type='button'
                onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                aria-label='Toggle theme'
                className={buttonClass(
                  'text-foreground hover:bg-foreground/6 inline-flex size-11 items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-(--noor-accent-ink) max-sm:size-10'
                )}
              >
                <IconPlaceholder
                  lucide='SunIcon'
                  tabler='IconSun'
                  hugeicons='Sun03Icon'
                  phosphor='SunIcon'
                  remixicon='RiSunLine'
                  aria-hidden
                  className='hidden size-5 dark:block'
                  strokeWidth={2}
                />
                <IconPlaceholder
                  lucide='MoonIcon'
                  tabler='IconMoon'
                  hugeicons='Moon02Icon'
                  phosphor='MoonIcon'
                  remixicon='RiMoonLine'
                  aria-hidden
                  className='size-5 dark:hidden'
                  strokeWidth={2}
                />
              </Button>
              <Button
                variant='ghost'
                size='sm'
                nativeButton={false}
                render={<a href={navigationData.action.href} />}
                className={buttonClass(
                  'bg-primary text-primary-foreground group hover:text-background focus-visible:text-background relative isolate inline-flex min-h-11 items-center gap-1.5 overflow-hidden rounded-full pr-3.5 pl-5 text-[0.92rem] font-semibold whitespace-nowrap transition-[color,transform] duration-300 active:scale-[0.97] max-sm:pr-3 max-sm:pl-3.5 max-sm:text-[0.86rem]'
                )}
              >
                <span aria-hidden className='noor-fill bg-foreground absolute inset-0 -z-10' />
                {navigationData.action.label}
                <IconPlaceholder
                  lucide='ArrowUpRightIcon'
                  tabler='IconArrowUpRight'
                  hugeicons='ArrowUpRight01Icon'
                  phosphor='ArrowUpRightIcon'
                  remixicon='RiArrowRightUpLine'
                  aria-hidden
                  className='size-4 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                  strokeWidth={2.2}
                />
              </Button>
              <Button
                variant='ghost'
                size='sm'
                type='button'
                onClick={handleToggle}
                aria-expanded={isOpen}
                aria-controls='noor-mobile-menu'
                aria-label={isOpen ? 'Close menu' : 'Open menu'}
                className={buttonClass(
                  'text-foreground hover:bg-foreground/6 inline-flex size-11 items-center justify-center rounded-full transition-colors duration-200 max-sm:size-10 lg:hidden'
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
          </div>
        </div>

        {/* Floats below the bar, so opening it never changes the space the hero reserves */}
        <AnimatePresence>
          {isOpen && (
            <m.ul
              id='noor-mobile-menu'
              initial={isReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className='border-border bg-background absolute inset-x-4 top-[calc(100%+0.5rem)] rounded-[18px] border p-2 shadow-[0_24px_48px_-24px_rgb(17_17_17/0.35)] sm:inset-x-6 lg:hidden'
            >
              {VIEW_ORDER.map(id => (
                <li key={id}>
                  <Button
                    variant='ghost'
                    size='sm'
                    type='button'
                    aria-current={view === id ? 'page' : undefined}
                    onClick={() => handleView(id)}
                    className={buttonClass(
                      'group flex min-h-12 w-full items-center gap-2 rounded-[14px] px-3 text-left text-[1rem] font-medium',
                      view === id ? 'text-(--noor-accent-ink)' : 'text-foreground'
                    )}
                  >
                    <span aria-hidden className={cn(DOT_CLASS, view === id ? 'scale-100' : DOT_HIDDEN)} />
                    {views[id].label}
                  </Button>
                </li>
              ))}
            </m.ul>
          )}
        </AnimatePresence>
      </nav>
    </header>
  )
}

export default Header
