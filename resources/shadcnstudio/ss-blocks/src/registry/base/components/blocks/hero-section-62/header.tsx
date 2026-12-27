'use client'

// React Imports
import { useEffect, useState, useSyncExternalStore } from 'react'
import type { RefObject } from 'react'

import { flushSync } from 'react-dom'

// Third-party Imports
import { motion, useAnimate } from 'motion/react'
import { useTheme } from 'next-themes'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { CruncheryLogo } from '@/components/shadcn-studio/blocks/hero-section-62/illustrations'

// Data Imports
import {
  BUTTON_BASE,
  DISPLAY,
  FRAME,
  NAV,
  useReducedMotion
} from '@/components/shadcn-studio/blocks/hero-section-62/data'

// TypeScript 5.5's DOM types don't include the View Transitions API
type ViewTransitionDocumentType = Document & {
  startViewTransition?: (update: () => void) => unknown
}

const ICON_BUTTON =
  'size-10 rounded-[12px] bg-transparent sm:size-11 text-(color:--cr-bar-ink) transition-colors duration-200 ease-[ease] hover:bg-(color:--cr-bar-ink)/5 hover:text-(color:--cr-bar-ink) focus-visible:outline-primary focus-visible:outline-offset-2 aria-expanded:bg-transparent'

const subscribe = () => () => {}

const ThemeSwitch = () => {
  const { resolvedTheme, setTheme } = useTheme()

  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )

  const isDark = mounted && resolvedTheme === 'dark'

  const icon =
    'absolute size-5 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'

  const handleClick = () => {
    const next = isDark ? 'light' : 'dark'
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
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      onClick={handleClick}
      className={cn(BUTTON_BASE, ICON_BUTTON, 'relative cursor-pointer overflow-hidden', 'leading-[1.5]')}
    >
      <IconPlaceholder
        lucide='SunIcon'
        tabler='IconSun'
        hugeicons='Sun03Icon'
        phosphor='SunIcon'
        remixicon='RiSunLine'
        aria-hidden
        className={cn(icon, isDark ? 'translate-y-6 rotate-45 opacity-0' : 'translate-y-0 rotate-0 opacity-100')}
      />
      <IconPlaceholder
        lucide='MoonIcon'
        tabler='IconMoon'
        hugeicons='Moon02Icon'
        phosphor='MoonIcon'
        remixicon='RiMoonLine'
        aria-hidden
        className={cn(icon, isDark ? 'translate-y-0 rotate-0 opacity-100' : '-translate-y-6 -rotate-90 opacity-0')}
      />
    </Button>
  )
}

type HeaderProps = {
  cartCount: number
  cartRef: RefObject<HTMLAnchorElement | null>
  badgeRef: RefObject<SVGSVGElement | null>
  isLogoHidden: boolean
  activeHref: string
  onNavigate: (href: string) => void
}

