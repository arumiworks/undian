'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { MouseEvent } from 'react'

import { AnimatePresence, motion } from 'motion/react'

import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { BRAND, BUTTON_BASE, EASE, HERO, NAV } from '@/components/shadcn-studio/blocks/hero-section-64/data'

const ArrowUpRightGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='ArrowUpRightIcon'
    tabler='IconArrowUpRight'
    hugeicons='ArrowUpRight01Icon'
    phosphor='ArrowUpRightIcon'
    remixicon='RiArrowRightUpLine'
    aria-hidden
    className={className}
  />
)

const CheckGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='CheckIcon'
    tabler='IconCheck'
    hugeicons='Tick02Icon'
    phosphor='CheckIcon'
    remixicon='RiCheckLine'
    aria-hidden
    className={className}
  />
)

const CopyGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='CopyIcon'
    tabler='IconCopy'
    hugeicons='CopyIcon'
    phosphor='CopyIcon'
    remixicon='RiFileCopyLine'
    aria-hidden
    className={className}
  />
)

const MenuGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='MenuIcon'
    tabler='IconMenu2'
    hugeicons='Menu01Icon'
    phosphor='ListIcon'
    remixicon='RiMenuLine'
    aria-hidden
    className={className}
  />
)

const CloseGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='XIcon'
    tabler='IconX'
    hugeicons='Cancel01Icon'
    phosphor='XIcon'
    remixicon='RiCloseLine'
    aria-hidden
    className={className}
  />
)

const SunGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='SunIcon'
    tabler='IconSun'
    hugeicons='Sun03Icon'
    phosphor='SunIcon'
    remixicon='RiSunLine'
    aria-hidden
    className={className}
  />
)

const MoonGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='MoonIcon'
    tabler='IconMoon'
    hugeicons='Moon02Icon'
    phosphor='MoonIcon'
    remixicon='RiMoonLine'
    aria-hidden
    className={className}
  />
)

const MeridianLogo = ({ className }: { className?: string }) => (
  <svg viewBox='0 0 28 28' fill='none' aria-hidden className={className}>
    <rect x='2.5' y='6.5' width='16' height='19' rx='3.5' stroke='currentColor' strokeWidth='2' />
    <rect x='9' y='2' width='16' height='19' rx='3.5' transform='rotate(9 17 11.5)' className='fill-primary' />
  </svg>
)

type Props = {
  active: boolean

  dark: boolean
  onTheme: (origin: HTMLElement) => void
}

type ToggleProps = Pick<Props, 'dark' | 'onTheme'> & { className: string }

type HoverType = { x: number; width: number }

const CLOCK = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: NAV.location.timeZone
})

const readTime = () => CLOCK.format(Date.now())

const serverTime = () => ''

const ITEM =
  'relative z-10 flex h-9 items-center gap-1.5 rounded-full px-4! text-[14px] transition-colors duration-300 hover:bg-transparent'

const Avatar = ({ size }: { size: string }) => {
  return (
    <img
      src={HERO.contact.image}
      alt=''
      width={160}
      height={160}
      decoding='async'
      className={cn('shrink-0 rounded-full object-cover', size)}
    />
  )
}

const ThemeToggle = ({ dark, onTheme, className }: ToggleProps) => {
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onTheme(event.currentTarget)
  }

  return (
    <Button
      type='button'
      variant='ghost'
      aria-label={dark ? NAV.theme.toLight : NAV.theme.toDark}
      onClick={handleClick}
      className={cn(
        BUTTON_BASE,
        'text-foreground hover:text-foreground relative flex items-center justify-center overflow-hidden rounded-full',
        className,
        'leading-[1.5]'
      )}
    >
      {dark ? <SunGlyph className='size-4.5' /> : <MoonGlyph className='size-4.5' />}
    </Button>
  )
}

