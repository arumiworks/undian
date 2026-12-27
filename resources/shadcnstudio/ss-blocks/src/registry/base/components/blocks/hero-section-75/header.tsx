'use client'

import { useContext, useEffect, useId, useRef, useState } from 'react'

import { flushSync } from 'react-dom'

import { AnimatePresence, m } from 'motion/react'

import { useTheme } from 'next-themes'

import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  CLASSES,
  EASE,
  FOCUS,
  FROST,
  IntroContext,
  ON_SKY,
  SERIF,
  SURFACE,
  buttonClass,
  useReducedMotion
} from '@/components/shadcn-studio/blocks/hero-section-75/data'
import RollText from '@/components/shadcn-studio/blocks/hero-section-75/roll-text'

import { LOTUS_PETALS } from '@/assets/svg/solace-logo'

// TypeScript 5.5's DOM types don't include the View Transitions API
type ViewTransitionDocumentType = Document & {
  startViewTransition?: (update: () => void) => unknown
}

type MenuId = 'classes' | 'retreats'

type RetreatType = { place: string; dates: string; detail: string; href: string }

export type NavigationType = {
  brand: string
  links: { label: string; href: string; menu?: MenuId }[]
  signIn: { label: string; href: string }
  action: { label: string; href: string }
  firstClass: { eyebrow: string; title: string; detail: string; cta: string; href: string }
  retreats: RetreatType[]
  allRetreats: { label: string; href: string }
}

const MENU_FOCUS = 'focus-visible:outline-foreground focus-visible:outline-2 focus-visible:outline-offset-2'

const stagger = (index: number) => ({
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.25, delay: 0.04 + index * 0.025, ease: 'easeOut' as const }
})

const ArrowIcon = ({ className }: { className: string }) => (
  <IconPlaceholder
    lucide='ArrowRightIcon'
    tabler='IconArrowRight'
    hugeicons='ArrowRight02Icon'
    phosphor='ArrowRightIcon'
    remixicon='RiArrowRightLine'
    aria-hidden
    className={className}
  />
)

const ChevronIcon = ({ className }: { className: string }) => (
  <IconPlaceholder
    lucide='ChevronDownIcon'
    tabler='IconChevronDown'
    hugeicons='ArrowDown01Icon'
    phosphor='CaretDownIcon'
    remixicon='RiArrowDownSLine'
    aria-hidden
    className={className}
    strokeWidth={2.2}
  />
)

const ClassesPanel = ({ firstClass }: { firstClass: NavigationType['firstClass'] }) => (
  <div className='flex w-[46rem] gap-2'>
    <ul className='grid flex-1 grid-cols-2 content-start gap-0.5'>
      {CLASSES.map((item, index) => (
        <m.li key={item.label} {...stagger(index)}>
          <a
            href='#classes'
            className={cn(
              MENU_FOCUS,
              'group/item hover:bg-accent flex items-center gap-3 rounded-[14px] p-2 transition-colors'
            )}
          >
            <img
              src={item.image}
              alt=''
              width={40}
              height={40}
              loading='lazy'
              className='bg-muted size-10 shrink-0 rounded-[10px] object-cover transition-transform duration-300 group-hover/item:scale-105'
            />
            <span className='min-w-0'>
              <span className='text-foreground block text-sm font-medium'>{item.label}</span>
              <span className='text-muted-foreground block text-xs leading-snug'>{item.detail}</span>
            </span>
          </a>
        </m.li>
      ))}
    </ul>

    <a
      href={firstClass.href}
      className={cn(
        MENU_FOCUS,
        ON_SKY,
        'group/card flex w-52 shrink-0 flex-col rounded-[14px] bg-(image:--solace-sky) p-5 ring-1 ring-white/60'
      )}
    >
      <span className='text-[11px] font-semibold tracking-[0.16em] text-white/80 uppercase'>{firstClass.eyebrow}</span>
      <span className={cn(SERIF, 'mt-2 text-[22px] leading-tight')}>{firstClass.title}</span>
      <span className='mt-2 text-[13px] leading-snug text-white/90'>{firstClass.detail}</span>
      <span className='mt-auto inline-flex items-center gap-1.5 pt-4 text-[13px] font-semibold'>
        {firstClass.cta}
        <ArrowIcon className='size-3.5 transition-transform duration-300 group-hover/card:translate-x-1' />
      </span>
    </a>
  </div>
)

