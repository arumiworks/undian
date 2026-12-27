'use client'

import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

import { AnimatePresence, m } from 'motion/react'
import { useTheme } from 'next-themes'

import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { EASE, ENTRANCE, FRAME, buttonClass } from '@/components/shadcn-studio/blocks/hero-section-70/data'

import CampaignflowLogo from '@/assets/svg/campaignflow-logo'

type LinkType = {
  label: string
  href: string
}

type MenuType = {
  label: string
  items: (LinkType & { note: string; icon: ReactNode })[]
}

export type NavigationType = {
  brand: string
  menus: MenuType[]
  links: LinkType[]
  action: LinkType
}

// Pixels of scroll before the bar turns solid
const SOLID_AFTER = 12

// The fill is cut into strips; their staggered start gives the wipe its stepped edge
const STRIPS = 6
const STAGGER = 34

const WIPE_SLIDE =
  '[transition:transform_0.32s_cubic-bezier(0.65,0,0.35,1)_var(--out)] group-hover/wipe:[transition-delay:var(--in)] group-focus-visible/wipe:[transition-delay:var(--in)] group-hover/wipe:transform-[translateX(0)] group-focus-visible/wipe:transform-[translateX(0)] motion-reduce:[transition:none]'

const WIPE_ARROW =
  'absolute size-[18px] [transition:transform_0.38s_cubic-bezier(0.65,0,0.35,1)] motion-reduce:[transition:none]'

export const WipeButton = ({ link, className }: { link: LinkType; className?: string }) => (
  <Button
    variant='ghost'
    nativeButton={false}
    render={<a href={link.href} />}
    className={buttonClass(
      'group/wipe border-primary focus-visible:border-primary relative flex h-12 items-stretch justify-start overflow-hidden rounded-tl-[18px] rounded-tr-[5px] rounded-br-[18px] rounded-bl-[5px] border shadow-[0_12px_22px_-12px_rgba(0,0,0,0.45)] focus-visible:outline-offset-3',
      className
    )}
  >
    <span className='bg-primary relative flex items-center overflow-hidden'>
      <span className='text-primary-foreground px-5 text-[15px] font-medium whitespace-nowrap'>{link.label}</span>

      {/* Each strip slides in over the label while its contents slide the other way, so the text holds still */}
      {Array.from({ length: STRIPS }, (_, index) => (
        <span
          key={index}
          aria-hidden
          className={cn('absolute inset-x-0 transform-[translateX(-100%)] overflow-hidden', WIPE_SLIDE)}
          style={
            {
              top: `${(index * 100) / STRIPS}%`,
              height: `calc(${100 / STRIPS}% + 1px)`,
              '--in': `${index * STAGGER}ms`,
              '--out': `${(STRIPS - 1 - index) * STAGGER}ms`
            } as CSSProperties
          }
        >
          <span
            className={cn(
              'absolute inset-x-0 flex transform-[translateX(100%)] items-center bg-(--cf-accent) text-(--cf-on-accent)',
              WIPE_SLIDE
            )}
            style={{ top: `calc(${-index} * (100% - 1px))`, height: `calc(${STRIPS} * (100% - 1px))` }}
          >
            <span className='px-5 text-[15px] font-medium whitespace-nowrap'>{link.label}</span>
          </span>
        </span>
      ))}
    </span>

    <span
      aria-hidden
      className='bg-card border-primary relative grid w-12 shrink-0 place-items-center overflow-hidden border-l'
    >
      <IconPlaceholder
        lucide='ArrowUpRightIcon'
        tabler='IconArrowUpRight'
        hugeicons='ArrowUpRight01Icon'
        phosphor='ArrowUpRightIcon'
        remixicon='RiArrowRightUpLine'
        strokeWidth={2}
        className={cn(
          WIPE_ARROW,
          'text-foreground group-hover/wipe:transform-[translate(150%,-150%)] group-focus-visible/wipe:transform-[translate(150%,-150%)]'
        )}
      />
      <IconPlaceholder
        lucide='ArrowUpRightIcon'
        tabler='IconArrowUpRight'
        hugeicons='ArrowUpRight01Icon'
        phosphor='ArrowUpRightIcon'
        remixicon='RiArrowRightUpLine'
        strokeWidth={2}
        className={cn(
          WIPE_ARROW,
          'transform-[translate(-150%,150%)] text-(--cf-accent-ink) group-hover/wipe:transform-[translate(0,0)] group-focus-visible/wipe:transform-[translate(0,0)]'
        )}
      />
    </span>
  </Button>
)

