'use client'

import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import type { ComponentProps } from 'react'

import { LazyMotion, MotionConfig, domAnimation, m } from 'motion/react'

import { useTheme } from 'next-themes'

import { cn } from '@/lib/utils'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  DISPLAY,
  EASE_OUT,
  FALLBACK_FACES,
  FONTS_URL,
  MONO,
  SANS,
  SCENE,
  SCRIM,
  SERVICES,
  STAGE_CARD,
  buttonClass,
  useActive,
  useReducedMotion
} from '@/components/shadcn-studio/blocks/hero-section-78/data'
import type { ServiceKind } from '@/components/shadcn-studio/blocks/hero-section-78/data'
import Header, { ArrowIcon } from '@/components/shadcn-studio/blocks/hero-section-78/header'
import type { NavigationType } from '@/components/shadcn-studio/blocks/hero-section-78/header'

export type HeroDataType = {
  eyebrow: string

  // Two lines, each rising out of its own mask
  headline: string[]
  body: string
  primary: { label: string; href: string }
  secondary: { label: string; href: string }
  servicesLabel: string
}

const EASE = [0.23, 1, 0.32, 1] as const

const LazyHubScene = lazy(() => import('@/components/shadcn-studio/blocks/hero-section-78/hub-scene'))

// When the camera's opening glide ends; a click before then skips it
const INTRO_MS = (SCENE.introHold + SCENE.introMove) * 1000

// The copy arrives as the glide nears its end and the hub starts to build
const COPY_MS = (SCENE.introHold + SCENE.introMove * 0.8) * 1000

const IDLE_TIMEOUT_MS = 600

// The scene's code downloads on hydration, but the scene (a long task) is built at the first idle moment, so it never
// holds up the copy's first paint or an early click
const HubScene = (props: ComponentProps<typeof LazyHubScene>) => {
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    void import('@/components/shadcn-studio/blocks/hero-section-78/hub-scene')

    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(() => setIsReady(true), { timeout: IDLE_TIMEOUT_MS })

      return () => window.cancelIdleCallback(id)
    }

    const timer = window.setTimeout(() => setIsReady(true), 1)

    return () => window.clearTimeout(timer)
  }, [])

  return isReady ? (
    <Suspense fallback={null}>
      <LazyHubScene {...props} />
    </Suspense>
  ) : null
}

const SERVICE_ICON = 'size-3.5'

const ServiceIcon = ({ kind }: { kind: ServiceKind }) => {
  switch (kind) {
    case 'training':
      return (
        <IconPlaceholder
          lucide='ZapIcon'
          tabler='IconBolt'
          hugeicons='FlashIcon'
          phosphor='LightningIcon'
          remixicon='RiFlashlightLine'
          aria-hidden
          className={SERVICE_ICON}
          strokeWidth={2.2}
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
          className={SERVICE_ICON}
          strokeWidth={2.2}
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
          className={SERVICE_ICON}
          strokeWidth={2.2}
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
          className={SERVICE_ICON}
          strokeWidth={2.2}
        />
      )
  }
}

