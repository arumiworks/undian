'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties, ReactNode, Ref } from 'react'

import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useTheme } from 'next-themes'
import { flushSync } from 'react-dom'
import { useWindowScroll } from 'react-use'

import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  APPS,
  CARD,
  EASE_OUT,
  FOCUS,
  FONTS_URL,
  KEYFRAMES,
  MILESTONES,
  MONO,
  PEOPLE
} from '@/components/shadcn-studio/blocks/hero-section-69/data'
import TeamWeb from '@/components/shadcn-studio/blocks/hero-section-69/team-web'

import WeftLogo from '@/assets/svg/weft-logo'

// TypeScript 5.5's DOM types don't include the View Transitions API
type ViewTransitionDocumentType = Document & {
  startViewTransition?: (update: () => void) => unknown
}

type LinkType = {
  label: string
  href: string
}

type NavigationType = {
  brand: string
  links: LinkType[]
  action: LinkType
}

type ShortcutLinkType = LinkType & {
  shortcut: string
}

type HeroDataType = {
  title: { top: string; lead: string; end: string }
  description: string
  primary: ShortcutLinkType
  secondary: ShortcutLinkType
}

const INSET = 'px-5 sm:px-8 lg:px-14'

// A keyboard key: it sits on a solid edge, rises on hover and travels down onto the edge when pressed
const KEY =
  'inline-flex items-center border-0 font-medium tracking-normal whitespace-nowrap transition-[transform,box-shadow] duration-90 ease-out hover:[transform:translateY(-1px)] active:not-aria-[haspopup]:translate-y-0 active:[transform:translateY(calc(var(--edge)_-_1px))] data-[pressed=true]:[transform:translateY(calc(var(--edge)_-_1px))] motion-reduce:transition-none'

const KEY_TONES = {
  dark: 'bg-[linear-gradient(180deg,var(--wf-kd-top)_0%,var(--wf-kd-bottom)_100%)] text-(--wf-kd-ink) shadow-[inset_0_1px_0_var(--wf-kd-lit),0_var(--edge)_0_var(--wf-kd-edge),0_calc(var(--edge)_+_10px)_22px_-8px_rgb(var(--wf-shade)/0.45)] hover:text-(--wf-kd-ink) hover:shadow-[inset_0_1px_0_var(--wf-kd-lit),0_calc(var(--edge)_+_1px)_0_var(--wf-kd-edge),0_calc(var(--edge)_+_14px)_26px_-8px_rgb(var(--wf-shade)/0.5)] active:shadow-[inset_0_1px_0_var(--wf-kd-lit),0_1px_0_var(--wf-kd-edge),0_6px_12px_-6px_rgb(var(--wf-shade)/0.45)] data-[pressed=true]:shadow-[inset_0_1px_0_var(--wf-kd-lit),0_1px_0_var(--wf-kd-edge),0_6px_12px_-6px_rgb(var(--wf-shade)/0.45)]',
  light:
    'bg-card text-foreground hover:bg-card hover:text-foreground aria-expanded:bg-card aria-expanded:text-foreground shadow-[0_0_0_1px_var(--wf-kl-ring),0_var(--edge)_0_var(--wf-kl-edge)] hover:shadow-[0_0_0_1px_var(--wf-kl-ring-hi),0_calc(var(--edge)_+_1px)_0_var(--wf-kl-edge)] active:shadow-[0_0_0_1px_var(--wf-kl-ring),0_1px_0_var(--wf-kl-edge)] data-[pressed=true]:shadow-[0_0_0_1px_var(--wf-kl-ring),0_1px_0_var(--wf-kl-edge)]'
}

const KEY_CAPS = {
  dark: 'bg-(color:--wf-kd-cap) text-(--wf-kd-cap-ink)',
  light: 'bg-(color:--wf-kl-cap) text-(--wf-ink-soft)'
}

const ICON_KEY = cn(
  KEY,
  KEY_TONES.light,
  FOCUS,
  'flex size-10 cursor-pointer justify-center rounded-[14px] p-0! text-[16px] font-normal [--edge:3px]'
)

type KeyButtonProps = {
  link: LinkType
  tone: keyof typeof KEY_TONES
  size?: 'md' | 'sm'
  shortcut?: string
  isPressed?: boolean
  linkRef?: Ref<HTMLAnchorElement>
  onClick?: () => void
  className?: string
  children?: ReactNode
}