const Navbar = ({ active, dark, onTheme }: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const [hover, setHover] = useState<HoverType | null>(null)
  const [rest, setRest] = useState<HoverType | null>(null)
  const [isCopied, setIsCopied] = useState(false)

  const currentRef = useRef<HTMLAnchorElement>(null)

  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!active) return () => {}

      const timer = window.setInterval(onChange, 15000)

      return () => window.clearInterval(timer)
    },
    [active]
  )

  const time = useSyncExternalStore(subscribe, readTime, serverTime)

  const { contact } = HERO

  const target = hover ?? rest

  useEffect(() => {
    const link = currentRef.current

    if (!link) return

    const observer = new ResizeObserver(() => setRest({ x: link.offsetLeft, width: link.offsetWidth }))

    observer.observe(link)

    return () => observer.disconnect()
  }, [])

  const handleCopy = () => {
    navigator.clipboard
      ?.writeText(HERO.reach.email)
      .then(() => {
        setIsCopied(true)
        window.setTimeout(() => setIsCopied(false), 1600)
      })
      .catch(() => {})
  }

  const handleToggle = () => {
    setIsOpen(open => !open)
  }

  const handleEnter = (event: MouseEvent<HTMLElement>) => {
    setHover({ x: event.currentTarget.offsetLeft, width: event.currentTarget.offsetWidth })
  }

  const handleLeave = () => {
    setHover(null)
  }

  return (
    <motion.header
      initial={{ opacity: 0, transform: 'translateY(-8px)' }}
      animate={{ opacity: 1, transform: 'translateY(0px)' }}
      transition={{ duration: 0.8, ease: EASE }}
      className='relative z-30 flex h-16 items-center justify-between px-[calc(var(--g)+1.25rem)] lg:h-[72px] lg:px-[calc(var(--g)+2rem)]'
    >
      <div className='flex items-center gap-5'>
        <a
          href='#'
          className='group focus-visible:ring-foreground flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2'
        >
          <MeridianLogo className='text-foreground size-6 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-6' />
          <span className='text-foreground font-[family-name:Geist,ui-sans-serif,system-ui,sans-serif] text-[21px] font-semibold tracking-[-0.045em]'>
            {BRAND.name}
          </span>
        </a>
        <span className='hidden h-4 w-px bg-(color:--mr-line) lg:block' />
        <span className='hidden items-center gap-2 text-[13px] text-(color:--mr-grey) lg:flex'>
          {NAV.location.city}
          <time className='text-foreground min-w-[2.6rem] tabular-nums'>{time}</time>
        </span>
      </div>

      <div className='relative hidden lg:block'>
        <div className='bg-background/85 flex items-center rounded-full border border-(color:--mr-line) p-1 shadow-[0_10px_30px_-18px_rgb(17_17_17/0.35)]'>
          <nav aria-label='Main' onMouseLeave={handleLeave} className='relative flex items-center'>
            <motion.span
              aria-hidden
              initial={false}
              animate={target ? { x: target.x, width: target.width, opacity: 1 } : { opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 36 }}
              className='absolute inset-y-0 left-0 rounded-full bg-(color:--mr-accent-soft)'
            />

            {NAV.links.map(link => {
              const isCurrent = link.label === NAV.current

              return (
                <Button
                  key={link.label}
                  variant='ghost'
                  nativeButton={false}
                  render={
                    <a
                      href={link.href}
                      ref={isCurrent ? currentRef : undefined}
                      aria-current={isCurrent ? 'page' : undefined}
                      onMouseEnter={handleEnter}
                    />
                  }
                  className={cn(
                    BUTTON_BASE,
                    ITEM,
                    isCurrent ? 'text-primary font-medium' : 'text-muted-foreground hover:text-foreground',
                    'leading-[1.5]'
                  )}
                >
                  {link.label}
                </Button>
              )
            })}
          </nav>

          <span className='mx-1.5 h-5 w-px bg-(color:--mr-line)' />

          <ThemeToggle
            dark={dark}
            onTheme={onTheme}
            className='size-9 transition-colors duration-300 hover:bg-(color:--mr-accent-soft)'
          />
        </div>

        <motion.div
          data-stream='aside'
          initial={{ opacity: 0, transform: 'translateY(10px)' }}
          animate={{ opacity: 1, transform: 'translateY(0px)' }}
          transition={{ duration: 0.9, delay: 0.5, ease: EASE }}
          className='bg-background/85 absolute inset-x-0 top-[calc(100%+2.25rem)] rounded-[24px] border border-(color:--mr-line) p-1.5 shadow-[0_10px_30px_-18px_rgb(17_17_17/0.35)]'
        >
          <div className='px-3.5 pt-3 pb-3.5'>
            <div className='flex items-center justify-between'>
              <span className='flex items-center gap-2 text-[11.5px] font-medium tracking-[0.08em] text-(color:--mr-grey) uppercase'>
                <span className='bg-primary size-1.5 rounded-full' />
                {HERO.reach.label}
              </span>
              <Button
                type='button'
                variant='ghost'
                aria-label={HERO.reach.copy}
                onClick={handleCopy}
                className={cn(
                  BUTTON_BASE,
                  'hover:text-foreground -mr-1 flex size-7 items-center justify-center rounded-full text-(color:--mr-grey) transition-colors duration-300',
                  'leading-[1.5]'
                )}
              >
                {isCopied ? <CheckGlyph className='text-primary size-3.5' /> : <CopyGlyph className='size-3.5' />}
              </Button>
            </div>

            <a
              href={`mailto:${HERO.reach.email}`}
              className='group/mail text-foreground focus-visible:ring-foreground mt-2 flex w-fit items-center gap-1.5 rounded-md font-[family-name:Geist,ui-sans-serif,system-ui,sans-serif] text-[21px] leading-tight font-semibold tracking-[-0.035em] outline-none focus-visible:ring-2'
            >
              <span className='bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1.5px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/mail:bg-[length:100%_1.5px]'>
                {HERO.reach.email}
              </span>
              <ArrowUpRightGlyph className='text-primary size-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/mail:translate-x-0.5 group-hover/mail:-translate-y-0.5' />
            </a>
            <a
              href={`tel:${HERO.reach.phone.replace(/\s/g, '')}`}
              className='text-muted-foreground hover:text-foreground mt-1 block w-fit text-[14px] tabular-nums transition-colors duration-300'
            >
              {HERO.reach.phone}
            </a>
          </div>

          <Button
            variant='ghost'
            nativeButton={false}
            render={<a href={contact.href} />}
            className={cn(
              BUTTON_BASE,
              'group/book bg-primary flex h-11! w-full items-center justify-start gap-3 rounded-full px-1.5! text-[14px] font-medium text-white shadow-[0_8px_18px_-8px_rgb(255_77_46/0.7)] transition-colors duration-300 hover:bg-[#f0401f] hover:text-white',
              'gap-3 leading-[1.5]'
            )}
          >
            <Avatar size='size-8' />
            <span className='flex-1'>{contact.action}</span>
            <span className='text-primary flex size-8 items-center justify-center rounded-full bg-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/book:rotate-45'>
              <ArrowUpRightGlyph className='size-4' />
            </span>
          </Button>
          <span aria-live='polite' className='sr-only'>
            {isCopied ? HERO.reach.copied : ''}
          </span>
        </motion.div>
      </div>

      <div className='flex items-center gap-2 lg:hidden'>
        <ThemeToggle dark={dark} onTheme={onTheme} className='size-10 border border-(color:--mr-line)' />
        <Button
          type='button'
          variant='ghost'
          aria-expanded={isOpen}
          aria-controls='meridian-menu'
          aria-label={NAV.menuLabel}
          onClick={handleToggle}
          className={cn(
            BUTTON_BASE,
            'text-foreground hover:text-foreground flex size-10 items-center justify-center rounded-full border border-(color:--mr-line)',
            'leading-[1.5]'
          )}
        >
          {isOpen ? <CloseGlyph className='size-4.5' /> : <MenuGlyph className='size-4.5' />}
        </Button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id='meridian-menu'
            initial={{ opacity: 0, transform: 'translateY(-6px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            exit={{ opacity: 0, transform: 'translateY(-6px)' }}
            transition={{ duration: 0.3, ease: EASE }}
            className='bg-background absolute inset-x-0 top-full z-30 border-b border-(color:--mr-line) px-[calc(var(--g)+1.25rem)] pt-2 pb-5 shadow-[0_24px_40px_-24px_rgb(17_17_17/0.25)] lg:hidden'
          >
            {NAV.links.map(link => (
              <a
                key={link.label}
                href={link.href}
                className='text-foreground flex h-13 items-center border-b border-(color:--mr-line) font-[family-name:Geist,ui-sans-serif,system-ui,sans-serif] text-[20px] font-medium tracking-[-0.03em]'
              >
                {link.label}
              </a>
            ))}
            <a href={contact.href} className='mt-4 flex items-center gap-3'>
              <Avatar size='size-10' />
              <span className='min-w-0 flex-1'>
                <span className='text-foreground block text-[15px] font-medium'>{contact.action}</span>
                <span className='block text-[13px] text-(color:--mr-grey)'>
                  {contact.name} · {NAV.location.city} {time}
                </span>
              </span>
              <ArrowUpRightGlyph className='text-foreground size-4.5' />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}

export default Navbar