const Hero = ({ heroData }: { heroData: HeroDataType }) => {
  const sectionRef = useRef<HTMLElement>(null)
  const labelsRef = useRef<(HTMLElement | null)[]>([])

  const [isIntroOver, setIsIntroOver] = useState(false)
  const [isSkipped, setIsSkipped] = useState(false)
  const [isCopyDue, setIsCopyDue] = useState(false)

  const { resolvedTheme } = useTheme()

  const isReducedMotion = useReducedMotion()
  const isActive = useActive(sectionRef)

  const playsIntro = !isReducedMotion
  const isCopyShown = isCopyDue || isSkipped

  // The opening plays on every load; with reduced motion everything stands at once
  useEffect(() => {
    if (isReducedMotion) {
      setIsIntroOver(true)
      setIsCopyDue(true)

      return
    }

    const introTimer = setTimeout(() => setIsIntroOver(true), INTRO_MS)
    const copyTimer = setTimeout(() => setIsCopyDue(true), COPY_MS)

    return () => {
      clearTimeout(introTimer)
      clearTimeout(copyTimer)
    }
  }, [isReducedMotion])

  const reveal = (delay: number, hidden: Record<string, number | string>, shown: Record<string, number | string>) => ({
    initial: hidden,
    animate: isCopyShown ? shown : hidden,
    transition: { duration: 0.7, delay: isCopyShown ? delay : 0, ease: EASE }
  })

  const enter = (delay: number) => reveal(delay, { opacity: 0, y: 14 }, { opacity: 1, y: 0 })

  const lineRise = (delay: number) => reveal(delay, { y: '105%' }, { y: '0%' })

  // Opens a label's card below it when the panel's top edge or the sticky bar would cut it above
  const placeDetail = (label: HTMLElement) => {
    const card = label.querySelector<HTMLElement>('[data-cr-detail]')
    const section = sectionRef.current

    if (!card || !section) return

    const navbar = section.closest('[data-cr-root]')?.querySelector('header')
    const ceiling = Math.max(section.getBoundingClientRect().top, navbar?.getBoundingClientRect().bottom ?? 0)
    const room = label.getBoundingClientRect().top - ceiling

    label.dataset.below = String(room < card.offsetHeight + 16)
  }

  const handleSkip = () => {
    if (!isIntroOver && !isSkipped) setIsSkipped(true)
  }

  return (
    <div>
      <section
        ref={sectionRef}
        data-active={isActive}
        aria-labelledby='cr-headline'
        onClick={handleSkip}
        className='relative isolate -mt-(--cr-nav-space) flex min-h-dvh flex-col overflow-hidden bg-(--cr-panel) pt-(--cr-nav-space) lg:min-h-[max(calc(640px+var(--cr-nav-space)),100dvh)]'
      >
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          aria-hidden
          className='absolute inset-0 -z-10'
        >
          <HubScene
            isActive={isActive}
            reduceMotion={isReducedMotion}
            intro={playsIntro}
            skipIntro={isSkipped}
            labelsRef={labelsRef}
            theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
          />
        </m.div>
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, ease: EASE }}
          aria-hidden
          className={cn(SCRIM, 'pointer-events-none absolute inset-0 -z-10')}
        />

        {/* The scene pins each label just above its hardware and fades it in once the build stands */}
        <ul
          aria-label={heroData.servicesLabel}
          className='pointer-events-none absolute inset-0 hidden min-[90rem]:block'
        >
          {SERVICES.map((service, index) => (
            <li
              key={service.kind}
              ref={label => {
                labelsRef.current[index] = label
              }}
              className='absolute top-0 left-0 flex flex-col items-center pb-[18px] opacity-0 transition-opacity duration-500 has-focus-visible:z-1 has-[:hover]:z-1'
            >
              <div
                tabIndex={0}
                onPointerEnter={event => placeDetail(event.currentTarget)}
                onFocus={event => placeDetail(event.currentTarget)}
                className='group pointer-events-auto relative rounded-[14px] outline-none focus-visible:ring-2 focus-visible:ring-[#3f63f0]/50'
              >
                <span
                  className={cn(
                    STAGE_CARD,
                    'after:border-border after:bg-card relative flex cursor-default items-center gap-2 py-1.5 pr-3.5 pl-1.5 whitespace-nowrap after:absolute after:top-full after:left-1/2 after:-mt-1.5 after:size-3 after:-translate-x-1/2 after:rotate-45 after:rounded-br-[3px] after:border-r after:border-b'
                  )}
                >
                  <span className='grid size-7 place-items-center rounded-[9px] bg-[linear-gradient(140deg,#1f45e6_0%,#3f63f0_50%,#6f9bff_100%)] text-white shadow-[0_4px_10px_-4px_rgb(31_69_230/0.6)]'>
                    <ServiceIcon kind={service.kind} />
                  </span>
                  <span className='text-foreground text-[0.8rem] font-semibold'>{service.title}</span>
                </span>

                <div
                  data-cr-detail
                  className={cn(
                    STAGE_CARD,
                    'pointer-events-none absolute bottom-[calc(100%+0.5rem)] left-1/2 w-60 origin-bottom -translate-x-1/2 translate-y-[6px] scale-[0.97] p-3.5 opacity-0 [transition:opacity_0.2s_cubic-bezier(0.23,1,0.32,1),translate_0.25s_cubic-bezier(0.23,1,0.32,1),scale_0.25s_cubic-bezier(0.23,1,0.32,1)] group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:scale-100 group-focus-visible:opacity-100 group-data-[below=true]:top-[calc(100%+0.75rem)] group-data-[below=true]:bottom-auto group-data-[below=true]:origin-top group-data-[below=true]:-translate-y-[6px] group-data-[below=true]:group-hover:translate-y-0 group-data-[below=true]:group-focus-visible:translate-y-0'
                  )}
                >
                  <p className='text-foreground text-[0.85rem] font-semibold'>{service.title}</p>
                  <p className='text-muted-foreground text-[0.75rem]'>{service.detail}</p>
                  <dl className='border-border mt-3 space-y-1.5 border-t pt-3'>
                    {service.specs.map(([term, value]) => (
                      <div key={term} className='flex items-center justify-between gap-3 text-[0.72rem]'>
                        <dt className='text-muted-foreground'>{term}</dt>
                        <dd className={cn(MONO, 'text-foreground font-medium')}>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className='grid flex-1 items-center gap-6 px-5 pt-12 pb-10 sm:px-8 sm:pt-16 lg:pr-14 lg:pl-18 xl:grid-cols-2 xl:py-10'>
          <div className='max-w-[34rem]'>
            <Badge
              render={<m.p {...enter(0)} />}
              className='border-border text-muted-foreground bg-card h-auto gap-2 overflow-visible rounded-full border px-3 py-1.5 text-[0.75rem] leading-[1.5] font-medium'
            >
              <span aria-hidden className='size-1.5 rounded-full bg-(--cr-green)' />
              {heroData.eyebrow}
            </Badge>

            <h1
              id='cr-headline'
              className={cn(
                DISPLAY,
                'mt-6 text-[clamp(2.5rem,0.9rem+4.2vw,4.6rem)] leading-[0.98] font-semibold tracking-[-0.04em]'
              )}
            >
              {heroData.headline.map((line, lineIndex) => (
                <span key={line} className='block overflow-hidden pb-[0.08em]'>
                  <m.span {...lineRise(0.1 + lineIndex * 0.1)} className='block'>
                    {line}
                  </m.span>
                </span>
              ))}
            </h1>

            <m.p
              {...enter(0.3)}
              className='text-muted-foreground mt-5 max-w-xl text-[1rem] leading-relaxed sm:text-[1.06rem]'
            >
              {heroData.body}
            </m.p>

            <m.div {...enter(0.4)} className='mt-8 flex flex-wrap items-center gap-3'>
              <Button
                variant='ghost'
                size='sm'
                nativeButton={false}
                render={<a href={heroData.primary.href} />}
                className={buttonClass(
                  'bg-primary group inline-flex min-h-12 items-center gap-2.5 rounded-[14px] px-6 text-[0.95rem] font-medium text-white shadow-[0_10px_24px_-12px_rgb(37_99_235/0.7)] transition-[background-color,transform] duration-200 hover:bg-(--cr-accent-deep) active:scale-[0.97]'
                )}
              >
                {heroData.primary.label}
                <ArrowIcon
                  className={cn(EASE_OUT, 'size-4 transition-transform duration-300 group-hover:translate-x-0.5')}
                />
              </Button>
              <Button
                variant='ghost'
                size='sm'
                nativeButton={false}
                render={<a href={heroData.secondary.href} />}
                className={buttonClass(
                  'border-border text-primary bg-card hover:bg-muted inline-flex min-h-12 items-center rounded-[14px] border px-6 text-[0.95rem] font-medium shadow-[0_8px_20px_-14px_rgb(13_18_32/0.4)] transition-colors duration-200'
                )}
              >
                {heroData.secondary.label}
              </Button>
            </m.div>
          </div>

          {/* Room for the hub the scene frames here */}
          <div
            aria-hidden
            className='mx-auto aspect-square w-full max-w-[34rem] xl:aspect-auto xl:h-full xl:min-h-[34rem] xl:max-w-none'
          />
        </div>
      </section>
    </div>
  )
}

const HeroSection = ({ navigationData, heroData }: { navigationData: NavigationType; heroData: HeroDataType }) => (
  <LazyMotion features={domAnimation} strict>
    <MotionConfig reducedMotion='user'>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-78-fallback-faces' precedence='default'>
        {FALLBACK_FACES}
      </style>
      <div
        data-cr-root
        className={cn(
          SANS,
          'bg-background text-foreground relative min-h-dvh overflow-x-clip leading-[1.5] antialiased [--cr-nav-space:76px] [text-rendering:auto]'
        )}
      >
        <Header navigationData={navigationData} />
        <Hero heroData={heroData} />
      </div>
    </MotionConfig>
  </LazyMotion>
)

export default HeroSection