const NAV_PILL =
  'text-foreground/75 hover:text-foreground hover:bg-background flex h-9 items-center rounded-full px-3.5! text-[14.5px] font-medium transition-colors'

const NavMenu = ({ menu }: { menu: MenuType }) => (
  <li className='group relative'>
    <Button
      type='button'
      variant='ghost'
      aria-haspopup='true'
      className={buttonClass(NAV_PILL, 'group-focus-within:bg-background group-hover:bg-background gap-1')}
    >
      {menu.label}
      <IconPlaceholder
        lucide='ChevronDownIcon'
        tabler='IconChevronDown'
        hugeicons='ArrowDown01Icon'
        phosphor='CaretDownIcon'
        remixicon='RiArrowDownSLine'
        aria-hidden
        className='size-3.5 opacity-50 transition-transform duration-200 group-focus-within:rotate-180 group-hover:rotate-180'
      />
    </Button>
    <div className='invisible absolute top-full left-1/2 -translate-x-1/2 pt-3 opacity-0 transition-[opacity,visibility] duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100'>
      <ul className='bg-card border-border w-[300px] rounded-[20px] border p-2 shadow-[0_24px_48px_-20px_rgba(28,26,23,0.3)]'>
        {menu.items.map(item => (
          <li key={item.label}>
            <Button
              variant='ghost'
              nativeButton={false}
              render={<a href={item.href} />}
              className={buttonClass(
                'hover:bg-background flex w-full items-center justify-start gap-3 rounded-[14px] p-2.5! text-left whitespace-normal transition-colors'
              )}
            >
              <span className='bg-foreground/[0.06] text-foreground grid size-10 shrink-0 place-items-center rounded-[11px]'>
                {item.icon}
              </span>
              <span className='min-w-0'>
                <span className='block text-[14px] font-semibold'>{item.label}</span>
                <span className='text-muted-foreground block truncate text-[12.5px]'>{item.note}</span>
              </span>
            </Button>
          </li>
        ))}
      </ul>
    </div>
  </li>
)

const THEME_ICON =
  'col-start-1 row-start-1 size-[18px] transition-[opacity,rotate,scale] duration-200 motion-reduce:transition-none'

const ThemeSwitch = () => {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <Button
      type='button'
      variant='ghost'
      aria-label='Toggle theme'
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      className={buttonClass(
        'border-border bg-card/95 text-foreground hover:bg-card relative grid size-10 place-items-center overflow-hidden rounded-full border transition-colors'
      )}
    >
      <IconPlaceholder
        lucide='MoonIcon'
        tabler='IconMoon'
        hugeicons='Moon02Icon'
        phosphor='MoonIcon'
        remixicon='RiMoonLine'
        strokeWidth={1.8}
        aria-hidden
        className={cn(THEME_ICON, 'dark:scale-60 dark:rotate-60 dark:opacity-0')}
      />
      <IconPlaceholder
        lucide='SunIcon'
        tabler='IconSun'
        hugeicons='Sun03Icon'
        phosphor='SunIcon'
        remixicon='RiSunLine'
        strokeWidth={1.8}
        aria-hidden
        className={cn(THEME_ICON, 'scale-60 -rotate-60 opacity-0 dark:scale-100 dark:rotate-0 dark:opacity-100')}
      />
    </Button>
  )
}

