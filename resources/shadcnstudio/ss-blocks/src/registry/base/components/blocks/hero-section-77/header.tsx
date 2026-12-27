'use client'

import { useEffect, useState } from 'react'
import type { CSSProperties, MouseEvent, ReactNode } from 'react'

import { flushSync } from 'react-dom'

import { useTheme } from 'next-themes'

import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { EASE_OUT, FRAME, buttonClass } from '@/components/shadcn-studio/blocks/hero-section-77/data'

import PaylarkLogo from '@/assets/svg/paylark-logo'

// TypeScript 5.5's DOM types don't include the View Transitions API
type ViewTransitionDocumentType = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void> }
}

export type NavigationType = {
  brand: string
  links: { label: string; href: string }[]
  signIn: { label: string; href: string }
  action: { label: string; href: string }
}

const STRIP_COUNT = 7
const STRIP_WAIT = 38

const TONES = {
  primary:
    'bg-primary text-primary-foreground hover:text-background focus-visible:text-background [--strip-fill:var(--foreground)] shadow-[0_12px_22px_-12px_var(--primary)]',
  light:
    'bg-card text-foreground hover:text-background focus-visible:text-background [--strip-fill:var(--foreground)] shadow-[inset_0_0_0_1px_var(--border),0_10px_20px_-12px_rgb(20_33_61/0.35)]'
}

type CtaButtonProps = {
  label: string
  icon: ReactNode
  tone?: keyof typeof TONES
  href?: string
  onClick?: () => void
  className?: string
}

// Under the mouse, strips rise one after another and fill the button
export const CtaButton = ({ label, icon, tone = 'primary', href, onClick, className }: CtaButtonProps) => {
  const look = buttonClass(
    'group/cta focus-visible:outline-foreground relative inline-flex h-13 min-w-43 cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-[14px] px-6 text-[16px] font-semibold tracking-[-0.015em] whitespace-nowrap transition-[color,scale] duration-300 focus-visible:outline-offset-3 active:scale-97',
    TONES[tone],
    className
  )

  const content = (
    <>
      <span aria-hidden className='absolute -inset-px flex'>
        {Array.from({ length: STRIP_COUNT }, (_, index) => (
          <span
            key={index}
            style={{ '--wait': `${index * STRIP_WAIT}ms` } as CSSProperties}
            className='-mr-px flex-1 origin-bottom scale-y-0 bg-(--strip-fill) transition-transform delay-(--wait) duration-420 ease-[cubic-bezier(0.65,0,0.2,1)] group-hover/cta:scale-y-100 group-focus-visible/cta:scale-y-100 motion-reduce:transition-none'
          />
        ))}
      </span>
      <span className='relative'>{label}</span>
      <span
        className={cn(
          EASE_OUT,
          'relative transition-transform duration-400 group-hover/cta:translate-x-1 motion-reduce:transition-none'
        )}
      >
        {icon}
      </span>
    </>
  )

  return href ? (
    <Button variant='ghost' size='sm' nativeButton={false} render={<a href={href} />} className={look}>
      {content}
    </Button>
  ) : (
    <Button variant='ghost' size='sm' type='button' onClick={onClick} className={look}>
      {content}
    </Button>
  )
}

export const ArrowIcon = () => (
  <IconPlaceholder
    lucide='ArrowRightIcon'
    tabler='IconArrowRight'
    hugeicons='ArrowRight02Icon'
    phosphor='ArrowRightIcon'
    remixicon='RiArrowRightLine'
    aria-hidden
    className='size-5'
  />
)

const SWITCH = { duration: 1150, spread: 0.46, frames: 40 }

const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2)

