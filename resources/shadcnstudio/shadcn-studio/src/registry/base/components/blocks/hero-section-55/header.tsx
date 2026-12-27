'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Third-party Imports
import { AnimatePresence, motion } from 'motion/react'

// Util Imports
import { cn } from '@/registry/base/lib/utils'

// Component Imports
import { SweepButton, useReady } from '@/registry/base/components/blocks/hero-section-55/verification'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import ProvablyLogoMark from '@/assets/svg/provably-logo-mark'

const CONTAINER = 'mx-auto w-full max-w-[1280px] px-4 sm:px-6'

const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-solid focus-visible:outline-foreground'

const LABEL = 'leading-none [text-box:trim-both_cap_alphabetic]'

const ARROW_NUDGE =
  'transition-[translate] duration-400 ease-[cubic-bezier(0.3,1.4,0.5,1)] group-hover/button:translate-x-[3px] group-focus-visible/button:translate-x-[3px] motion-reduce:duration-10'

export type NavigationType = {
  brand: { name: string; href: string }
  links: { label: string; href: string }[]
  cta: { label: string; href: string }
}

const NAV_LINK =
  'relative isolate inline-flex items-center justify-center overflow-hidden rounded-full px-3.5! py-2! text-[14.5px] font-medium text-muted-foreground transition-[background-color,color] duration-250 ease-[ease] hover:bg-(--pv-lavender) hover:text-(--pv-violet-deep) focus-visible:bg-(--pv-lavender) focus-visible:text-(--pv-violet-deep)'

const HeaderBar = ({ navigation }: { navigation: NavigationType }) => {
  const { brand, links, cta } = navigation
  const ready = useReady()

  const [menuOpen, setMenuOpen] = useState(false)

  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!menuOpen) return

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    window.addEventListener('keydown', handleKey)

    return () => window.removeEventListener('keydown', handleKey)
  }, [menuOpen])

  return (
    <motion.header
      className='relative z-30'
      initial={{ opacity: 0, transform: 'translateY(-10px)' }}
      animate={ready ? { opacity: 1, transform: 'translateY(0px)' } : { opacity: 0, transform: 'translateY(-10px)' }}
      transition={{ duration: 0.45, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
    >
      <nav
        aria-label='Main'
        className={cn(
          CONTAINER,
          'grid h-16 grid-cols-[1fr_auto_1fr] items-center lg:h-[max(64px,calc(76*var(--pv-u)))] lg:pt-[calc(24*var(--pv-u))]'
        )}
      >
        <ul className='-ml-3.5 hidden items-center gap-1 lg:flex'>
          {links.map(link => (
            <li key={link.label}>
              <SweepButton
                variant='ghost'
                size='sm'
                nativeButton={false}
                render={<a href={link.href} />}
                className={cn(NAV_LINK, 'leading-[1.5]')}
              >
                {link.label}
              </SweepButton>
            </li>
          ))}
        </ul>
        <SweepButton
          ref={toggleRef}
          variant='ghost'
          size='sm'
          aria-expanded={menuOpen}
          aria-controls='pv-mobile-menu'
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen(open => !open)}
          appearance='outline'
          className={cn('size-11 justify-self-start lg:hidden', 'leading-6')}
        >
          {menuOpen ? (
            <IconPlaceholder
              lucide='XIcon'
              tabler='IconX'
              hugeicons='Cancel01Icon'
              phosphor='XIcon'
              remixicon='RiCloseLine'
              className='size-5'
            />
          ) : (
            <IconPlaceholder
              lucide='MenuIcon'
              tabler='IconMenu2'
              hugeicons='Menu01Icon'
              phosphor='ListIcon'
              remixicon='RiMenuLine'
              className='size-5'
            />
          )}
        </SweepButton>
        <a
          href={brand.href}
          className={cn('flex items-center gap-2 lg:gap-2.5', FOCUS)}
          aria-label={`${brand.name} home`}
        >
          <ProvablyLogoMark className='h-8 w-auto sm:h-9 lg:h-[max(34px,calc(40*var(--pv-u)))]' />
          <span className='text-[21px] font-semibold tracking-[-0.03em] sm:text-[24px] lg:text-[max(24px,calc(31*var(--pv-u)))]'>
            {brand.name}
          </span>
        </a>
        <SweepButton
          variant='ghost'
          size='sm'
          nativeButton={false}
          render={<a href={cta.href} aria-label={cta.label} />}
          appearance='outline'
          className={cn(
            'size-11 gap-2 justify-self-end text-[14.5px] font-semibold whitespace-nowrap sm:w-auto sm:pr-[18px]! sm:pl-5! lg:h-[46px]',
            'leading-[1.5]'
          )}
        >
          <span className={cn(LABEL, 'hidden sm:block')}>{cta.label}</span>
          <IconPlaceholder
            lucide='ArrowRightIcon'
            tabler='IconArrowRight'
            hugeicons='ArrowRight02Icon'
            phosphor='ArrowRightIcon'
            remixicon='RiArrowRightLine'
            strokeWidth={2.3}
            aria-hidden
            className={cn('size-4', ARROW_NUDGE)}
          />
        </SweepButton>
      </nav>
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id='pv-mobile-menu'
            className='absolute inset-x-3 top-[60px] rounded-[16px] border border-black/5 bg-white p-2 shadow-[0_24px_48px_-24px_rgb(70_60_200/0.35)] lg:hidden'
            initial={{ opacity: 0, transform: 'translateY(-8px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            exit={{ opacity: 0, transform: 'translateY(-8px)' }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <ul>
              {links.map(link => (
                <li key={link.label}>
                  <SweepButton
                    variant='ghost'
                    size='sm'
                    nativeButton={false}
                    render={<a href={link.href} onClick={() => setMenuOpen(false)} />}
                    className={cn(
                      'text-foreground flex h-12 w-full items-center justify-start rounded-[12px] px-4! text-[15px] font-medium hover:bg-black/[0.03]',
                      'leading-[1.5]'
                    )}
                  >
                    {link.label}
                  </SweepButton>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}

export default HeaderBar
