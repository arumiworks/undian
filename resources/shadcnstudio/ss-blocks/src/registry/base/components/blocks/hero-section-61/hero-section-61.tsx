'use client'

// Third-party Imports
import { MotionConfig } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { Button } from '@/components/ui/button'
import Header from '@/components/shadcn-studio/blocks/hero-section-61/header'
import VoiceStage from '@/components/shadcn-studio/blocks/hero-section-61/voice-stage'
import {
  ArrowUpRightGlyph,
  BookOpenGlyph,
  GlobeGlyph,
  PhoneCallGlyph,
  WavesGlyph
} from '@/components/shadcn-studio/blocks/hero-section-61/icons'

// Data Imports
import {
  BRAND_BUTTON,
  COPY,
  DISPLAY,
  FALLBACK_FACES,
  FOCUS,
  FONTS_URL,
  FRAME,
  INSET,
  KEYFRAMES,
  MONO,
  RISE,
  RISE_SOLID,
  SANS
} from '@/components/shadcn-studio/blocks/hero-section-61/data'

const FEATURE_ICONS = [WavesGlyph, GlobeGlyph, PhoneCallGlyph]

const BACKDROP =
  "pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(40%_32%_at_50%_68%,rgb(79_134_247/0.06),transparent_70%),radial-gradient(40%_40%_at_16%_60%,rgb(31_78_240/0.11),transparent_70%),radial-gradient(40%_40%_at_84%_60%,rgb(156_195_253/0.16),transparent_70%),radial-gradient(45%_40%_at_92%_0%,rgb(156_195_253/0.2),transparent_70%),radial-gradient(35%_30%_at_0%_100%,rgb(31_78_240/0.08),transparent_70%)] after:absolute after:inset-0 after:bg-[radial-gradient(rgb(37_99_235/0.12)_1px,transparent_1.2px)] after:bg-size-[22px_22px] after:[mask-image:radial-gradient(70%_60%_at_50%_55%,#000_20%,transparent_85%)] after:content-['']"

const GRAIN =
  'pointer-events-none absolute inset-0 -z-10 bg-[url(data:image/svg+xml,%3Csvg_xmlns=%27http://www.w3.org/2000/svg%27_width=%27160%27_height=%27160%27%3E%3Cfilter_id=%27n%27%3E%3CfeTurbulence_type=%27fractalNoise%27_baseFrequency=%270.9%27_numOctaves=%272%27_stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect_width=%27100%25%27_height=%27100%25%27_filter=%27url%28%23n%29%27/%3E%3C/svg%3E)] opacity-[0.035]'

const GHOST =
  'h-auto gap-0 rounded-none border-0 bg-transparent p-0! text-base leading-[1.5] font-normal active:not-aria-[haspopup]:translate-y-0'

