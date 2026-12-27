'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Third-party Imports
import { AnimatePresence, motion } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import EmberwallMark from '@/assets/svg/emberwall-mark'
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Data Imports
import { CHAMFER, CORNERS, FOCUS, FRAME, INSET, MONO } from '@/components/shadcn-studio/blocks/hero-section-59/data'

export type NavigationType = {
  brand: string
  links: { label: string; href: string }[]
  action: { label: string; href: string }
}

const GLYPHS = '01<>/#*+=$%_'
const DURATION = 420

const LINK =
  'h-auto gap-0 rounded-none border-0 bg-transparent text-base leading-[1.5] font-normal active:not-aria-[haspopup]:translate-y-0'

export const ScrambleText = ({ text, className }: { text: string; className?: string }) => {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const span = ref.current
    const host = span?.closest('a, button')
    const node = span?.firstChild

    if (!span || !host || !(node instanceof Text)) return

    node.nodeValue = text

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0

    const play = () => {
      cancelAnimationFrame(frame)

      const start = performance.now()

      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / DURATION)
        const settled = Math.floor(progress * text.length)

        node.nodeValue = Array.from(text, (char, i) =>
          i < settled || char === ' ' ? char : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
        ).join('')

        if (progress < 1) frame = requestAnimationFrame(step)
      }

      frame = requestAnimationFrame(step)
    }

    host.addEventListener('pointerenter', play)
    host.addEventListener('focus', play)

    return () => {
      cancelAnimationFrame(frame)
      host.removeEventListener('pointerenter', play)
      host.removeEventListener('focus', play)
    }
  }, [text])

  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  )
}

const Header = ({ navigation }: { navigation: NavigationType }) => {
  const { brand, links, action } = navigation

  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  const barRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const bar = barRef.current
    const root = bar?.closest<HTMLElement>('[data-ew-root]')

    if (!bar || !root) return

    const measure = () => root.style.setProperty('--ew-nav', `${bar.offsetHeight}px`)

    const observer = new ResizeObserver(measure)

    observer.observe(bar)
    document.fonts?.ready.then(measure)
    measure()

    return () => {
      observer.disconnect()
      root.style.removeProperty('--ew-nav')
    }
  }, [])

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

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      className={cn(
        'sticky top-0 z-50 transition-[background-color] duration-300',
        FRAME,
        (scrolled || open) && 'bg-background/80 backdrop-blur-md'
      )}
    >
      <nav
        ref={barRef}
        aria-label='Main'
        className={cn('relative flex h-16 items-center justify-between gap-6 lg:h-[72px]', INSET)}
      >
        <Button
          variant='ghost'
          render={<a href='#top' />}
          nativeButton={false}
          className={cn(LINK, FOCUS, 'text-foreground gap-2.5 rounded-md p-0!')}
        >
          <EmberwallMark className='size-7' />
          <span className='text-[19px] font-medium tracking-[-0.01em]'>{brand}</span>
        </Button>

        <ul className='hidden items-center gap-2 lg:flex'>
          {links.map(link => (
            <li key={link.label}>
              <Button
                variant='ghost'
                render={<a href={link.href} aria-label={link.label} />}
                nativeButton={false}
                className={cn(
                  LINK,
                  FOCUS,
                  'group text-muted-foreground hover:text-foreground relative h-9 px-3.5! transition-colors ease-[ease]'
                )}
              >
                <span
                  className={cn(
                    CORNERS,
                    'absolute inset-1 text-(--ew-amber) opacity-0 group-hover:inset-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                  )}
                  aria-hidden
                />
                <ScrambleText text={link.label} className={cn(MONO, 'text-[12px] tracking-[0.1em] uppercase')} />
              </Button>
            </li>
          ))}
        </ul>

        <div className='flex items-center gap-5'>
          <p
            className={cn(
              MONO,
              'hidden items-center gap-2 text-[11px] tracking-[0.12em] text-(--ew-grey) uppercase xl:flex'
            )}
          >
            <span className='relative flex size-1.5' aria-hidden>
              <span className='absolute inset-0 animate-ping rounded-full bg-(--ew-amber) opacity-60 motion-reduce:hidden' />
              <span className='relative size-1.5 rounded-full bg-(--ew-amber)' />
            </span>
            All devices protected
          </p>
          <Button
            variant='ghost'
            render={<a href={action.href} aria-label={action.label} />}
            nativeButton={false}
            className={cn(
              LINK,
              'group text-foreground focus-visible:outline-offset-2',
              FOCUS,
              'relative hidden h-10 px-5! sm:inline-flex'
            )}
          >
            <span
              className={cn(
                CHAMFER,
                'bg-foreground/25 absolute inset-0 transition-colors duration-300 group-hover:bg-(--ew-action)'
              )}
              aria-hidden
            />
            <span
              className={cn(
                CHAMFER,
                'bg-background absolute inset-px transition-colors duration-300 [--ew-cut:9.6px] group-hover:bg-(--ew-action)'
              )}
              aria-hidden
            />
            <ScrambleText
              text={action.label}
              className={cn(MONO, 'relative text-[12px] font-medium tracking-[0.12em] uppercase')}
            />
          </Button>
          <Button
            ref={menuButtonRef}
            type='button'
            variant='ghost'
            onClick={() => setOpen(value => !value)}
            aria-expanded={open}
            aria-controls='ew-menu'
            aria-label={open ? 'Close menu' : 'Open menu'}
            className={cn(LINK, FOCUS, 'text-foreground relative grid size-11 place-items-center p-0! lg:hidden')}
          >
            <span className={cn(CORNERS, 'text-foreground/40 absolute inset-0')} aria-hidden />
            {open ? (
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

        <div
          className='bg-border absolute inset-x-[18px] bottom-0 h-px overflow-hidden sm:inset-x-[28px] lg:inset-x-[44px]'
          aria-hidden
        >
          <div className='absolute inset-y-0 left-0 w-[22%] animate-[ew-nav-scan_8s_linear_infinite] bg-[linear-gradient(90deg,transparent,var(--ew-amber),transparent)] opacity-70 motion-reduce:animate-none' />
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.ul
            id='ew-menu'
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className={cn('grid gap-1 py-4 lg:hidden', INSET)}
          >
            {[...links, action].map(link => (
              <li key={link.label}>
                <Button
                  variant='ghost'
                  render={<a href={link.href} />}
                  nativeButton={false}
                  onClick={() => setOpen(false)}
                  className={cn(
                    LINK,
                    MONO,
                    'text-foreground hover:bg-foreground/5 h-12 w-full justify-start px-3! text-[13px] tracking-[0.1em] uppercase focus-visible:ring-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ew-amber) focus-visible:outline-solid'
                  )}
                >
                  {link.label}
                </Button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Header