const RetreatsPanel = ({
  retreats,
  allRetreats
}: {
  retreats: RetreatType[]
  allRetreats: NavigationType['allRetreats']
}) => (
  <div className='w-80'>
    <ul className='grid gap-0.5'>
      {retreats.map((retreat, index) => (
        <m.li key={retreat.place} {...stagger(index)}>
          <a
            href={retreat.href}
            className={cn(MENU_FOCUS, 'hover:bg-accent flex items-center gap-3 rounded-[14px] p-2.5 transition-colors')}
          >
            <span className='bg-background ring-border grid size-10 shrink-0 place-items-center rounded-[10px] text-(--solace-quiet) ring-1'>
              <IconPlaceholder
                lucide='MapPinIcon'
                tabler='IconMapPin'
                hugeicons='Location01Icon'
                phosphor='MapPinIcon'
                remixicon='RiMapPinLine'
                aria-hidden
                className='size-4'
              />
            </span>
            <span className='min-w-0 flex-1'>
              <span className='text-foreground block text-sm font-medium'>{retreat.place}</span>
              <span className='text-muted-foreground block text-xs'>{retreat.detail}</span>
            </span>
            <span className='text-primary shrink-0 text-xs font-semibold'>{retreat.dates}</span>
          </a>
        </m.li>
      ))}
    </ul>
    <a
      href={allRetreats.href}
      className={cn(
        MENU_FOCUS,
        'group/all border-border text-foreground mx-1 mt-1 flex items-center justify-between rounded-[10px] border-t px-1.5 pt-3 pb-1.5 text-[13px] font-semibold'
      )}
    >
      {allRetreats.label}
      <ArrowIcon className='text-primary size-3.5 transition-transform duration-300 group-hover/all:translate-x-1' />
    </a>
  </div>
)

type NavDropdownProps = {
  label: string
  menu: MenuId
  navigationData: NavigationType
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
}

// Opens on hover with a short grace period, so the pointer can travel down into the panel
const NavDropdown = ({ label, menu, navigationData, isOpen, onOpenChange }: NavDropdownProps) => {
  const rootRef = useRef<HTMLLIElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const panelId = useId()

  const open = () => {
    clearTimeout(closeTimer.current)
    onOpenChange(true)
  }

  const closeSoon = () => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => onOpenChange(false), 140)
  }

  useEffect(() => {
    if (!isOpen) return

    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      onOpenChange(false)
      buttonRef.current?.focus()
    }

    const handlePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) onOpenChange(false)
    }

    document.addEventListener('keydown', handleKey)
    document.addEventListener('pointerdown', handlePointer)

    return () => {
      document.removeEventListener('keydown', handleKey)
      document.removeEventListener('pointerdown', handlePointer)
    }
  }, [isOpen, onOpenChange])

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  return (
    <li
      ref={rootRef}
      className='relative'
      onPointerEnter={event => event.pointerType === 'mouse' && open()}
      onPointerLeave={event => event.pointerType === 'mouse' && closeSoon()}
      onBlur={event => !rootRef.current?.contains(event.relatedTarget as Node) && onOpenChange(false)}
    >
      <Button
        ref={buttonRef}
        variant='ghost'
        size='sm'
        type='button'
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => onOpenChange(!isOpen)}
        className={buttonClass(
          FOCUS,
          'hover:text-foreground flex min-h-11 cursor-pointer items-center gap-1 rounded-full text-[15px] transition-colors',
          isOpen ? 'text-foreground' : 'text-muted-foreground'
        )}
      >
        {label}
        <ChevronIcon className={cn('size-3.5 transition-transform duration-300', isOpen && 'rotate-180')} />
      </Button>

      <AnimatePresence>
        {isOpen && (
          <div id={panelId} className='absolute top-full left-1/2 z-10 -translate-x-1/2 pt-5'>
            <m.div
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.1 } }}
              transition={{ duration: 0.22, ease: EASE }}
              className='origin-top'
            >
              <Card
                className={cn(
                  SURFACE,
                  'text-foreground gap-0 overflow-visible rounded-[20px] p-2 text-base leading-[1.5]'
                )}
              >
                {menu === 'classes' ? (
                  <ClassesPanel firstClass={navigationData.firstClass} />
                ) : (
                  <RetreatsPanel retreats={navigationData.retreats} allRetreats={navigationData.allRetreats} />
                )}
              </Card>
            </m.div>
          </div>
        )}
      </AnimatePresence>
    </li>
  )
}

