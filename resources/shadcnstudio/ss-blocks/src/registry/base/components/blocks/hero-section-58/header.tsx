'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Third-party Imports
import { AnimatePresence, m } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import OrreryLogo from '@/assets/svg/orrery-logo'
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Data Imports
import { DISPLAY, FRAME, INSET, MONO } from '@/components/shadcn-studio/blocks/hero-section-58/data'

export type NavigationType = {
  brand: string
  links: { label: string; href: string }[]
  action: { label: string; href: string }
  city: string
  timeZone: string
}

const ISLAND =
  'bg-[linear-gradient(180deg,#ffffff_0%,#f8f8f6_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.95),inset_0_-1px_0_rgb(17_17_20/0.03),0_0_0_1px_rgb(17_17_20/0.05),0_1px_2px_rgb(30_34_50/0.05),0_14px_30px_-20px_rgb(30_34_50/0.4)]'

const ISLAND_SOLID =
  'bg-white bg-none shadow-[inset_0_1px_0_rgb(255_255_255/1),0_0_0_1px_rgb(17_17_20/0.07),0_2px_4px_rgb(30_34_50/0.05),0_18px_40px_-20px_rgb(30_34_50/0.5)]'

const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground'

const ACTION =
  'group bg-foreground text-primary-foreground h-12 gap-2.5 rounded-[14px] border-0 px-4! text-[14.5px] leading-[1.5] font-medium shadow-[0_14px_28px_-14px_rgb(17_17_20/0.75)] transition-transform duration-150 ease-[ease] hover:-translate-y-px active:not-aria-[haspopup]:translate-y-0 focus-visible:outline-offset-4'

const formatTime = (timeZone: string) =>
  new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone }).format(new Date())

