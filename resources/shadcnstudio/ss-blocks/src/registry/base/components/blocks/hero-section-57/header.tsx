'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

// Third-party Imports
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import SyntraMark from '@/assets/svg/syntra-mark'
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

export type NavigationType = {
  brand: { name: string; href: string }
  links: { label: string; href: string }[]
  login: { label: string; href: string }
  cta: { label: string; href: string }
}

const EASE = [0.22, 1, 0.36, 1] as const

const BARE =
  'h-auto min-h-0 gap-0 rounded-none border-0 bg-transparent p-0! text-base leading-[1.5] font-normal hover:bg-transparent active:not-aria-[haspopup]:translate-y-0'

const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary'

export const FlipLabel = ({ children, className }: { children: ReactNode; className?: string }) => {
  return (
    <span className='inline-grid [transform:translateZ(calc(var(--d)*-1))_rotateX(0deg)] transition-transform duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] [--d:0.75em] [transform-style:preserve-3d] group-hover/button:[transform:translateZ(calc(var(--d)*-1))_rotateX(90deg)] group-focus-visible/button:[transform:translateZ(calc(var(--d)*-1))_rotateX(90deg)] motion-reduce:transition-none motion-reduce:group-hover/button:[transform:translateZ(calc(var(--d)*-1))] motion-reduce:group-focus-visible/button:[transform:translateZ(calc(var(--d)*-1))]'>
      <span
        className={cn(
          'inline-flex h-[1.5em] [transform:translateZ(var(--d))] items-center justify-center leading-[1.5em] [backface-visibility:hidden] [grid-area:1/1]',
          className
        )}
      >
        {children}
      </span>
      <span
        aria-hidden
        className={cn(
          'inline-flex h-[1.5em] [transform:rotateX(-90deg)_translateZ(var(--d))] items-center justify-center leading-[1.5em] [backface-visibility:hidden] [grid-area:1/1]',
          className
        )}
      >
        {children}
      </span>
    </span>
  )
}

const Header = ({ navigation }: { navigation: NavigationType }) => {
  const { brand, links, login, cta } = navigation

  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  const wrapRef = useRef<HTMLElement>(null)

  const reduce = useReducedMotion()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // The hero fills what the nav leaves, so the nav's real height is measured again whenever it wraps, resizes or the font lands
  useEffect(() => {
    const el = wrapRef.current
    const root = el?.closest<HTMLElement>('[data-sy-root]')

    if (!el || !root) return

    const measure = () => root.style.setProperty('--sy-nav-space', `${el.getBoundingClientRect().height}px`)
    const observer = new ResizeObserver(measure)

    measure()
    observer.observe(el)
    document.fonts?.ready.then(measure)

    return () => observer.disconnect()
  }, [])

  return (
    <header
      ref={wrapRef}
      className='sticky top-0 z-50 animate-[sy-drop_600ms_cubic-bezier(0.22,1,0.36,1)_backwards] motion-reduce:animate-none'
    >
      <div
        className={cn(
          'border-b transition-[background-color,border-color] duration-300 ease-[ease]',
          scrolled || open
            ? 'border-b-(--sy-line) bg-[rgb(var(--sy-frost)/0.78)] backdrop-blur-[14px]'
            : 'border-b-transparent'
        )}
      >
        <nav
          aria-label='Primary'
          className='mx-auto flex h-18 max-w-360 items-center justify-between px-(--sy-gutter) lg:h-24'
        >
          <a href={brand.href} aria-label={`${brand.name} home`} className='text-foreground flex items-center gap-2.5'>
            <SyntraMark className='size-9' />
            <span className='text-[26px] font-medium tracking-[-0.04em]'>{brand.name}</span>
          </a>

          <ul className='hidden items-center gap-10 lg:flex'>
            {links.map(link => (
              <li key={link.label}>
                <Button
                  variant='ghost'
                  size='sm'
                  nativeButton={false}
                  render={<a href={link.href} />}
                  className={cn(
                    BARE,
                    'text-foreground hover:text-primary focus-visible:text-primary inline-flex items-center py-2! text-[16px] transition-colors duration-200 focus-visible:ring-0 focus-visible:outline-none',
                    'leading-[1.5]'
                  )}
                >
                  {link.label}
                </Button>
              </li>
            ))}
          </ul>

          <div className='flex items-center gap-2 sm:gap-4'>
            <Button
              variant='ghost'
              size='sm'
              nativeButton={false}
              render={<a href={login.href} />}
              className={cn(
                BARE,
                'text-foreground hover:text-primary hidden px-3! py-2! text-[16px] transition-colors duration-200 sm:block',
                'leading-[1.5]'
              )}
            >
              {login.label}
            </Button>
            <Button
              variant='ghost'
              size='sm'
              nativeButton={false}
              render={<a href={cta.href} />}
              className={cn(
                BARE,
                FOCUS,
                'bg-foreground hover:bg-foreground text-background hover:text-background inline-flex h-11 items-center rounded-full px-5! text-[15px] font-medium [perspective:600px] sm:h-13 sm:px-6! sm:text-[16px]',
                'leading-[1.5]'
              )}
            >
              <FlipLabel className='gap-2'>
                {cta.label}
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                  strokeWidth={1.8}
                  aria-hidden
                  className='size-4'
                />
              </FlipLabel>
            </Button>
            <Button
              variant='ghost'
              size='sm'
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls='sy-mobile-menu'
              onClick={() => setOpen(value => !value)}
              className={cn(BARE, 'text-foreground grid size-11 place-items-center rounded-full lg:hidden')}
            >
              {open ? (
                <IconPlaceholder
                  lucide='XIcon'
                  tabler='IconX'
                  hugeicons='Cancel01Icon'
                  phosphor='XIcon'
                  remixicon='RiCloseLine'
                  strokeWidth={1.6}
                  className='size-5'
                />
              ) : (
                <IconPlaceholder
                  lucide='MenuIcon'
                  tabler='IconMenu2'
                  hugeicons='Menu01Icon'
                  phosphor='ListIcon'
                  remixicon='RiMenuLine'
                  strokeWidth={1.6}
                  className='size-5'
                />
              )}
            </Button>
          </div>
        </nav>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id='sy-mobile-menu'
              initial={reduce ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EASE }}
              className='px-(--sy-gutter) pb-5 lg:hidden'
            >
              <ul className='border-foreground/8 flex flex-col border-t pt-2'>
                {[...links, login].map(link => (
                  <li key={link.label}>
                    <Button
                      variant='ghost'
                      size='sm'
                      nativeButton={false}
                      render={<a href={link.href} onClick={() => setOpen(false)} />}
                      className={cn(
                        BARE,
                        'text-foreground flex h-12 w-full items-center justify-start text-[16px]',
                        'leading-[1.5]'
                      )}
                    >
                      {link.label}
                    </Button>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}

export default Header
