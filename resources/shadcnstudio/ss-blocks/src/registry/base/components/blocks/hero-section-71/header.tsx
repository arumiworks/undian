'use client'

import { useEffect, useId, useState } from 'react'
import type { CSSProperties } from 'react'

import { AnimatePresence, m, useMotionValueEvent, useScroll } from 'motion/react'
import { useTheme } from 'next-themes'

import { cn } from '@/lib/utils'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  DISPLAY_FONT,
  EASE_OUT,
  PRESS,
  PRIMARY,
  TIMING,
  buttonClass
} from '@/components/shadcn-studio/blocks/hero-section-71/data'

import RelayLogo from '@/assets/svg/relay-logo'

type LinkType = {
  label: string
  href: string
}

export type NavigationType = {
  brand: string
  links: (LinkType & { badge?: string })[]
  signIn: LinkType
  action: LinkType
}

// Spelled out: a literal non-breaking space is invisible in the source
const NBSP = String.fromCharCode(160)

const SWIPE_CHAR =
  'relative inline-block whitespace-pre [transition:transform_340ms_cubic-bezier(0.22,1,0.36,1)] [transition-delay:calc(var(--relay-i)*11ms)] after:absolute after:top-[125%] after:left-0 after:content-[attr(data-char)] group-hover/swipe:transform-[translateY(-125%)] group-focus-visible/swipe:transform-[translateY(-125%)] motion-reduce:[transition:none] motion-reduce:group-hover/swipe:transform-none motion-reduce:group-focus-visible/swipe:transform-none'

// Needs a group/swipe ancestor
export const SwipeLetters = ({ text }: { text: string }) => (
  <>
    <span className='sr-only'>{text}</span>
    <span aria-hidden className='-mb-[0.08em] inline-flex overflow-hidden pb-[0.08em] leading-[1.25]'>
      {text.split('').map((char, index) => {
        const glyph = char === ' ' ? NBSP : char

        return (
          <span key={index} data-char={glyph} className={SWIPE_CHAR} style={{ '--relay-i': index } as CSSProperties}>
            {glyph}
          </span>
        )
      })}
    </span>
  </>
)

// Nearly solid from the start, since it floats over the rings
const PILL =
  'border-border border border-solid bg-[color-mix(in_srgb,var(--background)_90%,transparent)] shadow-[0_1px_2px_rgb(var(--relay-shadow)/calc(0.04*var(--relay-shadow-strength))),0_8px_24px_-16px_rgb(var(--relay-shadow)/calc(0.18*var(--relay-shadow-strength)))] backdrop-blur-[12px] [transition:box-shadow_300ms_ease]'

const PILL_SCROLLED =
  'shadow-[0_1px_2px_rgb(var(--relay-shadow)/calc(0.06*var(--relay-shadow-strength))),0_16px_36px_-18px_rgb(var(--relay-shadow)/calc(0.32*var(--relay-shadow-strength)))]'

const LinkBadge = ({ label }: { label: string }) => (
  <Badge
    variant='ghost'
    className={cn(
      'text-primary h-auto gap-0 rounded-[5px] border-0 bg-(--relay-signal-soft) px-1.5 py-px text-[10px] font-semibold tracking-wide uppercase transition-none',
      'leading-[1.5]'
    )}
  >
    {label}
  </Badge>
)

const ThemeToggle = () => {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <Button
      type='button'
      variant='ghost'
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      aria-label='Toggle theme'
      className={buttonClass(
        PRESS,
        'hover:text-foreground hover:bg-muted flex size-11 items-center justify-center rounded-[10px] text-(--relay-grey) lg:size-10'
      )}
    >
      <IconPlaceholder
        lucide='MoonIcon'
        tabler='IconMoon'
        hugeicons='Moon02Icon'
        phosphor='MoonIcon'
        remixicon='RiMoonLine'
        aria-hidden
        className='size-[18px] dark:hidden'
      />
      <IconPlaceholder
        lucide='SunIcon'
        tabler='IconSun'
        hugeicons='Sun03Icon'
        phosphor='SunIcon'
        remixicon='RiSunLine'
        aria-hidden
        className='hidden size-[18px] dark:block'
      />
    </Button>
  )
}

