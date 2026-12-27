'use client'

import { useEffect, useRef, useState } from 'react'

import { AnimatePresence, m } from 'motion/react'

import { useTheme } from 'next-themes'

import { cn } from '@/lib/utils'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  ACCENT_TEXT,
  DISPLAY,
  buttonClass,
  useReducedMotion
} from '@/components/shadcn-studio/blocks/hero-section-78/data'

import CloudrailLogo from '@/assets/svg/cloudrail-logo'

export type NavItemType = { id: string; label: string; detail: string; href: string }

export type NavMenuType = {
  items: NavItemType[]
  feature: { eyebrow: string; title: string; body: string; cta: { label: string; href: string } }
  footer: { note: string; label: string; href: string }
}

export type NavLinkType = { label: string; href: string; menu?: NavMenuType }

export type NavigationType = {
  brand: { name: string; lead: string; accent: string }
  links: NavLinkType[]
  signIn: { label: string; href: string }
  action: { label: string; href: string }
}

// The headline's blue with a soft light in its top corner and a faint 18px grid
const MENU_FEATURE =
  '[background:radial-gradient(120%_80%_at_100%_0%,rgb(255_255_255/0.28),transparent_60%),linear-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)_0_0/18px_18px,linear-gradient(90deg,rgb(255_255_255/0.07)_1px,transparent_1px)_0_0/18px_18px,linear-gradient(150deg,#1f45e6_0%,#3f63f0_55%,#6f9bff_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]'