const Header = ({ cartCount, cartRef, badgeRef, isLogoHidden, activeHref, onNavigate }: HeaderProps) => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  const reduceMotion = useReducedMotion()
  const [pulseRef, animate] = useAnimate<HTMLSpanElement>()

  useEffect(() => {
    if (reduceMotion || cartCount === 0 || !pulseRef.current) return

    animate(pulseRef.current, { scale: [1, 1.16, 0.96, 1] }, { duration: 0.45, ease: 'easeOut' })
  }, [animate, cartCount, pulseRef, reduceMotion])

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLink = (href: string) => {
    onNavigate(href)
    setIsOpen(false)
  }

  return (
    <header className={cn(FRAME, 'sticky top-0 z-40 py-2.5')}>
      <nav
        aria-label='Main'
        className={cn(
          'relative flex h-14 items-center justify-between rounded-[16px] border border-(color:--cr-bar-edge) bg-(color:--cr-bar) pr-2 pl-4 text-(color:--cr-bar-ink) shadow-[inset_0_1px_0_var(--cr-bar-shine),0_6px_16px_-12px_rgb(90_50_15/0.45)] transition-shadow duration-300 sm:pl-5',
          isScrolled && 'shadow-[inset_0_1px_0_var(--cr-bar-shine),0_12px_28px_-14px_rgb(90_50_15/0.55)]'
        )}
      >
        <a
          href='#'
          className={cn(
            DISPLAY,
            'flex min-h-11 items-center gap-1.5 text-[1.2rem] leading-[1.5] font-normal tracking-[-0.01em] uppercase sm:gap-2 sm:text-[1.4rem]',
            isLogoHidden && 'opacity-0'
          )}
        >
          <CruncheryLogo ref={badgeRef} className='size-7 sm:size-8' />
          {NAV.logo}
        </a>

        <ul className='absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex'>
          {NAV.links.map(link => (
            <li key={link.label} className='relative'>
              {link.href === activeHref && (
                <motion.span
                  aria-hidden
                  layoutId='cr-nav-sticker'
                  transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 30 }}
                  className='border-primary-foreground bg-primary absolute inset-x-0 inset-y-1 -rotate-2 rounded-[12px] border-2 shadow-[0_6px_12px_-6px_rgb(60_30_0/0.45)]'
                />
              )}
              <Button
                variant='ghost'
                nativeButton={false}
                render={
                  <a
                    href={link.href}
                    onClick={() => handleLink(link.href)}
                    aria-current={link.href === activeHref ? 'page' : undefined}
                  />
                }
                className={cn(
                  BUTTON_BASE,
                  'focus-visible:outline-primary relative min-h-11 rounded-[12px] bg-transparent px-4! text-[0.95rem] transition-colors duration-200 ease-[ease] focus-visible:outline-offset-2',
                  link.href === activeHref
                    ? 'text-primary-foreground hover:text-primary-foreground font-bold hover:bg-transparent'
                    : 'font-medium text-(color:--cr-bar-ink) hover:bg-(color:--cr-bar-ink)/5 hover:text-(color:--cr-bar-ink)',
                  'leading-[1.5]'
                )}
              >
                {link.label}
              </Button>
            </li>
          ))}
        </ul>

        <div className='flex items-center gap-0.5 sm:gap-1'>
          <ThemeSwitch />
          <Button
            type='button'
            variant='ghost'
            size='icon'
            aria-label='Search snacks'
            className={cn(BUTTON_BASE, ICON_BUTTON, 'hidden sm:inline-flex', 'leading-[1.5]')}
          >
            <IconPlaceholder
              lucide='SearchIcon'
              tabler='IconSearch'
              hugeicons='SearchIcon'
              phosphor='MagnifyingGlassIcon'
              remixicon='RiSearchLine'
              aria-hidden
              className='size-5'
            />
          </Button>
          <Button
            variant='ghost'
            nativeButton={false}
            render={<a ref={cartRef} href={NAV.cartHref} aria-label={`Cart, ${cartCount} items`} />}
            className={cn(
              BUTTON_BASE,
              'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus-visible:outline-primary relative min-h-10 gap-2 rounded-[12px] pr-1.5! pl-3! text-[0.9rem] font-bold tracking-wide uppercase focus-visible:outline-offset-2 sm:min-h-11 sm:pr-2! sm:pl-4!',
              'leading-[1.5]'
            )}
          >
            <span ref={pulseRef} className='inline-flex items-center gap-2'>
              <IconPlaceholder
                lucide='ShoppingBasketIcon'
                tabler='IconBasket'
                hugeicons='ShoppingBasket03Icon'
                phosphor='BasketIcon'
                remixicon='RiShoppingBasket2Line'
                aria-hidden
                className='size-[18px]'
              />
              <span className='hidden sm:inline'>Cart</span>
              <motion.span
                key={cartCount}
                aria-hidden
                initial={reduceMotion || cartCount === 0 ? false : { scale: 1.6 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 14 }}
                className='bg-primary-foreground text-foreground flex h-7 min-w-7 items-center justify-center rounded-[8px] px-1.5 text-sm font-bold'
              >
                {cartCount}
              </motion.span>
            </span>
            {!reduceMotion && cartCount > 0 && (
              <motion.span
                key={`ring-${cartCount}`}
                aria-hidden
                initial={{ opacity: 0.7, scale: 1 }}
                animate={{ opacity: 0, scale: 1.45 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className='border-primary pointer-events-none absolute inset-0 rounded-[12px] border-2'
              />
            )}
          </Button>
          <Button
            type='button'
            variant='ghost'
            size='icon'
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isOpen}
            aria-controls='cr-mobile-menu'
            onClick={() => setIsOpen(open => !open)}
            className={cn(BUTTON_BASE, ICON_BUTTON, 'lg:hidden', 'leading-[1.5]')}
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
      </nav>

      <div
        id='cr-mobile-menu'
        className={cn(FRAME, 'absolute inset-x-0 top-full lg:hidden', isOpen ? 'block' : 'hidden')}
      >
        <ul className='rounded-[24px] border border-(color:--cr-panel-ink)/10 bg-(color:--cr-panel) p-2 text-(color:--cr-panel-ink) shadow-[0_18px_40px_-20px_rgb(28_26_25/0.45)]'>
          {NAV.links.map(link => (
            <li key={link.label}>
              <Button
                variant='ghost'
                nativeButton={false}
                render={
                  <a
                    href={link.href}
                    onClick={() => handleLink(link.href)}
                    aria-current={link.href === activeHref ? 'page' : undefined}
                  />
                }
                className={cn(
                  BUTTON_BASE,
                  'focus-visible:outline-primary min-h-12 w-full justify-start rounded-[12px] px-4! text-base focus-visible:outline-offset-2',
                  link.href === activeHref
                    ? 'border-primary-foreground bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground border-2 font-bold shadow-[0_6px_12px_-8px_rgb(60_30_0/0.45)]'
                    : 'bg-transparent font-medium text-(color:--cr-bar-ink) hover:bg-(color:--cr-bar-ink)/5 hover:text-(color:--cr-bar-ink)',
                  'leading-[1.5]'
                )}
              >
                {link.label}
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}

export default Header
