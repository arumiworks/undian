'use client'

import { useEffect, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

import { AnimatePresence, m } from 'motion/react'

import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { FRAME, MONO_FONT, buttonClass } from '@/components/shadcn-studio/blocks/hero-section-73/data'

import BillforgeLogo from '@/assets/svg/billforge-logo'

type PillLinkProps = {
  href: string
  children: string

  className?: string
}

// The pill's height in px, in the hero and the navbar alike; the traced outline's corner radius follows it
const HEIGHT = 52

// The outline's stroke width, in px
const TRACE = 1.5

// Hover and keyboard focus play the same thing
const ON = {
  trace: 'group-hover:[stroke-dashoffset:0] group-focus-visible:[stroke-dashoffset:0]',
  fill: 'group-hover:scale-100 group-hover:opacity-100 group-hover:delay-[380ms] group-focus-visible:scale-100 group-focus-visible:opacity-100 group-focus-visible:delay-[380ms]',
  label:
    'group-hover:text-primary-foreground group-hover:delay-[420ms] group-focus-visible:text-primary-foreground group-focus-visible:delay-[420ms]',
  disc: 'group-hover:bg-background group-hover:text-primary group-hover:delay-[420ms] group-focus-visible:bg-background group-focus-visible:text-primary group-focus-visible:delay-[420ms]'
}

export const PillLink = ({ href, children, className }: PillLinkProps) => {
  const radius = HEIGHT / 2 - TRACE / 2

  return (
    <Button
      variant='ghost'
      nativeButton={false}
      render={<a href={href} />}
      className={buttonClass(
        'group text-foreground focus-visible:outline-primary relative isolate inline-flex shrink-0 items-center rounded-full font-medium tracking-[-0.01em] focus-visible:outline-2 focus-visible:outline-offset-3 active:scale-[0.98]',
        'h-[52px] justify-start gap-4 pr-1.5! pl-6! text-[15px]',
        className
      )}
    >
      <span aria-hidden className='absolute inset-0 -z-10 rounded-full border border-white/22' />
      <svg aria-hidden className='pointer-events-none absolute inset-0 size-full overflow-visible'>
        <rect
          x={TRACE / 2}
          y={TRACE / 2}
          rx={radius}
          pathLength={1}
          fill='none'
          strokeWidth={TRACE}
          strokeDasharray='1'
          className={cn(
            'stroke-primary transition-[stroke-dashoffset] duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] [stroke-dashoffset:1] motion-reduce:transition-none',
            ON.trace
          )}
          style={{ width: `calc(100% - ${TRACE}px)`, height: `calc(100% - ${TRACE}px)` }}
        />
      </svg>

      <span
        aria-hidden
        className={cn(
          'bg-primary absolute inset-[3px] -z-10 scale-x-[0.2] scale-y-50 rounded-full opacity-0 transition-[transform,opacity] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
          ON.fill
        )}
      />

      <span className={cn('transition-colors duration-300', ON.label)}>{children}</span>
      <span
        aria-hidden
        className={cn(
          'bg-foreground text-background grid place-items-center rounded-full transition-colors duration-300',
          ON.disc,
          'size-10'
        )}
      >
        <IconPlaceholder
          lucide='ArrowUpRightIcon'
          tabler='IconArrowUpRight'
          hugeicons='ArrowUpRight01Icon'
          phosphor='ArrowUpRightIcon'
          remixicon='RiArrowRightUpLine'
          className={cn(
            'transition-transform duration-300 ease-out group-hover:rotate-45 group-focus-visible:rotate-45',
            'size-4'
          )}
          strokeWidth={2.2}
        />
      </span>
    </Button>
  )
}

type LinkType = {
  label: string
  href: string
}

export type NavigationType = {
  brand: string
  homeLabel: string
  links: LinkType[]
  action: LinkType
}

const SCROLL_THRESHOLD = 12

const EASE = [0.22, 1, 0.36, 1] as const

// The roll every label in the bar shares on hover
const ROLL =
  'block py-1 transition-transform duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'

// Needs a `group` ancestor
const RollLabel = ({ children, className }: { children: ReactNode; className?: string }) => {
  return (
    <span className={cn('relative -my-1 inline-block overflow-hidden align-top', className)}>
      <span className={cn(ROLL, 'group-hover:-translate-y-full')}>{children}</span>
      <span aria-hidden className={cn(ROLL, 'absolute inset-x-0 top-full group-hover:-translate-y-full')}>
        {children}
      </span>
    </span>
  )
}

// Outside the hero so it stays sticky for the whole page. No blur: the paper can be printing underneath
const Header = ({ navigationData }: { navigationData: NavigationType }) => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [glide, setGlide] = useState<{ x: number; width: number } | null>(null)

  const drop = (delay: number) => ({
    initial: { opacity: 0, y: -10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.55, delay, ease: EASE }
  })

  const glideStyle = {
    width: glide?.width ?? 0,
    transform: `translateX(${glide?.x ?? 0}px)`
  } as CSSProperties

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > SCROLL_THRESHOLD)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Layout is read once, when the pointer reaches a link, not while it moves
  const handleEnter = (link: HTMLElement) => {
    const item = link.parentElement

    if (item) setGlide({ x: item.offsetLeft - 14, width: item.offsetWidth + 28 })
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-50 -mb-[72px] h-[72px] border-b transition-[background-color,border-color] duration-300 xl:-mb-[86px] xl:h-[86px]',
        isMenuOpen
          ? 'bg-background border-white/6'
          : isScrolled
            ? 'bg-background/92 border-white/6'
            : 'border-transparent bg-transparent'
      )}
    >
      <nav aria-label='Main' className={cn(FRAME, 'flex h-full items-center justify-between')}>
        <Button
          variant='ghost'
          nativeButton={false}
          render={<a href='#top' aria-label={navigationData.homeLabel} />}
          className={buttonClass(
            'group text-foreground focus-visible:outline-primary flex items-center justify-start gap-2.5 rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-4'
          )}
        >
          <span className='relative inline-flex'>
            <m.span
              className='inline-flex'
              initial={{ clipPath: 'inset(0% 100% 0% 0%)' }}
              animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.65, 0, 0.35, 1] }}
            >
              <BillforgeLogo className='h-[23px] w-auto overflow-visible text-(--billforge-lime-text)' />
            </m.span>
            <m.span
              aria-hidden
              className='pointer-events-none absolute inset-y-[-3px] left-0 w-full'
              initial={{ x: '-100%', opacity: 1 }}
              animate={{ x: '0%', opacity: [1, 1, 0] }}
              transition={{
                x: { duration: 0.55, delay: 0.1, ease: [0.65, 0, 0.35, 1] },
                opacity: { duration: 0.7, delay: 0.1, times: [0, 0.8, 1] }
              }}
            >
              <span className='bg-primary absolute top-0 right-0 h-full w-[2px] rounded-full shadow-[0_0_10px_rgb(200_245_130/0.8)]' />
            </m.span>
          </span>
          <m.span className='text-[21px] font-semibold tracking-[-0.03em] xl:text-[22px]' {...drop(0.2)}>
            <RollLabel>{navigationData.brand}</RollLabel>
          </m.span>
        </Button>

        <div className='hidden items-center gap-[clamp(14px,calc(10vw-124px),36px)] lg:flex'>
          <ul
            className='relative flex items-center gap-[clamp(10px,calc(10vw-128px),32px)]'
            onPointerLeave={() => setGlide(null)}
          >
            <span
              aria-hidden
              className={cn(
                'pointer-events-none absolute inset-y-[-8px] left-0 rounded-full bg-white/[0.09] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                glide ? 'opacity-100' : 'opacity-0'
              )}
              style={glideStyle}
            />
            {navigationData.links.map((link, index) => (
              <m.li key={link.label} className='relative' {...drop(0.28 + index * 0.06)}>
                <Button
                  variant='ghost'
                  nativeButton={false}
                  render={<a href={link.href} />}
                  onPointerEnter={event => handleEnter(event.currentTarget as HTMLElement)}
                  onFocus={event => handleEnter(event.currentTarget as HTMLElement)}
                  onBlur={() => setGlide(null)}
                  className={buttonClass(
                    'group text-foreground/80 hover:text-foreground focus-visible:text-foreground block rounded-[6px] text-[clamp(13.5px,1.05vw,14px)] transition-colors duration-300 focus-visible:outline-hidden'
                  )}
                >
                  <RollLabel>{link.label}</RollLabel>
                </Button>
              </m.li>
            ))}
          </ul>
          {/* Narrower below 1520px, where the bar shares its width with the printer */}
          <m.div {...drop(0.46)}>
            <PillLink href={navigationData.action.href} className='max-[1520px]:gap-3 max-[1520px]:pl-5!'>
              {navigationData.action.label}
            </PillLink>
          </m.div>
        </div>

        {/* The entrance sits on a wrapper, off the button itself */}
        <m.div className='lg:hidden' {...drop(0.2)}>
          <Button
            type='button'
            variant='ghost'
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls='bf-menu'
            onClick={() => setIsMenuOpen(open => !open)}
            className={buttonClass(
              'text-foreground focus-visible:outline-primary relative grid size-11 place-items-center rounded-full border border-white/14 focus-visible:outline-2'
            )}
          >
            <span
              aria-hidden
              className={cn(
                'absolute h-[1.5px] w-[18px] rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                isMenuOpen ? 'rotate-45' : '-translate-y-[3.5px]'
              )}
            />
            <span
              aria-hidden
              className={cn(
                'absolute h-[1.5px] w-[18px] rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                isMenuOpen ? '-rotate-45' : 'translate-y-[3.5px]'
              )}
            />
          </Button>
        </m.div>
      </nav>

      <AnimatePresence>
        {isMenuOpen && (
          <m.div
            id='bf-menu'
            className='bg-background h-[calc(100svh-72px)] overflow-y-auto lg:hidden'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            <ul className={cn(FRAME, 'flex flex-col pt-3 pb-6')}>
              {navigationData.links.map((link, index) => (
                <m.li
                  key={link.label}
                  className='border-b border-white/[0.07]'
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.04 + index * 0.05, ease: EASE }}
                >
                  <Button
                    variant='ghost'
                    nativeButton={false}
                    render={<a href={link.href} onClick={() => setIsMenuOpen(false)} />}
                    className={buttonClass(
                      'group text-foreground flex h-14 w-full items-center justify-between text-[22px] font-medium tracking-[-0.02em]'
                    )}
                  >
                    <RollLabel>{link.label}</RollLabel>
                    <span className={cn(MONO_FONT, 'text-muted-foreground text-[11px]')}>0{index + 1}</span>
                  </Button>
                </m.li>
              ))}
              <m.li
                className='pt-5'
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.2, ease: EASE }}
              >
                <PillLink href={navigationData.action.href}>{navigationData.action.label}</PillLink>
              </m.li>
            </ul>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Header
