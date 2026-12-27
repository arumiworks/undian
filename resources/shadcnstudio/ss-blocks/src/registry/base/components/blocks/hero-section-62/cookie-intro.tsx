'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'

// Third-party Imports
import { animate, motion, useAnimate, useMotionValue, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { Button } from '@/components/ui/button'
import { CruncheryCookie, CruncheryLogo } from '@/components/shadcn-studio/blocks/hero-section-62/illustrations'

// Data Imports
import { BUTTON_BASE, DISPLAY, INTRO, NAV, WALL } from '@/components/shadcn-studio/blocks/hero-section-62/data'
import type { CssVarsType } from '@/components/shadcn-studio/blocks/hero-section-62/data'

type CookieIntroProps = {
  onReveal: () => void
  onDone: () => void
  onSkip: () => void
  navBadgeRef: RefObject<SVGSVGElement | null>
}

type CrumbType = { x: number; y: number; dx: number; dy: number; size: number; spin: number; dark: boolean; at: number }

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647

  return (seed - 1) / 2147483646
}

const BITES: { at: number; circles: [number, number, number][] }[] = [
  {
    at: INTRO.bites[0],
    circles: [
      [182, 128, 28],
      [168, 154, 24],
      [190, 102, 22]
    ]
  },
  {
    at: INTRO.bites[1],
    circles: [
      [148, 22, 28],
      [124, 12, 24],
      [172, 44, 22]
    ]
  },
  {
    at: INTRO.bites[2],
    circles: [
      [18, 106, 30],
      [26, 76, 24],
      [24, 138, 24]
    ]
  }
]

const CRUMBS: CrumbType[] = (() => {
  const rand = seeded(7)
  const list: CrumbType[] = []

  for (const bite of BITES) {
    const [bx, by] = bite.circles[0]

    for (let i = 0; i < 4; i++)
      list.push({
        x: bx + (rand() - 0.5) * 30,
        y: by + (rand() - 0.5) * 30,
        dx: (rand() - 0.5) * 70,
        dy: 120 + rand() * 120,
        size: 4 + rand() * 6,
        spin: (rand() - 0.5) * 540,
        dark: rand() < 0.25,
        at: bite.at
      })
  }

  for (let i = 0; i < 12; i++) {
    const angle = rand() * Math.PI * 2
    const reach = 60 + rand() * 140

    list.push({
      x: 100 + (rand() - 0.5) * 70,
      y: 100 + (rand() - 0.5) * 70,
      dx: Math.cos(angle) * reach,
      dy: Math.sin(angle) * reach * 0.6 + 160 + rand() * 120,
      size: 4 + rand() * 9,
      spin: (rand() - 0.5) * 720,
      dark: rand() < 0.3,
      at: INTRO.crumble
    })
  }

  return list
})()

const crumbVars = (crumb: CrumbType): CssVarsType => ({
  '--crumb-x': `${crumb.x / 2}%`,
  '--crumb-y': `${crumb.y / 2}%`,
  '--crumb-size': `${crumb.size}px`
})

const hole = ([cx, cy, r]: [number, number, number], grow: number) =>
  `radial-gradient(circle at ${cx / 2}% ${cy / 2}%, transparent ${(r / 2) * grow}cqw, #000 calc(${(r / 2) * grow}cqw + 0.5px))`

const useBiteMask = (bites: MotionValue<number>[]) =>
  useTransform(bites, grows =>
    BITES.flatMap((bite, i) => bite.circles.map(circle => hole(circle, (grows as number[])[i]))).join(', ')
  )