const Header = ({ navigation, active }: { navigation: NavigationType; active: boolean }) => {
  const { brand, links, action, city, timeZone } = navigation

  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  const [time, setTime] = useState('')

  const menuButtonRef = useRef<HTMLButtonElement>(null)

  const current = links[0].label

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!active) return

    const tick = () => setTime(formatTime(timeZone))

    tick()

    const id = window.setInterval(tick, 20000)

    return () => window.clearInterval(id)
  }, [active, timeZone])

  useEffect(() => {
    if (!open) return

    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return

      setOpen(false)
      menuButtonRef.current?.focus()
    }

    window.addEventListener('keydown', handleKey)

    return () => window.removeEventListener('keydown', handleKey)
  }, [open])

  return (
    <header className={cn('sticky top-0 isolate z-[200]', FRAME)}>
      <div
        className={cn(
          'pointer-events-none absolute inset-0 -z-10 bg-[#dfe7f4] opacity-0 shadow-[0_1px_0_rgb(17_17_20/0.06),0_12px_28px_-20px_rgb(30_34_50/0.4)] transition-opacity duration-300',
          (scrolled || open) && 'opacity-100'
        )}
        aria-hidden
      />
      <div className={cn('pt-4 pb-2 sm:pt-5', INSET)}>
        <nav aria-label='Main' className='relative flex h-[52px] items-center justify-between gap-4'>
          <Button
            variant='ghost'
            render={<a href='#top' />}
            nativeButton={false}
            className={cn(
              'group text-foreground -ml-2 h-12 gap-2.5 rounded-[14px] border-0 px-2! hover:bg-transparent',
              FOCUS
            )}
          >
            <OrreryLogo className='size-[30px] transition-transform duration-700 ease-out group-hover:rotate-[200deg]' />
            <span className={cn(DISPLAY, 'text-[19px] leading-none font-bold tracking-[-0.03em]')}>{brand}</span>
          </Button>

          <ul
            className={cn(
              'absolute left-1/2 hidden h-[48px] -translate-x-1/2 items-center gap-0.5 rounded-[14px] p-1 lg:flex',
              scrolled ? ISLAND_SOLID : ISLAND
            )}
            onPointerLeave={() => setHovered(null)}
          >
            {links.map(link => (
              <li key={link.label}>
                <Button
                  variant='ghost'
                  render={<a href={link.href} />}
                  nativeButton={false}
                  onPointerEnter={() => setHovered(link.label)}
                  onFocus={() => setHovered(link.label)}
                  onBlur={() => setHovered(null)}
                  aria-current={link.label === current ? 'page' : undefined}
                  className={cn(
                    'relative h-10 gap-2 rounded-[10px] border-0 px-[18px]! text-[14.5px] leading-[1.5] font-normal transition-colors duration-200 ease-[ease] hover:bg-transparent aria-expanded:bg-transparent',
                    FOCUS,
                    link.label === current || hovered === link.label ? 'text-foreground' : 'text-muted-foreground'
                  )}
                >
                  {hovered === link.label && (
                    <m.span
                      layoutId='or-nav-highlight'
                      className='absolute inset-0 rounded-[10px] bg-white shadow-[0_0_0_1px_rgb(17_17_20/0.05),0_4px_12px_-6px_rgb(20_24_40/0.3)]'
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    />
                  )}
                  {link.label === current && (
                    <span className='bg-primary relative size-[5px] rounded-full' aria-hidden />
                  )}
                  <span className='relative'>{link.label}</span>
                </Button>
              </li>
            ))}
          </ul>

          <div className='flex items-center gap-4'>
            <p
              className={cn(
                MONO,
                'text-muted-foreground hidden items-center gap-2 text-[11px] tracking-[0.12em] uppercase xl:flex'
              )}
            >
              {city}
              <span className='text-foreground tabular-nums'>{time || '--:--'}</span>
            </p>
            <span className='bg-border hidden h-5 w-px xl:block' aria-hidden />
            <Button
              render={<a href={action.href} />}
              nativeButton={false}
              className={cn(ACTION, FOCUS, 'hidden sm:inline-flex')}
            >
              {action.label}
              <span className='bg-primary grid size-7 place-items-center rounded-[8px] text-white'>
                <IconPlaceholder
                  lucide='ArrowUpRightIcon'
                  tabler='IconArrowUpRight'
                  hugeicons='ArrowUpRight01Icon'
                  phosphor='ArrowUpRightIcon'
                  remixicon='RiArrowRightUpLine'
                  aria-hidden
                  className='size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                />
              </span>
            </Button>

            <Button
              ref={menuButtonRef}
              type='button'
              variant='ghost'
              onClick={() => setOpen(value => !value)}
              aria-expanded={open}
              aria-controls='or-menu'
              aria-label={open ? 'Close menu' : 'Open menu'}
              className={cn(
                ISLAND,
                'text-foreground relative grid size-12 place-items-center rounded-[14px] border-0 p-0! text-base leading-[1.5] font-normal hover:bg-[#f8f8f6] aria-expanded:bg-[#f8f8f6] lg:hidden',
                FOCUS
              )}
            >
              <span
                className={cn(
                  'absolute h-[1.5px] w-[18px] rounded-full bg-current transition-transform duration-300',
                  open ? 'rotate-45' : '-translate-y-[4px]'
                )}
                aria-hidden
              />
              <span
                className={cn(
                  'absolute h-[1.5px] w-[18px] rounded-full bg-current transition-transform duration-300',
                  open ? '-rotate-45' : 'translate-y-[4px]'
                )}
                aria-hidden
              />
            </Button>
          </div>
        </nav>
      </div>

      <div className={cn('pointer-events-none absolute inset-x-0 top-full lg:hidden', FRAME)}>
        <AnimatePresence>
          {open && (
            <m.div
              id='or-menu'
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                'bg-card pointer-events-auto rounded-[20px] py-3 shadow-[0_0_0_1px_rgb(17_17_20/0.06),0_24px_48px_-20px_rgb(30_34_50/0.45)]',
                INSET
              )}
            >
              <ul className='grid'>
                {links.map(link => (
                  <li key={link.label} className='border-border border-b last:border-0'>
                    <Button
                      variant='ghost'
                      render={<a href={link.href} />}
                      nativeButton={false}
                      onClick={() => setOpen(false)}
                      className={cn(
                        DISPLAY,
                        'text-foreground h-14 w-full justify-between gap-0 rounded-none border-0 p-0! text-[22px] leading-[1.5] font-bold tracking-[-0.02em] hover:bg-transparent',
                        FOCUS
                      )}
                    >
                      {link.label}
                      <IconPlaceholder
                        lucide='ArrowUpRightIcon'
                        tabler='IconArrowUpRight'
                        hugeicons='ArrowUpRight01Icon'
                        phosphor='ArrowUpRightIcon'
                        remixicon='RiArrowRightUpLine'
                        aria-hidden
                        className='size-5 text-(--or-grey)'
                      />
                    </Button>
                  </li>
                ))}
              </ul>
              <Button
                render={<a href={action.href} />}
                nativeButton={false}
                onClick={() => setOpen(false)}
                className={cn(
                  'bg-foreground text-primary-foreground mt-3 h-[52px] w-full gap-2 rounded-[14px] border-0 px-4! text-[15px] leading-[1.5] font-medium focus-visible:outline-offset-4 active:not-aria-[haspopup]:translate-y-0',
                  FOCUS
                )}
              >
                {action.label}
                <IconPlaceholder
                  lucide='ArrowUpRightIcon'
                  tabler='IconArrowUpRight'
                  hugeicons='ArrowUpRight01Icon'
                  phosphor='ArrowUpRightIcon'
                  remixicon='RiArrowRightUpLine'
                  aria-hidden
                  className='size-4'
                />
              </Button>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}

export default Header
