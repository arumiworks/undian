'use client'

import { useEffect, useId, useState } from 'react'

import { AnimatePresence, motion } from 'motion/react'

import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  BRAND,
  BUTTON_BASE,
  BUTTON_DARK,
  BUTTON_LIGHT,
  BUTTON_SM,
  COPY,
  EASE,
  NAV
} from '@/components/shadcn-studio/blocks/hero-section-65/data'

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

const GLYPH =
  'absolute size-[18px] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'

type Props = {
  onTheme: () => void
}

const ThemeSwitch = ({ onTheme }: Props) => (
  <Button
    type='button'
    variant='ghost'
    aria-label={NAV.theme}
    onClick={onTheme}
    className={cn(
      BUTTON_BASE,
      'text-foreground hover:text-foreground relative grid size-[38px] place-items-center overflow-hidden rounded-[6px] transition-colors hover:bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)]',
      'leading-[1.5]'
    )}
  >
    <SunGlyph
      className={cn(GLYPH, 'translate-y-0 rotate-0 opacity-100 dark:translate-y-5 dark:rotate-45 dark:opacity-0')}
    />
    <MoonGlyph
      className={cn(GLYPH, '-translate-y-5 -rotate-90 opacity-0 dark:translate-y-0 dark:rotate-0 dark:opacity-100')}
    />
  </Button>
)

const Navbar = ({ onTheme }: Props) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const menuId = useId()

  useEffect(() => {
    if (!isMenuOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  const handleMenuToggle = () => {
    setIsMenuOpen(open => !open)
  }

  return (
    <header className='absolute inset-x-[calc(var(--sl-pad)+12px)] top-[calc(var(--sl-pad)+12px)] z-50 motion-safe:animate-[sl-drop_0.7s_cubic-bezier(0.22,1,0.36,1)_both] lg:inset-x-[calc(var(--sl-pad)+18px)] lg:top-[calc(var(--sl-pad)+16px)]'>
      <Button
        variant='ghost'
        nativeButton={false}
        render={<a href='#sl-main' />}
        className={cn(
          BUTTON_BASE,
          BUTTON_DARK,
          'sr-only rounded-[6px] text-[14px] font-medium focus:not-sr-only focus:absolute focus:z-60 focus:h-11! focus:px-5!',
          'leading-[1.5]'
        )}
      >
        {NAV.skip}
      </Button>
      <nav aria-label='Primary' className='flex items-center justify-between gap-3'>
        <div className='flex items-center gap-[18px] rounded-[8px] bg-(color:--sl-brand) p-1 sm:gap-14'>
          <Button
            variant='ghost'
            nativeButton={false}
            render={<a href='#sl-top' />}
            className={cn(
              BUTTON_BASE,
              'text-foreground hover:text-foreground flex h-9 items-center gap-2 rounded-[6px] pr-2! pl-1.5!',
              'leading-[1.5]'
            )}
          >
            <span
              aria-hidden
              className='bg-foreground grid size-[22px] place-items-center rounded-[6px] text-[12px] font-medium text-(--sl-panel)'
            >
              S
            </span>
            <span translate='no' className='text-[15px] font-medium tracking-[-0.03em]'>
              {BRAND.name}.
            </span>
          </Button>
          <Button
            type='button'
            variant='ghost'
            aria-label={isMenuOpen ? NAV.menu.close : NAV.menu.open}
            aria-expanded={isMenuOpen}
            aria-controls={menuId}
            onClick={handleMenuToggle}
            className={cn(
              BUTTON_BASE,
              'bg-primary grid size-9 place-items-center rounded-[6px] text-[#fbf4ec] hover:text-[#fbf4ec]',
              'leading-[1.5]'
            )}
          >
            {isMenuOpen ? <CloseGlyph className='size-4' /> : <MenuGlyph className='size-4' />}
          </Button>
        </div>

        <div className='flex items-center gap-1.5'>
          <ThemeSwitch onTheme={onTheme} />
          <Button
            variant='ghost'
            nativeButton={false}
            render={<a href='#login' />}
            className={cn(BUTTON_BASE, BUTTON_SM, BUTTON_DARK, 'leading-[1.5]')}
          >
            {COPY.login}
          </Button>
          <Button
            variant='ghost'
            nativeButton={false}
            render={<a href='#signup' />}
            className={cn(BUTTON_BASE, BUTTON_SM, BUTTON_LIGHT, 'hidden sm:inline-flex', 'leading-[1.5]')}
          >
            {COPY.signup}
          </Button>
        </div>
      </nav>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.ul
            id={menuId}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE }}
            className='absolute top-[calc(100%+8px)] left-0 w-60 rounded-[12px] bg-(color:--sl-menu) p-1.5 shadow-[0_0_0_1px_var(--sl-line),0_24px_48px_-24px_rgb(31_21_16/0.4)] dark:shadow-[0_0_0_1px_var(--sl-line),0_24px_48px_-24px_rgb(0_0_0/0.7)]'
          >
            {NAV.links.map(link => (
              <li key={link.label}>
                <Button
                  variant='ghost'
                  nativeButton={false}
                  render={<a href={link.href} onClick={() => setIsMenuOpen(false)} />}
                  className={cn(
                    BUTTON_BASE,
                    'text-foreground hover:text-foreground flex h-11 w-full items-center justify-start rounded-[8px] px-3! text-[15px] hover:bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)]',
                    'leading-[1.5]'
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

export default Navbar