const Header = ({ navigationData }: { navigationData: NavigationType }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [isSolid, setIsSolid] = useState(false)

  const headerRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const linksRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const header = headerRef.current
    const root = header?.parentElement

    if (!header || !root) return

    // Read from layout offsets, so the canvas's entrance transform never skews the measurement
    const leftOf = (element: HTMLElement) => {
      let left = 0
      let node: HTMLElement | null = element

      while (node && node !== root) {
        left += node.offsetLeft
        node = node.offsetParent as HTMLElement | null
      }

      return left
    }

    // The hero uses the bar's height as top padding, and its colour wash spans from the menu to the canvas
    const measure = () => {
      const links = linksRef.current
      const canvas = root.querySelector<HTMLElement>('[data-cf-canvas]')

      root.style.setProperty('--cf-nav-space', `${header.offsetHeight}px`)

      if (!links || links.offsetWidth === 0 || !canvas) {
        root.style.setProperty('--cf-wash-left', '0px')
        root.style.removeProperty('--cf-wash-fade')

        return
      }

      const left = leftOf(links)

      root.style.setProperty('--cf-wash-left', `${Math.round(left)}px`)
      root.style.setProperty('--cf-wash-fade', `${Math.max(48, Math.round(leftOf(canvas) - left))}px`)
    }

    const observer = new ResizeObserver(measure)

    observer.observe(header)
    document.fonts?.ready.then(measure)
    measure()

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const handleScroll = () => setIsSolid(window.scrollY > SOLID_AFTER)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setIsOpen(false)
      menuButtonRef.current?.focus()
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  return (
    <header
      ref={headerRef}
      className={cn(
        'sticky top-0 z-40 [transition:background-color_0.25s_ease,box-shadow_0.25s_ease]',
        (isSolid || isOpen) &&
          'bg-[color-mix(in_srgb,var(--background)_96%,transparent)] shadow-[0_1px_0_color-mix(in_srgb,var(--foreground)_8%,transparent)]'
      )}
    >
      <nav aria-label='Main' className={FRAME}>
        <div className={cn('flex h-[72px] items-center justify-between gap-6 pt-2', ENTRANCE.drop)}>
          <Button
            variant='ghost'
            nativeButton={false}
            render={<a href='#top' />}
            className={buttonClass('flex shrink-0 items-center gap-2.5 rounded-[10px]')}
          >
            <CampaignflowLogo className='text-primary size-7' />
            <span className='text-[19px] font-semibold tracking-[-0.03em]'>{navigationData.brand}</span>
          </Button>

          <ul
            ref={linksRef}
            className='bg-card/95 ring-border hidden items-center gap-0.5 rounded-full p-1 shadow-[0_1px_2px_rgba(28,26,23,0.04)] ring-1 lg:flex'
          >
            {navigationData.menus.map(menu => (
              <NavMenu key={menu.label} menu={menu} />
            ))}
            {navigationData.links.map(link => (
              <li key={link.label}>
                <Button
                  variant='ghost'
                  nativeButton={false}
                  render={<a href={link.href} />}
                  className={buttonClass(NAV_PILL)}
                >
                  {link.label}
                </Button>
              </li>
            ))}
          </ul>

          <div className='flex shrink-0 items-center gap-3'>
            <ThemeSwitch />
            <WipeButton link={navigationData.action} className='hidden sm:flex' />
            <Button
              ref={menuButtonRef}
              type='button'
              variant='ghost'
              onClick={() => setIsOpen(value => !value)}
              aria-expanded={isOpen}
              aria-controls='cf-menu'
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
              className={buttonClass(
                'border-border bg-card/95 grid size-11 place-items-center rounded-full border lg:hidden'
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
        </div>

        <AnimatePresence>
          {isOpen && (
            <m.div
              id='cf-menu'
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: EASE }}
              className='pt-2 pb-5 lg:hidden'
            >
              <div className='border-border bg-card rounded-[22px] border p-2 shadow-[0_24px_48px_-24px_rgba(28,26,23,0.3)]'>
                {navigationData.menus.map(menu => (
                  <div key={menu.label} className='border-border border-b px-2 pt-2 pb-2.5'>
                    <p className='text-muted-foreground px-1.5 pb-1 text-[12px] font-medium tracking-[0.08em] uppercase'>
                      {menu.label}
                    </p>
                    {menu.items.map(item => (
                      <Button
                        key={item.label}
                        variant='ghost'
                        nativeButton={false}
                        render={<a href={item.href} onClick={() => setIsOpen(false)} />}
                        className={buttonClass(
                          'hover:bg-background flex h-11 w-full items-center justify-start rounded-[12px] px-1.5! text-[15.5px] font-medium'
                        )}
                      >
                        {item.label}
                      </Button>
                    ))}
                  </div>
                ))}
                <div className='p-2'>
                  <Button
                    variant='ghost'
                    nativeButton={false}
                    render={<a href={navigationData.action.href} onClick={() => setIsOpen(false)} />}
                    className={buttonClass(
                      'bg-primary text-primary-foreground hover:text-primary-foreground flex h-12 w-full items-center justify-center gap-2 rounded-[12px] text-[15px] font-medium'
                    )}
                  >
                    {navigationData.action.label}
                    <IconPlaceholder
                      lucide='ArrowRightIcon'
                      tabler='IconArrowRight'
                      hugeicons='ArrowRight02Icon'
                      phosphor='ArrowRightIcon'
                      remixicon='RiArrowRightLine'
                      aria-hidden
                      className='size-4'
                    />
                  </Button>
                </div>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  )
}

export default Header
