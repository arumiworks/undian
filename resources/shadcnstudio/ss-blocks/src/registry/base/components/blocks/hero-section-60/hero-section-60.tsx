'use client'

// React Imports
import { useCallback, useRef } from 'react'

// Third-party Imports
import { MotionConfig } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import AsciiBackground from '@/components/shadcn-studio/blocks/hero-section-60/ascii-background'
import CoinButton from '@/components/shadcn-studio/blocks/hero-section-60/coin-button'
import Dashboard from '@/components/shadcn-studio/blocks/hero-section-60/dashboard'
import Header from '@/components/shadcn-studio/blocks/hero-section-60/header'
import Headline from '@/components/shadcn-studio/blocks/hero-section-60/headline'
import type { HeadlineType } from '@/components/shadcn-studio/blocks/hero-section-60/headline'
import type { NavigationType } from '@/components/shadcn-studio/blocks/hero-section-60/header'

// Data Imports
import {
  CONTAINER,
  FOCUS,
  FONTS_URL,
  KEYFRAMES,
  MARKETS,
  MONO,
  RISE,
  SANS
} from '@/components/shadcn-studio/blocks/hero-section-60/data'
import type { CssVarsType } from '@/components/shadcn-studio/blocks/hero-section-60/data'

// Hook Imports
import { setBtcPrice, useActive } from '@/components/shadcn-studio/blocks/hero-section-60/hooks'

export type HeroContentType = {
  eyebrow: { label: string; href: string }
  headline: HeadlineType
  subtext: string
  primary: { label: string; href: string }
  secondary: { label: string; href: string }
}

const HeroCopy = ({ content }: { content: HeroContentType }) => {
  const { eyebrow, subtext, primary, secondary, headline } = content

  return (
    <div className='relative z-30 mx-auto flex max-w-3xl flex-col items-center text-center'>
      <Button
        variant='ghost'
        render={<a href={eyebrow.href} />}
        nativeButton={false}
        className={cn(
          MONO,
          FOCUS,
          'group h-auto animate-[bm-pop_0.8s_cubic-bezier(0.16,1,0.3,1)_0.15s_both] gap-2.5 rounded-[10px] border-0 bg-[rgb(14_10_22/0.65)] py-1! pr-1! pl-3.5! text-[11.5px] font-normal tracking-[0.08em] text-[#e9e2f7] uppercase shadow-[inset_0_0_0_1px_rgb(185_139_255/0.3),0_8px_24px_-12px_rgb(131_15_255/0.6)] transition-shadow duration-250 ease-[ease] hover:bg-[rgb(14_10_22/0.65)] hover:text-[#e9e2f7] hover:shadow-[inset_0_0_0_1px_rgb(185_139_255/0.55),0_8px_24px_-12px_rgb(131_15_255/0.8)] active:not-aria-[haspopup]:translate-y-0',
          'leading-[1.5]'
        )}
      >
        <span
          aria-hidden
          className='size-1.5 animate-[bm-live_1.8s_ease-in-out_infinite] rounded-full bg-(--bm-up) shadow-[0_0_0_3px_rgb(52_211_153/0.18)] group-data-[active=false]/hero:[animation-play-state:paused]'
        />
        {eyebrow.label}
        <span className='bg-primary grid size-6 place-items-center rounded-[7px] text-white'>
          <IconPlaceholder
            lucide='ArrowRightIcon'
            tabler='IconArrowRight'
            hugeicons='ArrowRight02Icon'
            phosphor='ArrowRightIcon'
            remixicon='RiArrowRightLine'
            aria-hidden
            className='size-3.5 transition-transform duration-200 group-hover:translate-x-0.5'
          />
        </span>
      </Button>

      <Headline headline={headline} />

      <p className='mt-5 max-w-[540px] text-[15.5px] leading-[1.6] text-white/68 sm:text-[17px]'>{subtext}</p>

      <div className='mt-8 flex flex-wrap items-center justify-center gap-3'>
        <span className={RISE} style={{ '--bm-delay': '520ms' } as CssVarsType}>
          <CoinButton label={primary.label} href={primary.href} />
        </span>
        <span className={RISE} style={{ '--bm-delay': '600ms' } as CssVarsType}>
          <CoinButton
            label={secondary.label}
            href={secondary.href}
            variant='ghost'
            icon={
              <IconPlaceholder
                lucide='PlayIcon'
                tabler='IconPlayerPlay'
                hugeicons='PlayIcon'
                phosphor='PlayIcon'
                remixicon='RiPlayLine'
                aria-hidden
                className='size-3.5 fill-current transition-transform duration-300 group-hover:scale-110'
              />
            }
          />
        </span>
      </div>
    </div>
  )
}

const HeroSection = ({ brand, content }: { brand: string; content: HeroContentType }) => {
  const sectionRef = useRef<HTMLElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)
  const pulseRef = useRef(-1)
  const priceRef = useRef(MARKETS[0].price)

  const active = useActive(sectionRef)

  const handleTick = useCallback((at: number, price: number) => {
    pulseRef.current = at
    priceRef.current = price
    setBtcPrice(price)
  }, [])

  return (
    <section
      ref={sectionRef}
      aria-label={`Trade crypto on ${brand}`}
      data-active={active}
      className="group/hero bg-background after:to-background relative isolate -mt-(--bm-nav) flex h-dvh min-h-[640px] flex-col overflow-hidden after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:z-25 after:h-[120px] after:bg-linear-to-b after:from-transparent after:content-['']"
    >
      <div aria-hidden className='absolute inset-0'>
        <div className='absolute inset-0 bg-[radial-gradient(60%_50%_at_70%_30%,rgb(131_15_255/0.45),transparent_70%),radial-gradient(50%_40%_at_20%_60%,rgb(185_139_255/0.2),transparent_70%)]' />
        <AsciiBackground active={active} pulseRef={pulseRef} priceRef={priceRef} anchorRef={copyRef} />
        <div className='absolute inset-0 bg-[linear-gradient(to_bottom,transparent_82%,var(--background)_100%)]' />
      </div>

      <div
        ref={copyRef}
        className={cn(
          CONTAINER,
          'relative z-20 pt-[calc(var(--bm-nav)+clamp(28px,6dvh,64px))] pb-[clamp(36px,6dvh,60px)]'
        )}
      >
        <HeroCopy content={content} />
      </div>

      <div className={cn(CONTAINER, 'relative z-20 min-h-0 flex-1 pt-[clamp(6px,1dvh,10px)]')}>
        <Dashboard brand={brand} active={active} onTick={handleTick} />
      </div>
    </section>
  )
}

const Blockmint = ({ navigation, content }: { navigation: NavigationType; content: HeroContentType }) => {
  return (
    <>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-60-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>

      <MotionConfig reducedMotion='user'>
        <div
          className={cn(
            SANS,
            'bg-background selection:bg-primary min-h-dvh overflow-x-clip antialiased [--bm-nav:68px] selection:text-white motion-reduce:**:animate-none! sm:[--bm-nav:76px] motion-reduce:[&_*::after]:animate-none!'
          )}
        >
          <Header navigation={navigation} />
          <main>
            <HeroSection brand={navigation.brand} content={content} />
          </main>
        </div>
      </MotionConfig>
    </>
  )
}

export default Blockmint