const KeyButton = ({
  link,
  tone,
  size = 'md',
  shortcut,
  isPressed = false,
  linkRef,
  onClick,
  className
}: KeyButtonProps) => (
  <Button
    variant='ghost'
    nativeButton={false}
    render={<a ref={linkRef} href={link.href} onClick={onClick} />}
    data-pressed={isPressed}
    aria-keyshortcuts={shortcut}
    className={cn(
      KEY,
      KEY_TONES[tone],
      FOCUS,
      size === 'md'
        ? 'h-12 gap-3 rounded-[14px] pl-5! text-[15px] [--edge:4px]'
        : 'h-10 gap-2.5 rounded-[14px] pl-4! text-[14px] [--edge:3px]',
      shortcut ? (size === 'md' ? 'pr-3!' : 'pr-2.5!') : size === 'md' ? 'pr-5!' : 'pr-4!',
      className,
      'leading-[1.5]'
    )}
  >
    {link.label}
    {shortcut && (
      <kbd
        className={cn(
          MONO,
          KEY_CAPS[tone],
          'grid h-6 min-w-6 place-items-center rounded-[7px] px-1 text-[11px] font-medium uppercase'
        )}
      >
        {shortcut}
      </kbd>
    )}
  </Button>
)

type SlotType = { left: number; width: number }

const NavLinks = ({ links }: { links: LinkType[] }) => {
  const [activeIndex, setActiveIndex] = useState(0)
  const [hoverIndex, setHoverIndex] = useState(-1)
  const [slots, setSlots] = useState<SlotType[]>([])

  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const list = listRef.current

    if (!list) return

    // Measured against the pill: each link sits in its own positioned item, so offsetLeft would always be 0
    const measure = () => {
      const origin = list.getBoundingClientRect().left

      setSlots(
        Array.from(list.querySelectorAll('a'), link => {
          const box = link.getBoundingClientRect()

          return { left: box.left - origin, width: box.width }
        })
      )
    }

    const observer = new ResizeObserver(measure)

    observer.observe(list)
    document.fonts?.ready.then(measure)

    return () => observer.disconnect()
  }, [])

  const tabIndex = hoverIndex >= 0 ? hoverIndex : activeIndex
  const tab = slots[tabIndex]
  const tabStyle = tab ? ({ '--x': `${tab.left}px`, '--w': `${tab.width}px` } as CSSProperties) : undefined

  return (
    <ul
      ref={listRef}
      onPointerLeave={() => setHoverIndex(-1)}
      className='bg-card relative flex items-center rounded-full p-[5px] shadow-[0_0_0_1px_var(--wf-line),0_1px_2px_rgb(var(--wf-shade)/0.04),0_12px_28px_-18px_rgb(var(--wf-shade)/0.35)]'
    >
      <li
        aria-hidden
        style={tabStyle}
        className={cn(
          'pointer-events-none absolute top-[5px] left-0 z-1 h-9 w-[var(--w,0px)] [transform:translateX(var(--x,0px))] rounded-full bg-[linear-gradient(180deg,#34363f_0%,#1a1b21_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_2px_0_#050506,0_8px_16px_-8px_rgb(var(--wf-shade)/0.5)] [transition:transform_0.5s_cubic-bezier(0.3,1.25,0.5,1),width_0.5s_cubic-bezier(0.3,1.25,0.5,1),opacity_0.2s] motion-reduce:transition-none',
          tab ? 'opacity-100' : 'opacity-0'
        )}
      />

      {links.map((link, index) => (
        <li key={link.label} className='relative z-10'>
          <Button
            variant='ghost'
            nativeButton={false}
            render={<a href={link.href} aria-current={index === activeIndex ? 'page' : undefined} />}
            onPointerEnter={() => setHoverIndex(index)}
            onFocus={() => setHoverIndex(index)}
            onBlur={() => setHoverIndex(-1)}
            onClick={() => setActiveIndex(index)}
            className={cn(
              FOCUS,
              'relative flex h-9 items-center gap-0 rounded-full border-0 bg-transparent px-[18px]! text-[14px] font-medium tracking-normal whitespace-nowrap transition-colors duration-300 hover:bg-transparent active:not-aria-[haspopup]:translate-y-0',
              index === tabIndex ? 'text-white hover:text-white' : 'text-(--wf-ink-soft) hover:text-(--wf-ink-soft)',
              'leading-[1.5]'
            )}
          >
            <span
              aria-hidden
              className={cn(
                'bg-primary absolute top-1/2 left-2 -mt-[2.5px] size-[5px] rounded-full [transition:transform_0.35s_cubic-bezier(0.3,1.6,0.5,1)_0.15s] motion-reduce:transition-none',
                index === activeIndex ? 'transform-[scale(1)]' : 'transform-[scale(0)]'
              )}
            />
            {link.label}
          </Button>
        </li>
      ))}
    </ul>
  )
}

