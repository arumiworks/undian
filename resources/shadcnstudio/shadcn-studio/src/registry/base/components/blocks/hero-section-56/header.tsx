'use client'

// React Imports
import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'

// Third-party Imports
import { AnimatePresence, motion } from 'motion/react'

// Util Imports
import { cn } from '@/registry/base/lib/utils'

// Component Imports
import PathstudioPathMark from '@/assets/svg/pathstudio-path-mark'
import { Button } from '@/registry/base/ui/button'
import { BookCallButton, useReady } from '@/registry/base/components/blocks/hero-section-56/path'

export type NavigationType = {
  brand: { name: string; href: string }
  links: { label: string; href: string; active?: boolean }[]
  login: { label: string; href: string }
  cta: { label: string; href: string }
  menuNote: string
}

const EASE = [0.22, 1, 0.36, 1] as const

const SERIF = 'font-[family-name:"Newsreader","Ps_Serif_Fallback",ui-serif,Georgia,serif]'

const CAPS =
  'font-[family-name:"Inter","Ps_Sans_Fallback",ui-sans-serif,system-ui,sans-serif] font-medium tracking-[0.24em] uppercase'

const WRAP = 'mx-auto w-[min(100%_-_2*var(--ps-gutter),1280px)]'

const TRIM = '[text-box:trim-both_cap_alphabetic]'

const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-[1.5px] focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-primary'

const BARE =
  'h-auto min-h-0 gap-0 rounded-none border-0 bg-transparent p-0! text-base leading-[1.5] font-normal hover:bg-transparent aria-expanded:bg-transparent active:not-aria-[haspopup]:translate-y-0'

const BurgerLines = ({ isOpen }: { isOpen: boolean }) => {
  return (
    <span aria-hidden className='relative block h-[10px] w-[22px]'>
      <motion.span
        className='bg-primary absolute inset-x-0 top-0 h-[1.5px] rounded-full'
        animate={
          isOpen ? { transform: 'translateY(4.25px) rotate(45deg)' } : { transform: 'translateY(0px) rotate(0deg)' }
        }
        transition={{ duration: 0.4, ease: EASE }}
      />
      <motion.span
        className='bg-primary absolute right-0 bottom-0 h-[1.5px] rounded-full'
        animate={
          isOpen
            ? { transform: 'translateY(-4.25px) rotate(-45deg)', width: 22 }
            : { transform: 'translateY(0px) rotate(0deg)', width: 14 }
        }
        transition={{ duration: 0.4, ease: EASE }}
      />
    </span>
  )
}

const RollText = ({ text }: { text: string }) => {
  return (
    <span aria-hidden className='inline-flex overflow-hidden leading-[1.25]'>
      {[...text].map((letter, index) => (
        <span
          key={index}
          data-letter={letter}
          style={{ '--ps-roll-i': index } as CSSProperties}
          className='text-foreground after:text-primary relative inline-block whitespace-pre transition-[translate] [transition-delay:calc(var(--ps-roll-i)*28ms)] duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/roll:-translate-y-full group-focus-visible/roll:-translate-y-full after:absolute after:top-full after:left-0 after:content-[attr(data-letter)] motion-reduce:duration-1'
        >
          {letter === ' ' ? ' ' : letter}
        </span>
      ))}
    </span>
  )
}