// The new theme rises as strips from the foot of the page, outwards from the switch, along the page's own grid
const raiseStrips = (from: number) => {
  const strip = document.querySelector<HTMLElement>('[data-strip]')?.offsetWidth ?? 80
  const width = document.documentElement.clientWidth
  const start = ((width / 2) % strip) - strip
  const count = Math.ceil((width - start) / strip)
  const height = window.innerHeight
  const farthest = Math.max(from - start, start + count * strip - from)

  const outlineAt = (time: number) => {
    const points = [`${start}px ${height}px`]

    for (let index = 0; index < count; index += 1) {
      const left = start + index * strip
      const wait = (Math.abs(left + strip / 2 - from) / farthest) * SWITCH.spread
      const risen = ease(Math.min(1, Math.max(0, (time - wait) / (1 - SWITCH.spread))))
      const top = (height * (1 - risen)).toFixed(1)

      points.push(`${left}px ${top}px`, `${left + strip}px ${top}px`)
    }

    return `polygon(${points.join(',')},${start + count * strip}px ${height}px)`
  }

  return document.documentElement.animate(
    { clipPath: Array.from({ length: SWITCH.frames + 1 }, (_, index) => outlineAt(index / SWITCH.frames)) },
    { duration: SWITCH.duration, easing: 'linear', pseudoElement: '::view-transition-new(root)' }
  )
}

const RING = 'rounded-[8px] focus-visible:outline-foreground focus-visible:outline-2 focus-visible:outline-offset-4'

const ICON_BUTTON = cn(
  RING,
  'hover:text-primary grid size-11 cursor-pointer items-center justify-center justify-items-center transition-colors duration-200'
)

// A red line drawn in from the left and wiped away to the right
const LINE =
  'after:bg-primary after:ease-[cubic-bezier(0.22,1,0.36,1)] after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5 after:origin-right after:scale-x-0 after:rounded-full after:transition-transform after:duration-400 hover:after:origin-left hover:after:scale-x-100 motion-reduce:after:transition-none'

const LINK = cn(
  RING,
  LINE,
  'relative flex min-h-11 items-center text-[16px] font-medium tracking-[-0.015em] whitespace-nowrap'
)

const THEME_ICON =
  'size-5 transition-[scale,rotate,opacity] duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] [grid-area:1/1] motion-reduce:transition-none'