const Header = ({ navigationData }: { navigationData: NavigationType }) => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const menuId = useId()
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', y => setIsScrolled(y > 12))

  useEffect(() => {
    if (!isMenuOpen) return

    const handleKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && setIsMenuOpen(false)

    window.addEventListener('keydown', handleKeyDown)

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  const closeMenu = () => setIsMenuOpen(false)

  return (
    <m.header
      initial={{ opacity: 0, transform: 'translateY(-10px)' }}
      animate={{ opacity: 1, transform: 'translateY(0px)' }}
      transition={{ duration: TIMING.nav, ease: EASE_OUT }}
      className='fixed inset-x-0 top-0 z-50 px-(--relay-nav-side) pt-(--relay-nav-top)'
    >
      <nav
        aria-label='Primary'
        className={cn(
          'mx-auto grid h-(--relay-bar) max-w-[1040px] grid-cols-[1fr_auto] items-center gap-4 rounded-[18px] pr-2 pl-4 sm:pl-5 lg:grid-cols-[auto_1fr_auto] xl:grid-cols-[1fr_auto_1fr] xl:gap-6',
          PILL,
          (isScrolled || isMenuOpen) && PILL_SCROLLED
        )}
      >
        <Button
          variant='ghost'
          nativeButton={false}
          render={<a href='#top' />}
          className={buttonClass(
            'text-foreground flex items-center justify-start gap-2 justify-self-start rounded-[10px]'
          )}
        >
          <RelayLogo className='size-7' />
          <span className={cn('text-[18px] font-semibold tracking-[-0.03em]', DISPLAY_FONT)}>
            {navigationData.brand}
          </span>
        </Button>

        <ul className='hidden items-center gap-0.5 justify-self-center lg:flex xl:gap-1'>
          {navigationData.links.map(link => (
            <li key={link.label}>
              <Button
                variant='ghost'
                nativeButton={false}
                render={<a href={link.href} />}
                className={buttonClass(
                  'group/swipe hover:text-primary flex h-10 items-center gap-1.5 rounded-[10px] px-3! text-[14px] text-(--relay-grey) transition-colors duration-200'
                )}
              >
                <SwipeLetters text={link.label} />
                {link.badge && <LinkBadge label={link.badge} />}
              </Button>
            </li>
          ))}
        </ul>

        <div className='flex items-center gap-2 justify-self-end'>
          <ThemeToggle />
          <Separator
            orientation='vertical'
            aria-hidden
            className='bg-border hidden data-vertical:h-5 data-vertical:w-px data-vertical:self-center sm:block'
          />
          <Button
            variant='ghost'
            nativeButton={false}
            render={<a href={navigationData.signIn.href} />}
            className={buttonClass(
              PRESS,
              'group/swipe text-foreground hover:bg-muted hidden h-10 items-center rounded-[10px] px-3.5! text-[14px] font-medium sm:flex'
            )}
          >
            <SwipeLetters text={navigationData.signIn.label} />
          </Button>
          <Button
            variant='ghost'
            nativeButton={false}
            render={<a href={navigationData.action.href} />}
            className={buttonClass(
              PRESS,
              PRIMARY,
              'group/swipe hidden h-10 items-center rounded-[10px] px-[18px]! text-[14px] font-medium sm:inline-flex'
            )}
          >
            <SwipeLetters text={navigationData.action.label} />
          </Button>
          <Button
            type='button'
            variant='ghost'
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls={menuId}
            onClick={() => setIsMenuOpen(value => !value)}
            className={buttonClass(
              PRESS,
              'text-foreground hover:bg-muted flex size-11 items-center justify-center rounded-[10px] lg:hidden'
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
          <m.div
            id={menuId}
            initial={{ opacity: 0, transform: 'translateY(-8px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            exit={{ opacity: 0, transform: 'translateY(-8px)' }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className='mx-auto mt-2 max-w-[1040px] lg:hidden'
          >
            {/* The menu sits over the headline, so it is opaque rather than glass */}
            <div className={cn('flex flex-col rounded-[18px] p-2', PILL, 'bg-background')}>
              {navigationData.links.map(link => (
                <Button
                  key={link.label}
                  variant='ghost'
                  nativeButton={false}
                  render={<a href={link.href} onClick={closeMenu} />}
                  className={buttonClass(
                    'text-foreground hover:bg-muted hover:text-primary flex h-12 items-center justify-start gap-2 rounded-[14px] px-4! text-[15px] transition-colors duration-200'
                  )}
                >
                  {link.label}
                  {link.badge && <LinkBadge label={link.badge} />}
                </Button>
              ))}
              {/* The bar already shows these from sm up */}
              <div className='mt-2 grid grid-cols-2 gap-2 sm:hidden'>
                <Button
                  variant='ghost'
                  nativeButton={false}
                  render={<a href={navigationData.signIn.href} onClick={closeMenu} />}
                  className={buttonClass(
                    PRESS,
                    'bg-muted text-foreground flex h-12 items-center justify-center rounded-[14px] text-[15px] font-medium'
                  )}
                >
                  {navigationData.signIn.label}
                </Button>
                <Button
                  variant='ghost'
                  nativeButton={false}
                  render={<a href={navigationData.action.href} onClick={closeMenu} />}
                  className={buttonClass(
                    PRESS,
                    PRIMARY,
                    'flex h-12 items-center justify-center rounded-[14px] text-[15px] font-medium'
                  )}
                >
                  {navigationData.action.label}
                </Button>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </m.header>
  )
}

export default Header
