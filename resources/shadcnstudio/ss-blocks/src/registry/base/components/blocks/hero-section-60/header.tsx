'use client'

// React Imports
import { useEffect, useState } from 'react'

// Third-party Imports
import { AnimatePresence, motion } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import BlockmintLogoMark from '@/assets/svg/blockmint-logo-mark'
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import CoinButton from '@/components/shadcn-studio/blocks/hero-section-60/coin-button'

// Data Imports
import type { CssVarsType } from '@/components/shadcn-studio/blocks/hero-section-60/data'
import {
  CONTAINER,
  DISPLAY,
  FLASH_DOWN,
  FLASH_UP,
  FOCUS,
  MARKETS,
  MONO,
  RISE
} from '@/components/shadcn-studio/blocks/hero-section-60/data'

// Hook Imports
import { useBtcPrice } from '@/components/shadcn-studio/blocks/hero-section-60/hooks'

export type NavigationType = {
  brand: string
  links: { label: string; href: string }[]
  action: { label: string; href: string }
}

const LINK =
  'h-auto gap-0 rounded-[10px] border-0 bg-transparent text-base leading-[1.5] font-normal active:not-aria-[haspopup]:translate-y-0'

const Quote = () => {
  const [previous, setPrevious] = useState(MARKETS[0].price)
  const [move, setMove] = useState(0)

  const price = useBtcPrice()

  if (price !== previous) {
    setPrevious(price)
    setMove(Math.sign(price - previous))
  }

  return (
    <span
      className={cn(
        MONO,
        'hidden items-center gap-2 rounded-[10px] bg-white/4 px-3 py-1.5 text-[12px] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)] xl:inline-flex'
      )}
    >
      <span className='text-white/45'>BTC</span>
      <span key={price} className={cn('text-white tabular-nums', move > 0 && FLASH_UP, move < 0 && FLASH_DOWN)}>
        ${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </span>
      <span className={move < 0 ? 'text-(--bm-down)' : 'text-(--bm-up)'}>{move < 0 ? '▼' : '▲'}</span>
    </span>
  )
}

const Header = ({ navigation }: { navigation: NavigationType }) => {
  const { brand, links, action } = navigation

  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header className='sticky top-0 z-50 h-(--bm-nav) pt-3 sm:pt-4'>
      <div className={CONTAINER}>
        <div
          className={cn(
            'relative flex h-14 animate-[bm-nav-in_0.9s_cubic-bezier(0.16,1,0.3,1)_0.05s_both] items-center justify-between rounded-[16px] bg-[linear-gradient(180deg,rgb(22_17_34/0.86),rgb(12_10_20/0.86))] pr-2 pl-4 shadow-[inset_0_1px_0_rgb(255_255_255/0.1),inset_0_0_0_1px_rgb(255_255_255/0.07),0_18px_40px_-22px_rgb(0_0_0/0.95),0_10px_40px_-28px_rgb(131_15_255/0.9)] transition-colors duration-300 sm:h-[60px] sm:pl-5',
            scrolled && 'bg-[linear-gradient(180deg,rgb(22_17_34/0.97),rgb(12_10_20/0.97))]'
          )}
        >
          <Button
            variant='ghost'
            render={<a href='#' aria-label={`${brand} home`} />}
            nativeButton={false}
            className={cn(LINK, FOCUS, 'gap-2.5 rounded-lg p-0! text-white hover:text-white')}
          >
            <BlockmintLogoMark className='size-8' />
            <span className={cn(DISPLAY, 'text-[19px] font-semibold tracking-[-0.02em]')}>{brand}</span>
          </Button>

          <nav aria-label='Main' className='absolute left-1/2 hidden -translate-x-1/2 lg:block'>
            <ul className='flex items-center gap-1' onPointerLeave={() => setHovered(null)}>
              {links.map((link, index) => (
                <li key={link.label} className={RISE} style={{ '--bm-delay': `${260 + index * 60}ms` } as CssVarsType}>
                  <Button
                    variant='ghost'
                    render={<a href={link.href} aria-current={index === 0 ? 'page' : undefined} />}
                    nativeButton={false}
                    onPointerEnter={() => setHovered(link.label)}
                    className={cn(
                      LINK,
                      FOCUS,
                      'relative h-9 px-3.5! text-[14.5px] transition-colors duration-200 ease-[ease]',
                      index === 0 || hovered === link.label ? 'text-white' : 'text-white/55 hover:text-white/55'
                    )}
                  >
                    {hovered === link.label && (
                      <motion.span
                        layoutId='bm-nav-pill'
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className='absolute inset-0 rounded-[10px] bg-white/7 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)]'
                      />
                    )}
                    <span className='relative'>{link.label}</span>
                    {index === 0 && (
                      <span
                        aria-hidden
                        className='bg-primary absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full'
                      />
                    )}
                  </Button>
                </li>
              ))}
            </ul>
          </nav>

          <div className='flex items-center gap-2'>
            <Quote />
            <CoinButton label={action.label} href={action.href} size='sm' className='hidden sm:inline-flex' />
            <Button
              type='button'
              variant='ghost'
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls='bm-menu'
              onClick={() => setOpen(value => !value)}
              className={cn(
                LINK,
                FOCUS,
                'grid size-10 cursor-pointer place-items-center bg-white/4 p-0! text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)] hover:text-white lg:hidden'
              )}
            >
              {open ? (
                <IconPlaceholder
                  lucide='XIcon'
                  tabler='IconX'
                  hugeicons='Cancel01Icon'
                  phosphor='XIcon'
                  remixicon='RiCloseLine'
                  aria-hidden
                  className='size-4.5'
                />
              ) : (
                <IconPlaceholder
                  lucide='MenuIcon'
                  tabler='IconMenu2'
                  hugeicons='Menu01Icon'
                  phosphor='ListIcon'
                  remixicon='RiMenuLine'
                  aria-hidden
                  className='size-4.5'
                />
              )}
            </Button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id='bm-menu'
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className={cn(CONTAINER, 'absolute inset-x-0 top-full lg:hidden')}
          >
            <div className='mt-2 rounded-[16px] bg-[#0e0b14] p-2 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1),0_24px_50px_-20px_rgb(0_0_0/0.95)]'>
              <ul className='flex flex-col'>
                {links.map(link => (
                  <li key={link.label}>
                    <Button
                      variant='ghost'
                      render={<a href={link.href} />}
                      nativeButton={false}
                      onClick={() => setOpen(false)}
                      className={cn(
                        LINK,
                        FOCUS,
                        'min-h-11 w-full justify-start px-4! text-[15px] text-white/75 hover:bg-white/5 hover:text-white'
                      )}
                    >
                      {link.label}
                    </Button>
                  </li>
                ))}
              </ul>
              <CoinButton label={action.label} href={action.href} className='mt-2 w-full sm:hidden' />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Header