const Header = ({ navigationData }: { navigationData: NavigationType }) => {
  const { resolvedTheme, setTheme } = useTheme()

  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleTheme = (event: MouseEvent<HTMLButtonElement>) => {
    const next = resolvedTheme === 'dark' ? 'light' : 'dark'

    // A click leaves no focus ring behind; a key press keeps it
    if (event.detail > 0) event.currentTarget.blur()

    const viewDocument = document as ViewTransitionDocumentType

    if (!viewDocument.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTheme(next)

      return
    }

    const { left, width } = event.currentTarget.getBoundingClientRect()
    const transition = viewDocument.startViewTransition(() => flushSync(() => setTheme(next)))

    transition.ready.then(() => raiseStrips(left + width / 2)).catch(() => {})
  }

  return (
    <header className='sticky top-0 z-30 -mb-16 h-16 motion-safe:animate-[pl-drop_0.7s_cubic-bezier(0.22,1,0.36,1)_backwards] lg:-mb-25 lg:h-25 lg:pt-4 lg:max-[1440px]:-mb-18 lg:max-[1440px]:h-18 lg:max-[1440px]:pt-0'>
      {/* Always there on phones and tablets, so a quick scroll never shows the page through it */}
      <div
        aria-hidden
        className={cn(
          'bg-background absolute inset-0 transition-[opacity,box-shadow] duration-150',
          isScrolled ? 'shadow-[0_1px_0_var(--border)]' : 'lg:opacity-0'
        )}
      />
      <nav aria-label='Main' className={cn(FRAME, 'relative flex h-full items-center')}>
        <Button
          variant='ghost'
          size='sm'
          nativeButton={false}
          render={<a href='#top' />}
          className={buttonClass(
            RING,
            'group/logo flex min-h-11 items-center gap-2 text-[20px] font-bold tracking-[-0.045em] lg:gap-2.5 lg:text-[24px]'
          )}
        >
          <PaylarkLogo
            className={cn(
              EASE_OUT,
              'text-primary size-6.5 transition-transform duration-400 group-hover/logo:-translate-y-0.5 group-hover/logo:-rotate-6 motion-reduce:transition-none lg:size-7.5'
            )}
          />
          {navigationData.brand}
        </Button>

        {/* The first link keeps its line until another is under the mouse */}
        <ul className='group/links ml-14 hidden items-center gap-8.5 lg:flex'>
          {navigationData.links.map((link, index) => (
            <li key={link.label}>
              <Button
                variant='ghost'
                size='sm'
                nativeButton={false}
                render={<a href={link.href} />}
                className={buttonClass(
                  LINK,
                  index === 0 && 'after:scale-x-100 group-hover/links:not-hover:after:scale-x-0 hover:after:scale-x-100'
                )}
              >
                {link.label}
              </Button>
            </li>
          ))}
        </ul>

        <div className='ml-auto flex items-center gap-2 lg:gap-3'>
          <Button
            variant='ghost'
            size='sm'
            type='button'
            onClick={handleTheme}
            aria-label='Toggle theme'
            className={buttonClass(ICON_BUTTON)}
          >
            <IconPlaceholder
              lucide='MoonIcon'
              tabler='IconMoon'
              hugeicons='Moon02Icon'
              phosphor='MoonIcon'
              remixicon='RiMoonLine'
              aria-hidden
              className={cn(THEME_ICON, 'dark:scale-40 dark:rotate-90 dark:opacity-0')}
            />
            <IconPlaceholder
              lucide='SunIcon'
              tabler='IconSun'
              hugeicons='Sun03Icon'
              phosphor='SunIcon'
              remixicon='RiSunLine'
              aria-hidden
              className={cn(THEME_ICON, 'scale-40 -rotate-90 opacity-0 dark:scale-100 dark:rotate-0 dark:opacity-100')}
            />
          </Button>
          <Button
            variant='ghost'
            size='sm'
            nativeButton={false}
            render={<a href={navigationData.signIn.href} />}
            className={buttonClass(LINK, 'mr-3 hidden xl:flex')}
          >
            {navigationData.signIn.label}
          </Button>
          <CtaButton
            label={navigationData.action.label}
            href={navigationData.action.href}
            icon={<ArrowIcon />}
            className='hidden sm:inline-flex'
          />
          <Button
            variant='ghost'
            size='sm'
            type='button'
            onClick={() => setIsOpen(open => !open)}
            aria-expanded={isOpen}
            aria-controls='pl-mobile-menu'
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            className={buttonClass(ICON_BUTTON, 'lg:hidden')}
          >
            {isOpen ? (
              <IconPlaceholder
                lucide='XIcon'
                tabler='IconX'
                hugeicons='Cancel01Icon'
                phosphor='XIcon'
                remixicon='RiCloseLine'
                aria-hidden
                className='size-6'
              />
            ) : (
              <IconPlaceholder
                lucide='MenuIcon'
                tabler='IconMenu2'
                hugeicons='Menu01Icon'
                phosphor='ListIcon'
                remixicon='RiMenuLine'
                aria-hidden
                className='size-6'
              />
            )}
          </Button>
        </div>

        <ul
          id='pl-mobile-menu'
          className={cn(
            'bg-card absolute inset-x-4 top-full rounded-[18px] p-2 shadow-[0_18px_40px_rgb(10_20_45/0.25)] sm:inset-x-6 lg:hidden',
            !isOpen && 'hidden'
          )}
        >
          {[...navigationData.links, navigationData.signIn].map(link => (
            <li key={link.label}>
              <Button
                variant='ghost'
                size='sm'
                nativeButton={false}
                render={<a href={link.href} />}
                onClick={() => setIsOpen(false)}
                className={buttonClass(RING, 'hover:bg-muted block rounded-[14px] px-4 py-3.5 text-[16px] font-medium')}
              >
                {link.label}
              </Button>
            </li>
          ))}
          <li>
            <Button
              variant='ghost'
              size='sm'
              nativeButton={false}
              render={<a href={navigationData.action.href} />}
              onClick={() => setIsOpen(false)}
              className={buttonClass(
                RING,
                'bg-primary text-primary-foreground mt-1 grid min-h-13 items-center justify-items-center rounded-[14px] text-[16px] font-semibold'
              )}
            >
              {navigationData.action.label}
            </Button>
          </li>
        </ul>
      </nav>
    </header>
  )
}

export default Header