const HeroCopy = () => {
  const plainLine = COPY.headline[1].replace(COPY.accent, '')

  return (
    <div className='grid items-end gap-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-14'>
      <div>
        <p
          className={cn(
            RISE,
            MONO,
            'border-border bg-card/60 text-muted-foreground inline-flex h-8 items-center gap-2 rounded-full border pr-3.5 pl-2 text-[11px] tracking-[0.14em] uppercase'
          )}
        >
          <span className='bg-primary/15 text-primary rounded-full px-2 py-0.5 text-[10px] dark:text-(--sn-end)'>
            New
          </span>
          {COPY.eyebrow}
        </p>

        <h1
          className={cn(
            RISE_SOLID,
            DISPLAY,
            'text-foreground mt-5 text-[length:clamp(2.5rem,1.2rem_+_4.6vw,5.4rem)] font-semibold tracking-[-0.035em] text-balance [--sn-rise-delay:80ms]',
            'leading-[0.98]'
          )}
        >
          {COPY.headline[0]}
          <br />
          {plainLine}
          <span className='bg-[linear-gradient(100deg,var(--sn-start)_0%,var(--primary)_50%,var(--sn-end)_100%)] bg-clip-text text-transparent'>
            {COPY.accent}
          </span>
        </h1>
      </div>

      <div className={cn(RISE, '[--sn-rise-delay:160ms] lg:pb-2')}>
        <p className='text-muted-foreground max-w-[30rem] text-[15px] leading-relaxed sm:text-base'>{COPY.body}</p>

        <div className='mt-6 flex flex-wrap items-center gap-3'>
          <Button
            variant='ghost'
            render={<a href='#' />}
            nativeButton={false}
            className={cn(
              GHOST,
              FOCUS,
              BRAND_BUTTON,
              'group h-12 gap-2 rounded-full pr-2! pl-5! text-[15px] font-medium'
            )}
          >
            {COPY.primary}
            <span className='bg-primary-foreground/15 grid size-8 place-items-center rounded-full transition-transform duration-300 group-hover:rotate-45'>
              <ArrowUpRightGlyph className='size-4' />
            </span>
          </Button>
          <Button
            variant='ghost'
            render={<a href='#' />}
            nativeButton={false}
            className={cn(
              GHOST,
              FOCUS,
              'border-border! text-foreground hover:border-muted-foreground/50! hover:bg-card hover:text-foreground h-12 gap-2 rounded-full border px-5! text-[15px] transition-colors duration-200 ease-[ease]'
            )}
          >
            <BookOpenGlyph className='text-muted-foreground size-4' />
            {COPY.secondary}
          </Button>
        </div>
      </div>
    </div>
  )
}

const Sona = () => {
  return (
    <>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-61-fallback-faces' precedence='default'>
        {FALLBACK_FACES}
      </style>
      <style href='hero-section-61-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>

      <MotionConfig reducedMotion='user'>
        <div
          data-sn-root
          className={cn(
            SANS,
            'bg-background text-foreground selection:bg-primary/20 min-h-dvh antialiased [--sn-band:clamp(12.5rem,8.5rem_+_12vw,17rem)] [--sn-display:"Bricolage_Grotesque","Sona_Display_Fallback",ui-sans-serif,system-ui,sans-serif] [--sn-orb:clamp(9.5rem,7rem_+_7vw,13rem)] min-[1150px]:[--sn-display:"Bricolage_Grotesque","Sona_Display_Fallback_XL",ui-sans-serif,system-ui,sans-serif] lg:[--sn-display:"Bricolage_Grotesque","Sona_Display_Fallback_L",ui-sans-serif,system-ui,sans-serif]'
          )}
        >
          <Header />
          <main className={FRAME}>
            <section className='border-border bg-card relative isolate flex min-h-[calc(100dvh-var(--sn-nav-space,72px))] flex-col overflow-hidden rounded-t-[28px] border border-b-0'>
              <div aria-hidden className={BACKDROP} />
              <div aria-hidden className={GRAIN} />

              <div
                className={cn(
                  INSET,
                  'relative mx-auto flex w-full max-w-[90rem] flex-1 flex-col pt-10 sm:pt-14 lg:pt-16'
                )}
              >
                <HeroCopy />

                <div className='flex flex-1 items-center py-6 sm:py-8'>
                  <VoiceStage />
                </div>

                <ul className='border-border grid gap-3 border-t py-5 sm:grid-cols-3 sm:gap-6'>
                  {COPY.features.map((feature, index) => {
                    const Icon = FEATURE_ICONS[index]

                    return (
                      <li
                        key={feature}
                        className='text-muted-foreground flex items-center gap-3 text-[13px] sm:justify-center'
                      >
                        <span className='border-border bg-card text-primary grid size-8 shrink-0 place-items-center rounded-full border dark:text-(--sn-end)'>
                          <Icon className='size-3.5' />
                        </span>
                        {feature}
                      </li>
                    )
                  })}
                </ul>
              </div>
            </section>
          </main>
        </div>
      </MotionConfig>
    </>
  )
}

export default Sona
