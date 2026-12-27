'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'

// Third-party Imports
import { AnimatePresence, MotionConfig, motion } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import UproarMark from '@/assets/svg/uproar-mark'
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

const DISPLAY = 'font-[family-name:"Archivo","Uproar_Display_Fallback",ui-sans-serif,system-ui,sans-serif]'

const INSET = 'px-(--up-inset)'

const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-solid focus-visible:outline-primary'

const BARE =
  'h-auto min-h-0 gap-0 rounded-none border-0 bg-transparent p-0! text-[length:inherit] leading-[1.5] font-normal hover:bg-transparent active:not-aria-[haspopup]:translate-y-0'

export type NavigationType = {
  brand: { name: string; href: string }
  links: string[]
  action: string
}

const EASE = [0.22, 1, 0.36, 1] as const

const EASE_CLASS = 'ease-[cubic-bezier(0.22,1,0.36,1)]'

type RollButtonProps = {
  href: string
  label: string
  className?: string
}

const ARROW = `absolute inset-0 size-full transition-[transform,color] duration-[380ms,300ms] ${EASE_CLASS}`

// The black pill CTA: on hover a red circle bursts out from the arrow and floods the pill, each letter rolls up to a fresh copy of itself one after another, and the arrow flies off top-right as a new one slides in
export const RollButton = ({ href, label, className }: RollButtonProps) => {
  return (
    <Button
      nativeButton={false}
      render={<a href={href} />}
      className={cn(
        BARE,
        FOCUS,
        'bg-foreground text-background [&:hover]:bg-foreground [&:hover]:text-foreground group-focus-visible/button:text-foreground relative isolate flex items-center gap-2 overflow-hidden rounded-full font-medium transition-[color] duration-300 ease-[ease]',
        className,
        'leading-[1.5]'
      )}
    >
      <span
        aria-hidden
        className={cn(
          'bg-primary absolute top-1/2 right-[1.6rem] -z-10 size-4 [transform:translate(50%,-50%)_scale(0)] rounded-full transition-transform duration-[520ms] group-focus-visible/button:[transform:translate(50%,-50%)_scale(36)] group-[:hover]/button:[transform:translate(50%,-50%)_scale(36)]',
          EASE_CLASS,
          'motion-reduce:inset-0 motion-reduce:h-auto motion-reduce:w-auto motion-reduce:[transform:none] motion-reduce:rounded-none motion-reduce:opacity-0 motion-reduce:transition-opacity motion-reduce:duration-200 motion-reduce:group-focus-visible/button:[transform:none] motion-reduce:group-focus-visible/button:opacity-100 motion-reduce:group-[:hover]/button:[transform:none] motion-reduce:group-[:hover]/button:opacity-100'
        )}
      />
      <span className='sr-only'>{label}</span>
      <span aria-hidden className='inline-flex overflow-hidden leading-[1.4]'>
        {Array.from(label).map((char, index) => (
          <span
            key={index}
            style={{ '--i': index } as CSSProperties}
            className='inline-block [text-shadow:0_1.4em_currentColor] [transition:transform_420ms_cubic-bezier(0.22,1,0.36,1)_calc(var(--i)*18ms),color_300ms_ease] group-focus-visible/button:-translate-y-[1.4em] group-[:hover]/button:-translate-y-[1.4em] motion-reduce:group-focus-visible/button:translate-y-0 motion-reduce:group-[:hover]/button:translate-y-0'
          >
            {char === ' ' ? ' ' : char}
          </span>
        ))}
      </span>
      <span aria-hidden className='relative size-[1.15em] overflow-hidden'>
        <IconPlaceholder
          lucide='ArrowUpRightIcon'
          tabler='IconArrowUpRight'
          hugeicons='ArrowUpRight01Icon'
          phosphor='ArrowUpRightIcon'
          remixicon='RiArrowRightUpLine'
          strokeWidth={2.2}
          className={cn(
            ARROW,
            'group-focus-visible/button:translate-x-[110%] group-focus-visible/button:-translate-y-[110%] group-[:hover]/button:translate-x-[110%] group-[:hover]/button:-translate-y-[110%] motion-reduce:group-focus-visible/button:translate-0 motion-reduce:group-[:hover]/button:translate-0'
          )}
        />
        <IconPlaceholder
          lucide='ArrowUpRightIcon'
          tabler='IconArrowUpRight'
          hugeicons='ArrowUpRight01Icon'
          phosphor='ArrowUpRightIcon'
          remixicon='RiArrowRightUpLine'
          strokeWidth={2.2}
          className={cn(
            ARROW,
            '-translate-x-[110%] translate-y-[110%] group-focus-visible/button:translate-x-0 group-focus-visible/button:translate-y-0 group-focus-visible/button:delay-90 group-[:hover]/button:translate-x-0 group-[:hover]/button:translate-y-0 group-[:hover]/button:delay-90 motion-reduce:hidden'
          )}
        />
      </span>
    </Button>
  )
}