const ThemeSwitch = () => {
  const { resolvedTheme, setTheme } = useTheme()

  const handleTheme = () => {
    const next = resolvedTheme === 'dark' ? 'light' : 'dark'

    const viewDocument = document as ViewTransitionDocumentType

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !viewDocument.startViewTransition) {
      setTheme(next)

      return
    }

    viewDocument.startViewTransition(() => flushSync(() => setTheme(next)))
  }

  return (
    <Button
      type='button'
      variant='ghost'
      aria-label='Toggle theme'
      onClick={handleTheme}
      className={cn(ICON_KEY, 'leading-[1.5]')}
    >
      <IconPlaceholder
        lucide='SunIcon'
        tabler='IconSun'
        hugeicons='Sun03Icon'
        phosphor='SunIcon'
        remixicon='RiSunLine'
        aria-hidden
        className='size-[18px] dark:hidden'
      />
      <IconPlaceholder
        lucide='MoonIcon'
        tabler='IconMoon'
        hugeicons='Moon02Icon'
        phosphor='MoonIcon'
        remixicon='RiMoonLine'
        aria-hidden
        className='hidden size-[18px] dark:block'
      />
    </Button>
  )
}

const Navbar = ({ navigationData }: { navigationData: NavigationType }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const headerRef = useRef<HTMLElement>(null)
  const menuId = useId()

  const { y } = useWindowScroll()

  // The hero sizes itself to what the sticky nav leaves of the first screen
  useEffect(() => {
    const header = headerRef.current
    const root = header?.parentElement

    if (!header || !root) return

    const measure = () => root.style.setProperty('--wf-nav-space', `${header.offsetHeight}px`)
    const observer = new ResizeObserver(measure)

    observer.observe(header)
    document.fonts?.ready.then(measure)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!isMenuOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  return (
    <header
      ref={headerRef}
      className={cn(
        'sticky top-0 z-50 transition-[background-color,box-shadow] duration-250 ease-[ease]',
        (y > 12 || isMenuOpen) &&
          'bg-[color-mix(in_srgb,var(--background)_96%,transparent)] shadow-[0_1px_0_var(--wf-line)]'
      )}
    >
      <nav
        aria-label='Primary'
        className={cn(INSET, 'grid h-[76px] grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]')}
      >
        <Button
          variant='ghost'
          nativeButton={false}
          render={<a href='#top' />}
          className={cn(
            FOCUS,
            'text-foreground hover:text-foreground flex h-auto items-center gap-2 justify-self-start rounded-[10px] border-0 p-0! text-[16px] font-normal hover:bg-transparent active:not-aria-[haspopup]:translate-y-0',
            'leading-[1.5]'
          )}
        >
          <WeftLogo className='size-7' />
          <span className='text-[19px] font-semibold tracking-[-0.03em]'>{navigationData.brand}</span>
        </Button>

        <div className='hidden lg:block'>
          <NavLinks links={navigationData.links} />
        </div>

        <div className='flex items-center gap-2 justify-self-end'>
          <ThemeSwitch />
          <KeyButton link={navigationData.action} tone='dark' size='sm' className='hidden sm:inline-flex' />
          <Button
            type='button'
            variant='ghost'
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls={menuId}
            onClick={() => setIsMenuOpen(open => !open)}
            className={cn(ICON_KEY, 'lg:hidden', 'leading-[1.5]')}
          >
            {isMenuOpen ? (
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
        {isMenuOpen && (
          <motion.div
            id={menuId}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className='absolute inset-x-3 top-full sm:inset-x-4 lg:hidden'
          >
            <Card className={cn(CARD, 'flex-col rounded-[18px] p-2')}>
              {navigationData.links.map(link => (
                <Button
                  key={link.label}
                  variant='ghost'
                  nativeButton={false}
                  render={<a href={link.href} onClick={() => setIsMenuOpen(false)} />}
                  className={cn(
                    FOCUS,
                    'text-foreground hover:text-foreground hover:bg-foreground/5 flex h-12 w-full items-center justify-start rounded-[14px] border-0 px-4! text-[15px] font-normal',
                    'leading-[1.5]'
                  )}
                >
                  {link.label}
                </Button>
              ))}
              <div className='mt-2 grid p-1 pb-2 sm:hidden'>
                <KeyButton
                  link={navigationData.action}
                  tone='dark'
                  onClick={() => setIsMenuOpen(false)}
                  className='justify-center'
                />
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

// Three teammates set into the headline, just before its last word
const HEADLINE_FACES = [PEOPLE[3], PEOPLE[2], PEOPLE[1]]

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))

const HeroCopy = ({ heroData, titleId }: { heroData: HeroDataType; titleId: string }) => {
  const [pressed, setPressed] = useState<string | null>(null)

  const primaryRef = useRef<HTMLAnchorElement>(null)
  const secondaryRef = useRef<HTMLAnchorElement>(null)
  const pressedRef = useRef<string | null>(null)

  const primaryKey = heroData.primary.shortcut
  const secondaryKey = heroData.secondary.shortcut

  // A shortcut holds its key down while pressed and follows the link on release, like the real key would
  useEffect(() => {
    const links: Record<string, HTMLAnchorElement | null> = {
      [primaryKey]: primaryRef.current,
      [secondaryKey]: secondaryRef.current
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()

      if (!(key in links) || event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) return

      // Claims the key: app-wide hotkeys such as a "d" theme toggle skip events that are already handled
      event.preventDefault()

      if (pressedRef.current === key) return

      pressedRef.current = key
      setPressed(key)
    }

    const handleKeyUp = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()

      if (pressedRef.current !== key) return

      pressedRef.current = null
      setPressed(null)
      links[key]?.click()
    }

    const handleBlur = () => {
      pressedRef.current = null
      setPressed(null)
    }

    // Capture, so this runs before those app-wide listeners
    window.addEventListener('keydown', handleKeyDown, true)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('blur', handleBlur)

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('blur', handleBlur)
    }
  }, [primaryKey, secondaryKey])

  return (
    <div className='flex flex-col items-start'>
      {/* No entrance here: this is the largest text, so it must paint without waiting for JavaScript */}
      <h1
        id={titleId}
        className='font-["Inter_Tight",ui-sans-serif,system-ui,sans-serif] text-[length:min(calc((100vw_-_40px)_/_11.2),4.4rem)] leading-[1.04] font-medium tracking-[-0.045em] sm:text-[length:min(calc((100vw_-_64px)_/_11.2),4.4rem)] lg:text-[length:min(3.9vw,8vh,4.25rem)]'
      >
        <span className='block whitespace-nowrap'>{heroData.title.top}</span>
        <span className='block whitespace-nowrap'>
          <span className='text-muted-foreground'>{heroData.title.lead} </span>
          <span aria-hidden className='mr-[0.18em] inline-flex translate-y-[0.08em] align-baseline'>
            {HEADLINE_FACES.map((person, index) => (
              <img
                key={person.name}
                src={person.avatar}
                alt=''
                width={112}
                height={112}
                fetchPriority={index === 0 ? 'high' : undefined}
                className='size-[0.78em] rounded-full object-cover shadow-[0_0_0_0.06em_var(--background)] not-first:-ml-[0.2em]'
              />
            ))}
          </span>
          {heroData.title.end}
        </span>
      </h1>

      <p className='mt-5 max-w-[46ch] text-[16px] leading-relaxed text-(--wf-ink-soft) sm:text-[17px]'>
        {heroData.description}
      </p>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.05, ease: EASE_OUT }}
        data-web-gap
        className='mt-8 flex flex-wrap items-center gap-3 lg:mt-[clamp(20px,3.6vh,32px)]'
      >
        <KeyButton
          link={heroData.primary}
          tone='dark'
          shortcut={primaryKey}
          isPressed={pressed === primaryKey}
          linkRef={primaryRef}
        />
        <KeyButton
          link={heroData.secondary}
          tone='light'
          shortcut={secondaryKey}
          isPressed={pressed === secondaryKey}
          linkRef={secondaryRef}
        />
      </motion.div>
    </div>
  )
}

type HeroSectionProps = {
  navigationData: NavigationType
  heroData: HeroDataType
}

const HeroSection = ({ navigationData, heroData }: HeroSectionProps) => {
  const titleId = useId()

  return (
    <MotionConfig reducedMotion='user'>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-69-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>

      <div id='top' className='relative min-h-dvh w-full'>
        <Navbar navigationData={navigationData} />

        <main>
          <section
            aria-labelledby={titleId}
            className='relative isolate flex flex-col overflow-hidden lg:block lg:min-h-[max(700px,calc(100dvh_-_var(--wf-nav-space,72px)))]'
          >
            <div
              className={cn(INSET, 'pointer-events-none relative z-10 pt-12 sm:pt-16 lg:pt-[clamp(64px,12vh,148px)]')}
            >
              {/* data-web-avoid: the web measures this box and grows around it */}
              <div data-web-avoid='copy' className='pointer-events-auto w-max max-w-full'>
                <HeroCopy heroData={heroData} titleId={titleId} />
              </div>
            </div>

            <TeamWeb className='relative mt-6 aspect-2/3 w-full sm:aspect-16/11 lg:absolute lg:inset-0 lg:mt-0 lg:aspect-auto' />

            <p className='sr-only'>
              An animated web that grows from {PEOPLE[0].name}&apos;s idea as {PEOPLE.length - 1} teammates join and
              connect {APPS.map(app => app.name).join(', ')}, through the {MILESTONES.join(', ')} milestones to the v1.0
              launch.
            </p>
          </section>
        </main>
      </div>
    </MotionConfig>
  )
}

export default HeroSection