const CookieIntro = ({ onReveal, onDone, onSkip, navBadgeRef }: CookieIntroProps) => {
  const [started, setStarted] = useState(false)
  const bite1 = useMotionValue(0)
  const bite2 = useMotionValue(0)
  const bite3 = useMotionValue(0)
  const mask = useBiteMask([bite1, bite2, bite3])
  const [logoRef, animateLogo] = useAnimate<HTMLDivElement>()
  const badgeRef = useRef<SVGSVGElement>(null)
  const span = INTRO.crumble + 0.26
  const chomp = INTRO.bites[2] + 0.18

  useEffect(() => {
    const overflow = document.body.style.overflow

    const begin = window.setTimeout(() => setStarted(true), 0)

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onSkip()
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)

    return () => {
      window.clearTimeout(begin)
      window.removeEventListener('keydown', handleKey)
      document.body.style.overflow = overflow
    }
  }, [onSkip])
  useEffect(() => {
    if (!started) return

    const bites = [bite1, bite2, bite3].map((value, i) =>
      animate(value, 1, { delay: INTRO.bites[i], duration: INTRO.biteDuration, ease: [0.3, 0.7, 0.4, 1] })
    )

    const handOver = () => {
      onReveal()

      const group = logoRef.current
      const from = badgeRef.current?.getBoundingClientRect()
      const to = navBadgeRef.current?.getBoundingClientRect()

      if (!group || !from || !to || !from.width) return

      const box = group.getBoundingClientRect()

      group.style.transformOrigin = `${from.left - box.left}px ${from.top - box.top}px`
      animateLogo(
        group,
        { x: to.left - from.left, y: to.top - from.top, scale: to.width / from.width },
        { duration: INTRO.exitDuration, ease: [0.65, 0, 0.35, 1] }
      )
    }

    const reveal = window.setTimeout(handOver, INTRO.exit * 1000)
    const done = window.setTimeout(onDone, (INTRO.exit + INTRO.exitDuration) * 1000)

    return () => {
      bites.forEach(control => control.stop())
      window.clearTimeout(reveal)
      window.clearTimeout(done)
    }
  }, [started, bite1, bite2, bite3, onReveal, onDone, animateLogo, logoRef, navBadgeRef])

  return (
    <div data-cr-intro='' className='fixed inset-0 z-[70] flex items-center justify-center overflow-hidden'>
      <motion.div
        aria-hidden
        initial={{ opacity: 1 }}
        animate={started ? { opacity: 0 } : { opacity: 1 }}
        transition={{
          delay: INTRO.exit + INTRO.exitDuration * 0.75,
          duration: INTRO.exitDuration * 0.25,
          ease: [0.4, 0, 0.2, 1]
        }}
        className={cn(WALL, 'absolute inset-0')}
      />

      <div className='[container-type:size] relative size-[min(72vw,440px)]'>
        <motion.div
          initial={{ opacity: 0, transform: 'scale(0.6) rotate(-14deg)' }}
          animate={
            started
              ? {
                  opacity: [0, 1, 1, 0],
                  transform: [
                    'scale(0.6) rotate(-14deg)',
                    'scale(1) rotate(0deg)',
                    'scale(1) rotate(0deg)',
                    'scale(0.3) rotate(20deg)'
                  ]
                }
              : { opacity: 0 }
          }
          transition={{ duration: span, times: [0, 0.42 / span, INTRO.crumble / span, 1], ease: 'easeOut' }}
          className='absolute inset-0 drop-shadow-[0_24px_24px_rgb(90_50_15/0.25)]'
        >
          <motion.div
            animate={
              started
                ? {
                    transform: [
                      'scale(1)',
                      'scale(0.96)',
                      'scale(1)',
                      'scale(0.96)',
                      'scale(1)',
                      'scale(0.96)',
                      'scale(1)'
                    ]
                  }
                : undefined
            }
            transition={{
              duration: chomp,
              times: [
                0,
                INTRO.bites[0] / chomp,
                (INTRO.bites[0] + 0.13) / chomp,
                INTRO.bites[1] / chomp,
                (INTRO.bites[1] + 0.13) / chomp,
                INTRO.bites[2] / chomp,
                1
              ]
            }}
            style={{ maskImage: mask, WebkitMaskImage: mask }}
            className='size-full [mask-composite:intersect] [mask-repeat:no-repeat] [-webkit-mask-composite:source-in] [-webkit-mask-repeat:no-repeat]'
          >
            <CruncheryCookie className='size-full' />
          </motion.div>
        </motion.div>

        {started && (
          <>
            {CRUMBS.map((crumb, index) => (
              <motion.span
                key={index}
                aria-hidden
                initial={{ opacity: 0, transform: 'translate(0px, 0px) rotate(0deg)' }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  transform: `translate(${crumb.dx}px, ${crumb.dy}px) rotate(${crumb.spin}deg)`
                }}
                transition={{
                  delay: crumb.at,
                  duration: INTRO.crumbFall,
                  ease: [0.3, 0, 0.8, 0.6],
                  opacity: { delay: crumb.at, duration: INTRO.crumbFall, times: [0, 0.05, 0.7, 1] }
                }}
                style={crumbVars(crumb)}
                className={cn(
                  'absolute top-(--crumb-y) left-(--crumb-x) size-(--crumb-size)',
                  crumb.dark ? 'rounded-[40%_60%_55%_45%] bg-[#4a2716]' : 'rounded-[45%_55%_40%_60%] bg-[#d39a52]'
                )}
              />
            ))}

            <div className='absolute inset-0 flex items-center justify-center'>
              <div
                ref={logoRef}
                className={cn(
                  DISPLAY,
                  'flex items-center gap-[0.357em] text-[clamp(2.75rem,8vw,4.75rem)] leading-none tracking-[-0.01em] text-(color:--cr-on-wall) uppercase'
                )}
              >
                <motion.span
                  aria-hidden
                  initial={{ opacity: 0, transform: 'translateX(-280px) rotate(-360deg)' }}
                  animate={{ opacity: 1, transform: 'translateX(0px) rotate(0deg)' }}
                  transition={{ delay: INTRO.logo, duration: 0.45, ease: 'easeOut' }}
                  className='block size-[1.4286em] shrink-0'
                >
                  <CruncheryLogo ref={badgeRef} className='size-full' />
                </motion.span>
                <motion.span
                  initial={{ opacity: 0, transform: 'translateY(12px) scale(0.8)' }}
                  animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
                  transition={{ delay: INTRO.logo + 0.18, duration: 0.36, ease: 'easeOut' }}
                  className='block'
                >
                  {NAV.logo}
                </motion.span>
              </div>
            </div>
          </>
        )}
      </div>

      <Button
        type='button'
        variant='ghost'
        render={
          <motion.button
            animate={started ? { opacity: 0 } : { opacity: 1 }}
            transition={{ delay: INTRO.exit, duration: 0.3 }}
          />
        }
        onClick={onSkip}
        className={cn(
          BUTTON_BASE,
          'focus-visible:outline-primary absolute right-5 bottom-5 min-h-11 rounded-[12px] bg-transparent px-4! text-sm font-semibold tracking-wide text-(color:--cr-on-wall)/60 uppercase hover:bg-transparent hover:text-(color:--cr-on-wall) focus-visible:outline-offset-0',
          'leading-[1.5]'
        )}
      >
        Skip intro
      </Button>
    </div>
  )
}

export default CookieIntro