const Header = ({ navigation }: { navigation: NavigationType }) => {
  const { brand, links, login, cta, menuNote } = navigation
  const ready = useReady()

  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [pointed, setPointed] = useState<number | null>(null)

  const activeIndex = Math.max(
    0,
    links.findIndex(link => link.active)
  )

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!isMenuOpen) return

    const root = document.documentElement
    const previous = root.style.overflow
    const handleKey = (event: globalThis.KeyboardEvent) => event.key === 'Escape' && setIsMenuOpen(false)

    root.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)

    return () => {
      root.style.overflow = previous
      window.removeEventListener('keydown', handleKey)
    }
  }, [isMenuOpen])

  return (
    <header
      className={cn(
        'border-border sticky top-0 z-30 border-b transition-[background-color,box-shadow] duration-350 ease-[ease] motion-reduce:duration-1',
        isMenuOpen
          ? 'bg-background'
          : isScrolled
            ? 'bg-[rgb(var(--ps-frost)/0.86)] shadow-[0_10px_30px_-22px_rgb(20_20_20/0.35)] backdrop-blur-[14px]'
            : 'bg-[rgb(var(--ps-frost)/0)]'
      )}
    >
      <motion.nav
        initial={{ opacity: 0, transform: 'translateY(-10px)' }}
        animate={ready ? { opacity: 1, transform: 'translateY(0px)' } : { opacity: 0, transform: 'translateY(-10px)' }}
        transition={{ delay: 0, duration: 0.8, ease: EASE }}
        aria-label='Main'
        className={cn(WRAP, 'grid h-(--ps-nav-h) grid-cols-[1fr_auto] items-center lg:grid-cols-[1fr_auto_1fr]')}
      >
        <a
          href={brand.href}
          className={cn(
            SERIF,
            FOCUS,
            'group/brand text-primary flex items-center gap-2 justify-self-start text-[26px] font-medium tracking-[-0.02em] [font-variation-settings:"opsz"_48] lg:text-[28px]'
          )}
        >
          <PathstudioPathMark className='size-[27px] shrink-0 lg:size-[30px] group-hover/brand:[&_path]:animate-[ps-mark-draw_700ms_cubic-bezier(0.65,0,0.35,1)_both] group-hover/brand:[&_path]:[stroke-dasharray:40] group-focus-visible/brand:[&_path]:animate-[ps-mark-draw_700ms_cubic-bezier(0.65,0,0.35,1)_both] group-focus-visible/brand:[&_path]:[stroke-dasharray:40] motion-reduce:[&_path]:animate-none!' />
          <span className={TRIM}>{brand.name}</span>
        </a>

        <ul
          onPointerLeave={() => setPointed(null)}
          className={cn(
            SERIF,
            'text-foreground border-border hidden items-center rounded-full border bg-(--ps-capsule) p-1 text-[15px] whitespace-nowrap lg:flex xl:text-[15.5px]'
          )}
        >
          {links.map((link, index) => {
            const hasPill = (pointed ?? activeIndex) === index

            return (
              <li key={link.label} className='relative'>
                {hasPill && (
                  <motion.span
                    aria-hidden
                    layoutId='ps-nav-pill'
                    className='bg-primary/[0.07] absolute inset-0 rounded-full'
                    transition={{ duration: 0.45, ease: EASE }}
                  />
                )}
                <Button
                  variant='ghost'
                  size='sm'
                  nativeButton={false}
                  render={
                    <a
                      href={link.href}
                      aria-current={link.active ? 'page' : undefined}
                      onPointerEnter={() => setPointed(index)}
                      onFocus={() => setPointed(index)}
                      onBlur={() => setPointed(null)}
                    />
                  }
                  className={cn(
                    BARE,
                    FOCUS,
                    SERIF,
                    'relative flex h-9 items-center rounded-full px-[clamp(8px,calc(2.4vw-16.6px),18px)]! text-[15px] transition-colors duration-300 xl:text-[15.5px]',
                    hasPill ? 'text-primary hover:text-primary' : 'text-foreground/80 hover:text-foreground/80',
                    'leading-[1.5]'
                  )}
                >
                  <span className={TRIM}>{link.label}</span>
                  {link.active && <span aria-hidden className='bg-primary ml-2 size-1 rounded-full' />}
                </Button>
              </li>
            )
          })}
        </ul>

        <div className='flex items-center gap-[clamp(20px,2.5vw,36px)] justify-self-end whitespace-nowrap'>
          <Button
            variant='ghost'
            size='sm'
            nativeButton={false}
            render={<a href={login.href} aria-label={login.label} />}
            className={cn(
              BARE,
              FOCUS,
              SERIF,
              'group/roll relative hidden items-center py-2! text-[16px] lg:inline-flex',
              'leading-[1.5]'
            )}
          >
            <RollText text={login.label} />
          </Button>
          <span aria-hidden className='bg-border -mx-[clamp(6px,0.9vw,14px)] hidden h-5 w-px xl:block' />
          <BookCallButton href={cta.href} label={cta.label} size='nav' className='hidden lg:inline-flex' />
          <Button
            variant='ghost'
            size='sm'
            aria-expanded={isMenuOpen}
            aria-controls='ps-mobile-menu'
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setIsMenuOpen(open => !open)}
            className={cn(BARE, FOCUS, '-mr-2.5 flex size-11 items-center justify-center rounded-full lg:hidden')}
          >
            <BurgerLines isOpen={isMenuOpen} />
          </Button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id='ps-mobile-menu'
            className='bg-background fixed inset-x-0 top-(--ps-nav-h) bottom-0 flex flex-col overflow-y-auto lg:hidden'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <ul className={cn(WRAP, SERIF, 'text-foreground flex flex-col pt-6')}>
              {[...links, login].map((link, index) => (
                <motion.li
                  key={link.label}
                  className='border-border border-b'
                  initial={{ opacity: 0, transform: 'translateY(18px)' }}
                  animate={{ opacity: 1, transform: 'translateY(0px)' }}
                  transition={{ delay: 0.06 + index * 0.05, duration: 0.6, ease: EASE }}
                >
                  <a
                    href={link.href}
                    onClick={() => setIsMenuOpen(false)}
                    className={cn(
                      FOCUS,
                      'flex min-h-[68px] items-baseline gap-4 text-[clamp(28px,8vw,36px)] tracking-[-0.015em] [font-variation-settings:"opsz"_48]'
                    )}
                  >
                    <span className={cn(CAPS, 'w-6 shrink-0 text-[10px] text-(--ps-sage)')}>
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {link.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.div
              className={cn(WRAP, 'mt-auto pt-10 pb-[max(28px,env(safe-area-inset-bottom))]')}
              initial={{ opacity: 0, transform: 'translateY(18px)' }}
              animate={{ opacity: 1, transform: 'translateY(0px)' }}
              transition={{ delay: 0.32, duration: 0.6, ease: EASE }}
            >
              <BookCallButton
                href={cta.href}
                label={cta.label}
                size='hero'
                onClick={() => setIsMenuOpen(false)}
                className='w-full'
              />
              <p className={cn(SERIF, 'text-muted-foreground mt-3 text-center text-[14px] italic')}>{menuNote}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Header
