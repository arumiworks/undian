'use client'

import { useEffect, useRef, useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

import AiScene from '@/components/shadcn-studio/blocks/hero-section-76/ai-scene'
import {
  FONTS_URL,
  PROOF_FACES,
  buttonClass,
  useActive,
  useReducedMotion
} from '@/components/shadcn-studio/blocks/hero-section-76/data'
import Header from '@/components/shadcn-studio/blocks/hero-section-76/header'
import type { NavigationType } from '@/components/shadcn-studio/blocks/hero-section-76/header'
import { FundraIcon } from '@/components/shadcn-studio/blocks/hero-section-76/icons'
import { STYLES } from '@/components/shadcn-studio/blocks/hero-section-76/styles'

export type HeroDataType = {
  eyebrow: string
  liveLabel: string

  // Set in exactly three lines: the start, the middle with the focus-framed accent, then the end
  headlineStart: string
  headlineMiddle: string
  headlineAccent: string
  headlineFocus: string
  headlineEnd: string
  body: string
  primary: { label: string; href: string }
  secondary: { label: string; href: string }
  skills: string[]
  proof: { count: string; rating: string; more: string }
  introTitle: { lineStart: string; lineEnd: string; introducing: string }
}

const WAVE_COUNT = 4
const WAVE_SECONDS = 8

// ms after load: the phone starts to stand up, then it is upright and the hero appears
const STAND_AT = 700
const READY_AT = 2600

const Hero = ({ heroData }: { heroData: HeroDataType }) => {
  const [stage, setStage] = useState<0 | 1 | 2>(0)

  const areaRef = useRef<HTMLDivElement>(null)

  const isActive = useActive(areaRef)
  const isReducedMotion = useReducedMotion()

  useEffect(() => {
    if (isReducedMotion) return

    const stand = setTimeout(() => setStage(1), STAND_AT)
    const ready = setTimeout(() => setStage(2), READY_AT)

    return () => {
      clearTimeout(stand)
      clearTimeout(ready)
    }
  }, [isReducedMotion])

  const shownStage = isReducedMotion ? 2 : stage

  return (
    <section aria-labelledby='fd-title' className='fd-panel relative overflow-hidden'>
      <div className='fd-frame relative pb-3.5'>
        <div ref={areaRef} data-active={isActive} data-stage={shownStage} className='fd-area relative overflow-hidden'>
          <div aria-hidden className='fd-waves pointer-events-none absolute inset-0 overflow-hidden'>
            {Array.from({ length: WAVE_COUNT }, (_, index) => (
              <span
                key={index}
                className='fd-wave absolute top-[58%] left-1/2 rounded-full'
                style={{
                  animationDuration: `${WAVE_SECONDS}s`,
                  animationDelay: `${(-index * WAVE_SECONDS) / WAVE_COUNT}s`
                }}
              />
            ))}
          </div>

          <div
            aria-hidden={shownStage > 1}
            className='fd-intro pointer-events-none absolute inset-x-0 top-[4%] z-20 flex flex-col items-center px-5 text-center'
          >
            <p className='fd-intro-title'>
              <span className='block'>{heroData.introTitle.lineStart}</span>
              <span className='fd-intro-accent block'>{heroData.introTitle.lineEnd}</span>
            </p>
            <p className='mt-5 text-[1.05rem] font-semibold text-(--fd-soft) lg:text-[1.15rem]'>
              {heroData.introTitle.introducing}
            </p>
          </div>

          <div className='fd-container relative h-full'>
            <div className='relative flex h-full flex-col items-center gap-10 pt-10 pb-10 lg:block lg:p-0'>
              <div className='fd-side fd-side-left flex flex-col items-center text-center text-(--fd-ink) lg:absolute lg:top-[12%] lg:left-0 lg:items-start lg:text-left'>
                <Badge className='fd-enter fd-eyebrow h-auto gap-2 overflow-visible rounded-full border-0 py-1 pr-3 pl-1 text-[0.8rem] leading-[1.5] font-bold [--fd-enter-delay:0.05s]'>
                  <span className='fd-live-badge rounded-full px-2 py-0.5 text-[0.68rem] font-extrabold tracking-[0.06em] uppercase'>
                    {heroData.liveLabel}
                  </span>
                  {heroData.eyebrow}
                </Badge>

                <h1 id='fd-title' className='fd-headline mt-5'>
                  <span className='fd-enter block pb-[0.06em] whitespace-nowrap [--fd-enter-delay:0.15s]'>
                    {heroData.headlineStart}
                  </span>
                  <span className='fd-enter block pb-[0.08em] whitespace-nowrap [--fd-enter-delay:0.27s]'>
                    {heroData.headlineMiddle}{' '}
                    <span className='fd-focus'>
                      <span className='fd-accent-word'>{heroData.headlineAccent}</span>{' '}
                      <span className='fd-focus-text'>{heroData.headlineFocus}</span>
                      <span aria-hidden className='fd-focus-corner fd-focus-tl' />
                      <span aria-hidden className='fd-focus-corner fd-focus-tr' />
                      <span aria-hidden className='fd-focus-corner fd-focus-bl' />
                      <span aria-hidden className='fd-focus-corner fd-focus-br' />
                    </span>
                  </span>
                  <span className='fd-enter fd-headline-light block pb-[0.08em] whitespace-nowrap [--fd-enter-delay:0.39s]'>
                    {heroData.headlineEnd}
                  </span>
                </h1>

                <div className='fd-enter mt-7 flex items-center gap-3.5 [--fd-enter-delay:0.4s]'>
                  <span className='flex -space-x-2.5'>
                    {PROOF_FACES.map(person => (
                      <img
                        key={person.name}
                        src={person.image}
                        alt=''
                        width={40}
                        height={40}
                        className='fd-avatar-face size-10 shrink-0 rounded-full object-cover'
                      />
                    ))}
                    <span
                      aria-hidden
                      className='fd-avatar-more flex size-10 shrink-0 items-center justify-center rounded-full text-[0.66rem] font-extrabold'
                    >
                      {heroData.proof.more}
                    </span>
                  </span>
                  <span className='text-left'>
                    <span className='block text-[1.05rem] leading-tight font-extrabold text-(--fd-ink)'>
                      {heroData.proof.count}
                    </span>
                    <span className='flex items-center gap-1 text-[0.78rem] font-semibold text-(--fd-grey)'>
                      <FundraIcon name='star' className='size-3.5 fill-[#f5b400] text-[#f5b400]' />
                      {heroData.proof.rating}
                    </span>
                  </span>
                </div>
              </div>

              {/* On wide screens the scene places itself: the phone large and centred, running off the panel's foot */}
              <div className='lg:contents'>
                <AiScene stage={shownStage} />
              </div>

              <div className='fd-side fd-side-right flex flex-col items-center text-center lg:absolute lg:right-0 lg:bottom-[11%] lg:items-start lg:text-left'>
                <p className='fd-enter fd-body max-w-[26rem] text-[1.02rem] leading-[1.6] text-(--fd-soft) [--fd-enter-delay:0.5s] lg:text-[1.08rem]'>
                  {heroData.body}
                </p>

                <div className='fd-enter mt-6 flex flex-wrap items-center justify-center gap-2.5 [--fd-enter-delay:0.6s] lg:justify-start'>
                  <Button
                    variant='ghost'
                    size='sm'
                    nativeButton={false}
                    render={<a href={heroData.primary.href} />}
                    className={buttonClass(
                      'fd-primary group inline-flex min-h-[52px] items-center gap-3 rounded-full py-1.5 pr-1.5 pl-6 text-[0.98rem] font-bold whitespace-nowrap'
                    )}
                  >
                    {heroData.primary.label}
                    <span className='fd-primary-badge relative flex size-10 items-center justify-center overflow-hidden rounded-full'>
                      <FundraIcon name='arrow-right' className='fd-arrow-out size-[18px]' strokeWidth={2.4} />
                      <FundraIcon name='arrow-right' className='fd-arrow-in absolute size-[18px]' strokeWidth={2.4} />
                    </span>
                  </Button>
                  <Button
                    variant='ghost'
                    size='sm'
                    nativeButton={false}
                    render={<a href={heroData.secondary.href} />}
                    className={buttonClass(
                      'fd-outline-button inline-flex min-h-[52px] items-center rounded-full px-6 text-[0.98rem] font-semibold whitespace-nowrap text-(--fd-ink)'
                    )}
                  >
                    {heroData.secondary.label}
                  </Button>
                </div>

                <ul className='fd-enter mt-6 flex flex-wrap justify-center gap-x-4 gap-y-2 [--fd-enter-delay:0.7s] lg:justify-start'>
                  {heroData.skills.map(skill => (
                    <li
                      key={skill}
                      className='inline-flex items-center gap-1.5 text-[0.84rem] font-semibold text-(--fd-soft)'
                    >
                      <span className='fd-skill-tick flex size-[18px] items-center justify-center rounded-full'>
                        <FundraIcon name='check' className='size-3' strokeWidth={3} />
                      </span>
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

const HeroSection = ({ navigationData, heroData }: { navigationData: NavigationType; heroData: HeroDataType }) => {
  return (
    <>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-76-styles' precedence='default'>
        {STYLES}
      </style>
      <div data-fd-root className='fd-root relative min-h-dvh overflow-x-clip antialiased [text-rendering:auto]'>
        <Header navigationData={navigationData} />
        <Hero heroData={heroData} />
      </div>
    </>
  )
}

export default HeroSection