const ThemeSwitch = () => {
  const { resolvedTheme, setTheme } = useTheme()

  const handleClick = () => {
    const next = resolvedTheme === 'dark' ? 'light' : 'dark'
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
      variant='ghost'
      size='sm'
      type='button'
      aria-label='Toggle theme'
      onClick={handleClick}
      className={buttonClass(
        FOCUS,
        'text-foreground hover:text-primary grid size-11 flex-none cursor-pointer items-center justify-center rounded-full transition-colors'
      )}
    >
      <IconPlaceholder
        lucide='SunIcon'
        tabler='IconSun'
        hugeicons='Sun03Icon'
        phosphor='SunIcon'
        remixicon='RiSunLine'
        aria-hidden
        className='size-4 dark:hidden'
      />
      <IconPlaceholder
        lucide='MoonIcon'
        tabler='IconMoon'
        hugeicons='Moon02Icon'
        phosphor='MoonIcon'
        remixicon='RiMoonLine'
        aria-hidden
        className='hidden size-4 dark:block'
      />
    </Button>
  )
}

const Header = ({ navigationData }: { navigationData: NavigationType }) => {
  const isReady = useContext(IntroContext)

  const [isScrolled, setIsScrolled] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [mobileGroup, setMobileGroup] = useState<string | null>(null)

  const barRef = useRef<HTMLElement>(null)

  const isReducedMotion = useReducedMotion()

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // The hero starts right under the floating bar, so the bar's real bottom edge goes to --nav-space on the root
  useEffect(() => {
    const bar = barRef.current
    const header = bar?.closest('header')
    const root = header?.parentElement

    if (!bar || !header || !root) return

    const measure = () =>
      root.style.setProperty(
        '--nav-space',
        `${bar.getBoundingClientRect().bottom - header.getBoundingClientRect().top}px`
      )

    const observer = new ResizeObserver(measure)

    observer.observe(bar)
    document.fonts?.ready.then(measure)

    return () => observer.disconnect()
  }, [])

  const handleClose = () => {
    setIsOpen(false)
  }

  const mobileLinks = [...navigationData.links, { ...navigationData.action, menu: undefined }]

  return (
    <header className='pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5 lg:pt-4'>
      <div
        className={cn(
          FROST,
          'pointer-events-auto mx-auto max-w-6xl rounded-[28px] transition-shadow duration-300',
          isScrolled || isOpen
            ? 'shadow-[inset_0_1px_0_var(--solace-highlight),0_18px_40px_-18px_rgb(27_42_55/0.35)]'
            : 'shadow-[inset_0_1px_0_var(--solace-highlight),0_10px_28px_-20px_rgb(27_42_55/0.3)]'
        )}
      >
        <nav ref={barRef} aria-label='Main' className='grid h-16 grid-cols-[1fr_auto_1fr] items-center px-3 sm:px-5'>
          <Button
            variant='ghost'
            size='sm'
            nativeButton={false}
            render={<a href='#' />}
            className={buttonClass(
              FOCUS,
              SERIF,
              'flex min-h-11 items-center gap-2 justify-self-start rounded-full pl-1 text-[26px] leading-none'
            )}
          >
            {/* Draws itself in again as the intro lifts, as if the lotus had flown up into the bar */}
            <svg viewBox='0 0 32 32' fill='none' aria-hidden className='text-primary size-7 shrink-0'>
              {LOTUS_PETALS.map((d, index) => (
                <m.path
                  key={d}
                  d={d}
                  stroke='currentColor'
                  strokeWidth={1.6}
                  strokeLinejoin='round'
                  initial={false}
                  animate={isReady ? { pathLength: 1 } : { pathLength: 0 }}
                  transition={{ duration: 0.7, delay: 0.2 + (index === 0 ? 0 : 0.2), ease: 'easeInOut' }}
                />
              ))}
            </svg>
            {navigationData.brand}
          </Button>

          <ul className='hidden items-center gap-9 lg:flex'>
            {navigationData.links.map(link =>
              link.menu ? (
                <NavDropdown
                  key={link.href}
                  label={link.label}
                  menu={link.menu}
                  navigationData={navigationData}
                  isOpen={openMenu === link.label}
                  onOpenChange={next =>
                    setOpenMenu(current => (next ? link.label : current === link.label ? null : current))
                  }
                />
              ) : (
                <li key={link.href}>
                  <Button
                    variant='ghost'
                    size='sm'
                    nativeButton={false}
                    render={<a href={link.href} />}
                    className={buttonClass(
                      FOCUS,
                      'text-muted-foreground hover:text-foreground flex min-h-11 items-center rounded-full text-[15px] transition-colors'
                    )}
                  >
                    {link.label}
                  </Button>
                </li>
              )
            )}
          </ul>

          <div className='col-start-3 flex items-center justify-end gap-2'>
            <ThemeSwitch />
            <Button
              variant='ghost'
              size='sm'
              nativeButton={false}
              render={<a href={navigationData.signIn.href} />}
              className={buttonClass(
                FOCUS,
                'text-muted-foreground hover:text-foreground hidden min-h-11 items-center rounded-full px-3 text-[15px] transition-colors md:flex'
              )}
            >
              {navigationData.signIn.label}
            </Button>
            <Button
              variant='ghost'
              size='sm'
              nativeButton={false}
              render={<a href={navigationData.action.href} />}
              className={buttonClass(
                FOCUS,
                ON_SKY,
                'group/book hidden min-h-11 items-center rounded-full bg-(image:--solace-sky) px-5 text-sm leading-5 font-semibold shadow-[inset_0_1px_0_var(--solace-highlight)] ring-1 ring-(--solace-highlight) transition-[filter] hover:brightness-105 sm:inline-flex'
              )}
            >
              <RollText text={navigationData.action.label} rollClassName='group-hover/book:-translate-y-full' />
            </Button>
            <Button
              variant='ghost'
              size='sm'
              type='button'
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isOpen}
              aria-controls='solace-mobile-menu'
              onClick={() => setIsOpen(open => !open)}
              className={buttonClass(
                FOCUS,
                'hover:bg-accent -mr-2 flex size-11 cursor-pointer items-center justify-center rounded-full lg:hidden'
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
        </nav>

        <AnimatePresence>
          {isOpen && (
            <m.ul
              id='solace-mobile-menu'
              initial={isReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className='px-5 pb-4 lg:hidden'
            >
              {mobileLinks.map(link => {
                const isGroupOpen = mobileGroup === link.label

                const items =
                  link.menu === 'classes'
                    ? CLASSES.map(item => ({
                        key: item.label,
                        href: '#classes',
                        image: item.image,
                        label: item.label,
                        meta: ''
                      }))
                    : link.menu === 'retreats'
                      ? navigationData.retreats.map(item => ({
                          key: item.place,
                          href: item.href,
                          image: '',
                          label: item.place,
                          meta: item.dates
                        }))
                      : []

                return (
                  <li key={link.href} className='border-border border-b'>
                    {link.menu ? (
                      <>
                        <Button
                          variant='ghost'
                          size='sm'
                          type='button'
                          aria-expanded={isGroupOpen}
                          onClick={() => setMobileGroup(isGroupOpen ? null : link.label)}
                          className={buttonClass(
                            'flex min-h-12 w-full cursor-pointer items-center justify-between text-[17px]'
                          )}
                        >
                          {link.label}
                          <ChevronIcon
                            className={cn(
                              'text-muted-foreground size-4 transition-transform duration-300',
                              isGroupOpen && 'rotate-180'
                            )}
                          />
                        </Button>
                        <AnimatePresence initial={false}>
                          {isGroupOpen && (
                            <m.ul
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.25, ease: 'easeOut' }}
                              className='grid grid-cols-2 gap-1 overflow-hidden pb-3'
                            >
                              {items.map(item => (
                                <li key={item.key}>
                                  <a
                                    href={item.href}
                                    onClick={handleClose}
                                    className='active:bg-accent text-muted-foreground flex min-h-11 items-center gap-2.5 rounded-[14px] px-1.5 text-sm'
                                  >
                                    {item.image && (
                                      <img
                                        src={item.image}
                                        alt=''
                                        width={32}
                                        height={32}
                                        loading='lazy'
                                        className='bg-muted size-8 rounded-[10px] object-cover'
                                      />
                                    )}
                                    <span className='min-w-0'>
                                      <span className='text-foreground block'>{item.label}</span>
                                      {item.meta && <span className='text-primary block text-xs'>{item.meta}</span>}
                                    </span>
                                  </a>
                                </li>
                              ))}
                            </m.ul>
                          )}
                        </AnimatePresence>
                      </>
                    ) : (
                      <Button
                        variant='ghost'
                        size='sm'
                        nativeButton={false}
                        render={<a href={link.href} />}
                        onClick={handleClose}
                        className={buttonClass('flex min-h-12 items-center text-[17px]')}
                      >
                        {link.label}
                      </Button>
                    )}
                  </li>
                )
              })}
            </m.ul>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}

export default Header