const Header = ({ navigation }: { navigation: NavigationType }) => {
  const { brand, links, action } = navigation

  const [menuOpen, setMenuOpen] = useState(false)

  const headerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const header = headerRef.current
    const root = header?.closest<HTMLElement>('[data-up-root]')

    if (!header || !root) return

    const measure = () => root.style.setProperty('--up-nav', `${header.offsetHeight}px`)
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

  return (
    <MotionConfig reducedMotion='user'>
      <header
        ref={headerRef}
        data-open={menuOpen}
        className='border-border bg-background sticky top-0 z-40 border-b data-[open=true]:z-60'
      >
        <nav
          aria-label='Main'
          className={cn(
            INSET,
            'grid h-16 grid-cols-[1fr_auto] items-center lg:h-[4.75rem] lg:grid-cols-[1fr_auto_1fr]'
          )}
        >
          <a
            href={brand.href}
            data-intro-target
            className={cn('text-foreground flex min-h-11 items-center gap-2 justify-self-start', FOCUS)}
          >
            <UproarMark data-intro-mark className='text-primary size-8 lg:size-9' />
            <span
              data-intro-word
              className={cn(
                'text-[22px] leading-none font-black tracking-[-0.03em] uppercase font-stretch-75% lg:text-[25px]',
                DISPLAY
              )}
            >
              {brand.name}
              <sup className='ml-0.5 text-[10px] font-semibold'>®</sup>
            </span>
          </a>

          <ul className='hidden items-center gap-2 lg:flex'>
            {links.map(link => (
              <li key={link}>
                <Button
                  variant='ghost'
                  size='sm'
                  nativeButton={false}
                  render={<a href='#' />}
                  className={cn(
                    BARE,
                    FOCUS,
                    'text-foreground [&:hover]:text-foreground relative flex h-11 items-center px-5! text-[16px]',
                    'leading-[1.5]'
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      'text-primary absolute top-1/2 left-[0.55rem] [transform:translate(-6px,-54%)] opacity-0 transition-[opacity,transform] duration-[180ms,260ms] group-focus-visible/button:[transform:translate(0,-54%)] group-focus-visible/button:opacity-100 group-[:hover]/button:[transform:translate(0,-54%)] group-[:hover]/button:opacity-100 motion-reduce:[transform:translate(0,-54%)]',
                      EASE_CLASS
                    )}
                  >
                    (
                  </span>
                  {link}
                  <span
                    aria-hidden
                    className={cn(
                      'text-primary absolute top-1/2 right-[0.55rem] [transform:translate(6px,-54%)] opacity-0 transition-[opacity,transform] duration-[180ms,260ms] group-focus-visible/button:[transform:translate(0,-54%)] group-focus-visible/button:opacity-100 group-[:hover]/button:[transform:translate(0,-54%)] group-[:hover]/button:opacity-100 motion-reduce:[transform:translate(0,-54%)]',
                      EASE_CLASS
                    )}
                  >
                    )
                  </span>
                </Button>
              </li>
            ))}
          </ul>

          <div className='flex items-center gap-1.5 justify-self-end'>
            <RollButton href='#' label={action} className='hidden h-12 px-6! text-[16px] sm:flex' />
            <Button
              variant='ghost'
              size='sm'
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls='up-mobile-menu'
              onClick={() => setMenuOpen(open => !open)}
              className={cn(
                BARE,
                FOCUS,
                'text-foreground [&:hover]:text-foreground -mr-2 flex size-11 items-center justify-center text-base lg:hidden',
                'leading-6'
              )}
            >
              {menuOpen ? (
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
          {menuOpen && (
            <motion.div
              id='up-mobile-menu'
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EASE }}
              className='border-border bg-background absolute inset-x-0 top-full border-b px-5 pt-2 pb-5 lg:hidden'
            >
              <ul className='flex flex-col'>
                {links.map(link => (
                  <li key={link} className='border-border border-b'>
                    <Button
                      variant='ghost'
                      size='sm'
                      nativeButton={false}
                      render={<a href='#' onClick={() => setMenuOpen(false)} />}
                      className={cn(
                        BARE,
                        FOCUS,
                        'text-foreground [&:hover]:text-foreground flex min-h-14 w-full items-center justify-start text-[28px] font-extrabold uppercase font-stretch-75%',
                        DISPLAY,
                        'leading-[1.5]'
                      )}
                    >
                      {link}
                    </Button>
                  </li>
                ))}
              </ul>
              <Button
                nativeButton={false}
                render={<a href='#' />}
                className={cn(
                  BARE,
                  FOCUS,
                  'bg-foreground text-background [&:hover]:bg-foreground mt-4 flex h-12 items-center justify-center gap-2 rounded-full text-[16px] font-medium',
                  'leading-[1.5]'
                )}
              >
                {action}
                <IconPlaceholder
                  lucide='ArrowUpRightIcon'
                  tabler='IconArrowUpRight'
                  hugeicons='ArrowUpRight01Icon'
                  phosphor='ArrowUpRightIcon'
                  remixicon='RiArrowRightUpLine'
                  strokeWidth={2.2}
                  aria-hidden
                  className='size-[18px]'
                />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </MotionConfig>
  )
}

export default Header