export const ArrowIcon = ({ className }: { className: string }) => (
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

const MENU_ICON = 'size-4'

const MenuIcon = ({ id }: { id: string }) => {
  switch (id) {
    case 'training':
      return (
        <IconPlaceholder
          lucide='ZapIcon'
          tabler='IconBolt'
          hugeicons='FlashIcon'
          phosphor='LightningIcon'
          remixicon='RiFlashlightLine'
          aria-hidden
          className={MENU_ICON}
          strokeWidth={2}
        />
      )
    case 'storage':
      return (
        <IconPlaceholder
          lucide='ShieldIcon'
          tabler='IconShield'
          hugeicons='ShieldIcon'
          phosphor='ShieldIcon'
          remixicon='RiShieldLine'
          aria-hidden
          className={MENU_ICON}
          strokeWidth={2}
        />
      )
    case 'api':
      return (
        <IconPlaceholder
          lucide='CodeXmlIcon'
          tabler='IconCode'
          hugeicons='SourceCodeIcon'
          phosphor='Code'
          remixicon='RiCodeSSlashLine'
          aria-hidden
          className={MENU_ICON}
          strokeWidth={2}
        />
      )
    case 'fine-tuning':
      return (
        <IconPlaceholder
          lucide='SparklesIcon'
          tabler='IconSparkles'
          hugeicons='SparklesIcon'
          phosphor='SparkleIcon'
          remixicon='RiSparkling2Fill'
          aria-hidden
          className={MENU_ICON}
          strokeWidth={2}
        />
      )
    case 'inference':
      return (
        <IconPlaceholder
          lucide='GaugeIcon'
          tabler='IconBrandSpeedtest'
          hugeicons='DashboardSpeed01Icon'
          phosphor='GaugeIcon'
          remixicon='RiDashboard3Line'
          aria-hidden
          className={MENU_ICON}
          strokeWidth={2}
        />
      )
    case 'media':
      return (
        <IconPlaceholder
          lucide='ImageIcon'
          tabler='IconPhoto'
          hugeicons='Image02Icon'
          phosphor='ImageIcon'
          remixicon='RiImageLine'
          aria-hidden
          className={MENU_ICON}
          strokeWidth={2}
        />
      )
    case 'research':
      return (
        <IconPlaceholder
          lucide='FlaskConicalIcon'
          tabler='IconFlask'
          hugeicons='TestTubeIcon'
          phosphor='FlaskIcon'
          remixicon='RiFlaskLine'
          aria-hidden
          className={MENU_ICON}
          strokeWidth={2}
        />
      )
    default:
      return (
        <IconPlaceholder
          lucide='ServerIcon'
          tabler='IconServer'
          hugeicons='ServerStackIcon'
          phosphor='HardDrivesIcon'
          remixicon='RiServerLine'
          aria-hidden
          className={MENU_ICON}
          strokeWidth={2}
        />
      )
  }
}

const MOBILE_LINK = 'text-foreground hover:bg-muted flex min-h-11 items-center rounded-[14px] px-3 text-[0.95rem]'

const Header = ({ navigationData }: { navigationData: NavigationType }) => {
  const { resolvedTheme, setTheme } = useTheme()

  const [isScrolled, setIsScrolled] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState<string | null>(null)

  const headerRef = useRef<HTMLElement>(null)

  const isReducedMotion = useReducedMotion()

  // The panel slides up under the bar by exactly its height, so the floor runs to the top of the page
  useEffect(() => {
    const header = headerRef.current
    const root = header?.closest<HTMLElement>('[data-cr-root]')

    if (!header || !root) return

    const measure = () => root.style.setProperty('--cr-nav-space', `${header.offsetHeight}px`)
    const observer = new ResizeObserver(measure)

    measure()
    observer.observe(header)
    document.fonts?.ready.then(measure)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!openMenu) return

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenu(null)
    }

    window.addEventListener('keydown', handleKey)

    return () => window.removeEventListener('keydown', handleKey)
  }, [openMenu])

  const handleToggle = () => {
    setIsOpen(open => !open)
  }

  return (
    <header ref={headerRef} className='sticky top-0 z-40 px-5 py-2.5 sm:px-8 lg:px-18'>
      <nav
        aria-label='Main'
        className={cn(
          'border-border relative flex h-14 items-center justify-between rounded-[18px] border pr-[7px] pl-5 transition-[background-color,border-color,box-shadow] duration-300 sm:pl-6',
          isScrolled || isOpen
            ? 'bg-card/95 shadow-[0_14px_36px_-20px_rgb(13_18_32/0.28)]'
            : 'bg-card/80 shadow-[0_10px_30px_-22px_rgb(13_18_32/0.22)]'
        )}
      >
        <Button
          variant='ghost'
          size='sm'
          nativeButton={false}
          render={<a href='#' />}
          aria-label={navigationData.brand.name}
          className={buttonClass(
            DISPLAY,
            'text-foreground flex min-h-11 items-center gap-2 text-[1.05rem] font-bold tracking-[-0.03em]'
          )}
        >
          <CloudrailLogo className='h-5 w-auto' />
          <span aria-hidden>
            {navigationData.brand.lead}
            <span className={ACCENT_TEXT}>{navigationData.brand.accent}</span>
          </span>
        </Button>

        <ul className='absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex'>
          {navigationData.links.map(link => {
            const menu = link.menu
            const isMenuOpen = openMenu === link.label

            if (!menu) {
              return (
                <li key={link.label}>
                  <Button
                    variant='ghost'
                    size='sm'
                    nativeButton={false}
                    render={<a href={link.href} />}
                    className={buttonClass(
                      'text-foreground/80 hover:bg-accent hover:text-primary inline-flex h-10 items-center rounded-[10px] px-4 text-[0.88rem] font-medium transition-colors duration-200'
                    )}
                  >
                    {link.label}
                  </Button>
                </li>
              )
            }

            return (
              <li
                key={link.label}
                className='relative'
                onMouseEnter={() => setOpenMenu(link.label)}
                onMouseLeave={() => setOpenMenu(null)}
              >
                <Button
                  variant='ghost'
                  size='sm'
                  type='button'
                  aria-expanded={isMenuOpen}
                  aria-controls={`cr-menu-${link.href.slice(1)}`}
                  onClick={() => setOpenMenu(isMenuOpen ? null : link.label)}
                  className={buttonClass(
                    'inline-flex h-10 items-center gap-1 rounded-[10px] px-4 text-[0.88rem] font-medium transition-colors duration-200',
                    isMenuOpen ? 'bg-accent text-primary' : 'text-foreground/80 hover:bg-accent hover:text-primary'
                  )}
                >
                  {link.label}
                  <IconPlaceholder
                    lucide='ChevronDownIcon'
                    tabler='IconChevronDown'
                    hugeicons='ArrowDown01Icon'
                    phosphor='CaretDownIcon'
                    remixicon='RiArrowDownSLine'
                    aria-hidden
                    className={cn('size-3.5 transition-transform duration-200', isMenuOpen && 'rotate-180')}
                  />
                </Button>

                <AnimatePresence>
                  {isMenuOpen && (
                    <m.div
                      id={`cr-menu-${link.href.slice(1)}`}
                      initial={isReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0.12 } }}
                      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                      className='absolute top-full left-1/2 -ml-[20rem] w-[40rem] origin-top pt-2'
                    >
                      <Card className='border-border bg-card gap-0 overflow-visible rounded-[20px] border p-2 text-base leading-[1.5] shadow-[0_32px_64px_-28px_rgb(13_18_32/0.35),0_2px_6px_rgb(13_18_32/0.04)] ring-0'>
                        <div className='grid grid-cols-[1fr_14.5rem] gap-2'>
                          <ul className='grid grid-cols-2 gap-1'>
                            {menu.items.map(item => (
                              <li key={item.id}>
                                <a
                                  href={item.href}
                                  onClick={() => setOpenMenu(null)}
                                  className='group/item hover:bg-muted flex h-full flex-col gap-3 rounded-[18px] p-3.5 transition-colors duration-150'
                                >
                                  <span className='bg-accent text-primary grid size-9 place-items-center rounded-[11px] ring-1 ring-[#2563eb]/10 ring-inset'>
                                    <MenuIcon id={item.id} />
                                  </span>
                                  <span>
                                    <span className='text-foreground flex items-center gap-1 text-[0.85rem] font-semibold'>
                                      {item.label}
                                      <ArrowIcon className='text-primary size-3.5 -translate-x-1 opacity-0 transition-[opacity,transform] duration-200 group-hover/item:translate-x-0 group-hover/item:opacity-100' />
                                    </span>
                                    <span className='text-muted-foreground mt-0.5 block text-[0.75rem] leading-snug'>
                                      {item.detail}
                                    </span>
                                  </span>
                                </a>
                              </li>
                            ))}
                          </ul>

                          <a
                            href={menu.feature.cta.href}
                            onClick={() => setOpenMenu(null)}
                            className={cn(MENU_FEATURE, 'group/feature flex flex-col rounded-[18px] p-4 text-white')}
                          >
                            <Badge className='h-auto self-start rounded-full border-0 bg-white/18 px-2.5 py-1 text-[0.68rem] leading-[1.5] font-semibold tracking-wide text-white'>
                              {menu.feature.eyebrow}
                            </Badge>
                            <span className={cn(DISPLAY, 'mt-auto pt-6 text-[1.05rem] leading-tight font-semibold')}>
                              {menu.feature.title}
                            </span>
                            <span className='mt-1.5 text-[0.75rem] leading-snug text-white/80'>
                              {menu.feature.body}
                            </span>
                            <span className='mt-3 inline-flex items-center gap-1 text-[0.78rem] font-semibold'>
                              {menu.feature.cta.label}
                              <ArrowIcon className='size-3.5 transition-transform duration-200 group-hover/feature:translate-x-0.5' />
                            </span>
                          </a>
                        </div>

                        <div className='border-border mt-2 flex items-center justify-between border-t px-3.5 pt-3 pb-1.5'>
                          <span className='text-muted-foreground flex items-center gap-2 text-[0.75rem]'>
                            <span aria-hidden className='size-1.5 rounded-full bg-(--cr-green)' />
                            {menu.footer.note}
                          </span>
                          <a
                            href={menu.footer.href}
                            onClick={() => setOpenMenu(null)}
                            className='text-primary inline-flex items-center gap-1 text-[0.8rem] font-medium hover:text-(--cr-accent-deep)'
                          >
                            {menu.footer.label}
                            <ArrowIcon className='size-3.5' />
                          </a>
                        </div>
                      </Card>
                    </m.div>
                  )}
                </AnimatePresence>
              </li>
            )
          })}
        </ul>

        <div className='flex items-center gap-1.5'>
          {/* Shows the theme it switches to */}
          <Button
            variant='ghost'
            size='sm'
            type='button'
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            aria-label='Toggle theme'
            className={buttonClass(
              'text-muted-foreground hover:bg-accent hover:text-primary inline-flex size-10 items-center justify-center rounded-[10px] transition-colors duration-200'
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
          <Button
            variant='ghost'
            size='sm'
            nativeButton={false}
            render={<a href={navigationData.signIn.href} />}
            className={buttonClass(
              'text-foreground border-border hover:bg-accent hover:text-primary bg-card hidden h-10 items-center rounded-[10px] border px-4 text-[0.85rem] font-medium transition-[background-color,border-color,color,transform] duration-200 hover:border-[#2563eb]/30 active:scale-[0.97] sm:inline-flex'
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
              'bg-foreground hover:bg-primary inline-flex h-10 items-center rounded-[10px] px-4.5 text-[0.85rem] font-medium text-(--cr-panel) transition-[background-color,box-shadow,transform] duration-200 hover:-translate-y-px hover:text-white hover:shadow-[0_10px_22px_-10px_rgb(37_99_235/0.75)] active:translate-y-0 active:scale-[0.97]'
            )}
          >
            {navigationData.action.label}
          </Button>
          <Button
            variant='ghost'
            size='sm'
            type='button'
            onClick={handleToggle}
            aria-expanded={isOpen}
            aria-controls='cr-mobile-menu'
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            className={buttonClass(
              'text-foreground hover:bg-muted inline-flex size-10 items-center justify-center rounded-[10px] transition-colors duration-200 lg:hidden'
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

        {/* Floats below the bar, so opening it never changes the space the hero reserves */}
        <AnimatePresence>
          {isOpen && (
            <m.ul
              id='cr-mobile-menu'
              initial={isReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className='border-border bg-card absolute inset-x-0 top-[calc(100%+0.5rem)] max-h-[calc(100dvh-6rem)] origin-top-right overflow-y-auto rounded-[18px] border p-2 shadow-[0_24px_48px_-20px_rgb(13_18_32/0.3)] lg:hidden'
            >
              {[...navigationData.links, navigationData.signIn as NavLinkType].map(link => (
                <li key={link.label}>
                  {link.menu ? (
                    <>
                      <p className='px-3 pt-2 pb-1 text-[0.7rem] font-medium tracking-wide text-(--cr-grey) uppercase'>
                        {link.label}
                      </p>
                      <ul>
                        {link.menu.items.map(item => (
                          <li key={item.id}>
                            <Button
                              variant='ghost'
                              size='sm'
                              nativeButton={false}
                              render={<a href={item.href} />}
                              onClick={handleToggle}
                              className={buttonClass(MOBILE_LINK)}
                            >
                              {item.label}
                            </Button>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <Button
                      variant='ghost'
                      size='sm'
                      nativeButton={false}
                      render={<a href={link.href} />}
                      onClick={handleToggle}
                      className={buttonClass(MOBILE_LINK)}
                    >
                      {link.label}
                    </Button>
                  )}
                </li>
              ))}
            </m.ul>
          )}
        </AnimatePresence>
      </nav>
    </header>
  )
}

export default Header
