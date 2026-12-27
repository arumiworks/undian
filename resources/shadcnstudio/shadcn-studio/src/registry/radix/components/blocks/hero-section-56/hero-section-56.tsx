'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

// Third-party Imports
import { animate, motion, useMotionValue, useTransform } from 'motion/react'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

// Component Imports
import PathstudioStar from '@/assets/svg/pathstudio-star'
import { Rating } from '@/registry/radix/ui/rating'
import TransformationArt from '@/registry/radix/components/blocks/hero-section-56/artwork'
import { HeroCopy, PathProvider, usePath, useReady } from '@/registry/radix/components/blocks/hero-section-56/path'
import type { CopyType, FieldCopyType, PathsType } from '@/registry/radix/components/blocks/hero-section-56/path'
import HeroIntro from '@/registry/radix/components/blocks/hero-section-56/splash'
import type { SplashType } from '@/registry/radix/components/blocks/hero-section-56/splash'

export type TrustType = {
  label: string[]
  steps: { number: string; text: string }[]
  rating: { score: string; stars: number; label: string[] }
}

export type HeroContentType = {
  brandName: string
  copy: CopyType
  paths: PathsType
  fieldCopy: FieldCopyType
  trust: TrustType
  splash: SplashType
}

type BloomType = { column: number; row: number; startedAt: number; lifetime: number; peak: number }

// Loaded with a <link> React hoists into <head>: a CSS @import in globals.css would land after Tailwind's expanded
// rules, where @import is invalid
const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Imbue:opsz,wght@10..100,800&family=Inter:wght@400;500&family=Newsreader:opsz,wght@6..72,400..500&display=swap'

// Times New Roman and Arial resized to Newsreader's, Imbue's and Inter's metrics, so text keeps its size and wrapping
// when the real fonts swap in. A <style> rather than registry CSS, which can't hold several @font-face rules
const FALLBACK_FACES = `
@font-face { font-family: 'Ps Serif Fallback'; src: local('Times New Roman'); font-weight: 400 500; size-adjust: 111.12%; ascent-override: 66.59%; descent-override: 23.4%; line-gap-override: 0%; }
@font-face { font-family: 'Ps Display Fallback'; src: local('Times New Roman Bold'), local('TimesNewRomanPS-BoldMT'); font-weight: 800; size-adjust: 56.23%; ascent-override: 168.96%; descent-override: 44.46%; line-gap-override: 0%; }
@font-face { font-family: 'Ps Sans Fallback'; src: local('Arial'); font-weight: 400 500; size-adjust: 97.47%; ascent-override: 99.51%; descent-override: 24.62%; line-gap-override: 0%; }
`

// The worn-print and watery-forest textures are data-URI images, which survive only as CSS rules, not as utility classes
const KEYFRAMES = `
@keyframes ps-fade{from{opacity:0}}
@keyframes ps-star-in{from{opacity:.15;transform:scale(.6)}}
@keyframes ps-mark-draw{from{stroke-dashoffset:40}to{stroke-dashoffset:0}}
@keyframes ps-arrow-through{45%{translate:140% 0}46%{translate:-140% 0}}
.ps-ink-worn{color:transparent;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='s'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .8 0 0 0 0 .79 0 0 0 0 .77 -2 0 0 0 .78'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23s)'/%3E%3C/svg%3E"),url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='480'%3E%3Cfilter id='b'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.022' numOctaves='5' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .3 0 0 0 0 .3 0 0 0 0 .29 3.2 0 0 0 -1.5'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23b)'/%3E%3C/svg%3E"),linear-gradient(90deg,var(--ps-worn-a),var(--ps-worn-b) 48%,var(--ps-worn-c));background-size:220px 220px,480px 480px,100% 100%;-webkit-background-clip:text;background-clip:text}
.ps-pen{cursor:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Ccircle cx='10' cy='10' r='5' fill='%2323372b'/%3E%3Ccircle cx='10' cy='10' r='8.5' fill='none' stroke='%2323372b' stroke-opacity='.35'/%3E%3C/svg%3E") 10 10,crosshair}
.dark .ps-pen{cursor:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Ccircle cx='10' cy='10' r='5' fill='%23a9cdb7'/%3E%3Ccircle cx='10' cy='10' r='8.5' fill='none' stroke='%23a9cdb7' stroke-opacity='.35'/%3E%3C/svg%3E") 10 10,crosshair}
.ps-ink-forest{color:transparent;background-color:var(--ps-clarity);background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='640'%3E%3Cfilter id='m'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.012' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .3 0 0 0 0 .4 0 0 0 0 .32 1.7 0 0 0 -.92'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23m)'/%3E%3C/svg%3E"),url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='520' height='520'%3E%3Cfilter id='d'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.02' numOctaves='3' seed='7' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .06 0 0 0 0 .13 0 0 0 0 .09 2.2 0 0 0 -1.05'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23d)'/%3E%3C/svg%3E");background-size:640px 640px,520px 520px;-webkit-background-clip:text;background-clip:text}
`

const EASE = [0.22, 1, 0.36, 1] as const

// The stars fill in one after another; the base delay is set per round, so hovering the rating replays them at once
const STARS_IN =
  '[&>*]:animate-[ps-star-in_450ms_cubic-bezier(0.22,1,0.36,1)_var(--ps-star-delay)_both] motion-reduce:[&>*]:animate-none [&>:nth-child(1)]:[--ps-star-delay:var(--ps-star-base)] [&>:nth-child(2)]:[--ps-star-delay:calc(var(--ps-star-base)+0.08s)] [&>:nth-child(3)]:[--ps-star-delay:calc(var(--ps-star-base)+0.16s)] [&>:nth-child(4)]:[--ps-star-delay:calc(var(--ps-star-base)+0.24s)] [&>:nth-child(5)]:[--ps-star-delay:calc(var(--ps-star-base)+0.32s)]'

const STARS_HIDDEN = '[&>*]:opacity-15 [&>*]:scale-60'

const STRIKE_EASE = [0.7, 0, 0.2, 1] as const

const SERIF = 'font-[family-name:"Newsreader","Ps_Serif_Fallback",ui-serif,Georgia,serif]'

const CAPS =
  'font-[family-name:"Inter","Ps_Sans_Fallback",ui-sans-serif,system-ui,sans-serif] font-medium tracking-[0.24em] uppercase'

const WRAP = 'mx-auto w-[min(100%_-_2*var(--ps-gutter),1280px)]'

const GRID = { cell: 44, strength: 0.045 }

const GRID_GLOW = {
  fallbackColor: 'rgb(196 218 202)',
  everyMs: 170,
  maxLit: 8,
  duration: [1.4, 3] as const,
  strength: [0.45, 0.9] as const
}

const STRIP_START = 1.9

// Everything with words in it: no box lights behind these, so the text always sits on quiet paper
const TEXT_AREAS = '[data-ps-copy] > *, [data-ps-text]'

// Keeps the grid whole and lights its boxes in a pale brand green; the cell is fitted so whole rows end on the strip's line
const GridGlow = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    const context = canvas?.getContext('2d')

    if (!canvas || !host || !context) return

    const isStill = globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches
    const blooms: BloomType[] = []
    const between = (range: readonly [number, number]) => range[0] + Math.random() * (range[1] - range[0])
    let frame = 0
    let lastSpawn = 0
    let isVisible = true

    // Text boxes are measured on layout changes and read from here in the frame loop; while the entrance still moves the copy they are read live
    let boxes: { left: number; top: number; right: number; bottom: number }[] | null = null
    const settleAt = performance.now() + 3000

    const invalidate = () => {
      boxes = null
    }

    const measureBoxes = () => {
      const origin = canvas.getBoundingClientRect()

      return [...host.querySelectorAll<HTMLElement>(TEXT_AREAS)].map(element => {
        const box = element.getBoundingClientRect()

        return {
          left: box.left - origin.left,
          top: box.top - origin.top,
          right: box.right - origin.left,
          bottom: box.bottom - origin.top
        }
      })
    }

    // The glow colour is a token, so it follows the theme; re-read whenever the document's class or style changes
    let glow: string = GRID_GLOW.fallbackColor

    const readGlow = () => {
      glow = getComputedStyle(host).getPropertyValue('--ps-glow').trim() || GRID_GLOW.fallbackColor
    }

    readGlow()

    const themeObserver = new MutationObserver(readGlow)

    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] })

    let isBlank = true
    let size = { width: 0, height: 0, cell: GRID.cell, offsetX: 0, columns: 0, rows: 0 }

    const resize = () => {
      const ratio = Math.min(globalThis.devicePixelRatio || 1, 2)
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      const strip = host.querySelector<HTMLElement>('[data-ps-strip]')
      const area = strip ? strip.offsetTop : height
      const rows = Math.max(1, Math.round(area / GRID.cell))
      const cell = area / rows
      const offsetX = ((width / 2 - cell / 2) % cell) - cell

      host.style.setProperty('--ps-grid-cell', `${cell}px`)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      size = { width, height, cell, offsetX, columns: Math.ceil((width - offsetX) / cell), rows }
    }

    const strength = (bloom: BloomType, age: number) => {
      const t = Math.min(1, Math.max(0, age / bloom.lifetime))

      return bloom.peak * Math.sin(Math.PI * t) ** 1.2
    }

    const draw = (now: number) => {
      frame = 0

      if (!isVisible) return

      if (now - lastSpawn > GRID_GLOW.everyMs && blooms.length < GRID_GLOW.maxLit) {
        lastSpawn = now

        let textBoxes

        if (now < settleAt) {
          textBoxes = measureBoxes()
        } else {
          boxes ??= measureBoxes()
          textBoxes = boxes
        }

        const isClear = (column: number, row: number) => {
          const left = size.offsetX + column * size.cell
          const top = row * size.cell

          return textBoxes.every(
            box =>
              left + size.cell < box.left - 6 ||
              left > box.right + 6 ||
              top + size.cell < box.top - 6 ||
              top > box.bottom + 6
          )
        }

        let column = -1
        let row = -1

        for (let tries = 0; tries < 30; tries++) {
          const nextColumn = 1 + Math.floor(Math.random() * Math.max(1, size.columns - 2))
          const nextRow = Math.floor(Math.random() * size.rows)

          if (
            isClear(nextColumn, nextRow) &&
            !blooms.some(bloom => bloom.column === nextColumn && bloom.row === nextRow)
          ) {
            column = nextColumn
            row = nextRow
            break
          }
        }

        if (column >= 0) {
          const peak = between(GRID_GLOW.strength)

          blooms.push({ column, row, startedAt: now, lifetime: between(GRID_GLOW.duration) * 1000, peak })
        }
      }

      if (!blooms.length && isBlank) {
        frame = requestAnimationFrame(draw)

        return
      }

      context.clearRect(0, 0, size.width, size.height)
      context.fillStyle = glow

      for (let index = blooms.length - 1; index >= 0; index--) {
        const bloom = blooms[index]
        const age = now - bloom.startedAt

        if (age > bloom.lifetime) {
          blooms.splice(index, 1)
          continue
        }

        context.globalAlpha = strength(bloom, age)
        context.fillRect(
          size.offsetX + bloom.column * size.cell + 1,
          bloom.row * size.cell + 1,
          size.cell - 1,
          size.cell - 1
        )
      }

      context.globalAlpha = 1
      isBlank = !blooms.length
      frame = requestAnimationFrame(draw)
    }

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      if (isVisible && !frame && !isStill) frame = requestAnimationFrame(draw)
    })

    const resizeObserver = new ResizeObserver(() => {
      invalidate()
      resize()
    })

    const contentObserver = new ResizeObserver(invalidate)
    const observeText = () => host.querySelectorAll<HTMLElement>(TEXT_AREAS).forEach(el => contentObserver.observe(el))

    const mutationObserver = new MutationObserver(() => {
      invalidate()
      observeText()
    })

    observeText()
    mutationObserver.observe(host, { childList: true, subtree: true, characterData: true })
    host.addEventListener('transitionend', invalidate)
    host.addEventListener('animationend', invalidate)
    document.fonts.ready.then(invalidate)
    globalThis.addEventListener('resize', invalidate)

    resize()
    resizeObserver.observe(host)

    if (!isStill) {
      observer.observe(canvas)
      frame = requestAnimationFrame(draw)
    }

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      resizeObserver.disconnect()
      contentObserver.disconnect()
      mutationObserver.disconnect()
      themeObserver.disconnect()
      host.removeEventListener('transitionend', invalidate)
      host.removeEventListener('animationend', invalidate)
      globalThis.removeEventListener('resize', invalidate)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden className='pointer-events-none absolute inset-0 -z-10 size-full' />
}

const TrustStrip = ({ trust }: { trust: TrustType }) => {
  const [starRound, setStarRound] = useState(0)

  const count = useMotionValue(0)
  const shownScore = useTransform(count, value => value.toFixed(1))

  const { field, isGoalChosen } = usePath()
  const ready = useReady()

  // The score split into the number that counts up and what follows it ("4.9" and "/5")
  const [, score, scoreRest] = trust.rating.score.match(/^([\d.]+)(.*)$/) ?? ['', '0', trust.rating.score]

  // Step one is done once a field is written in, step two once a goal is chosen; step three is the call itself
  const done = [Boolean(field), isGoalChosen, false]

  useEffect(() => {
    if (!ready) return

    if (globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const frame = requestAnimationFrame(() => count.set(parseFloat(score)))

      return () => cancelAnimationFrame(frame)
    }

    const counting = animate(count, parseFloat(score), { delay: STRIP_START + 0.45, duration: 1.4, ease: EASE })

    return () => counting.stop()
  }, [score, count, ready])

  return (
    <motion.div
      data-ps-strip
      className='bg-background relative'
      initial={{ opacity: 0 }}
      animate={{ opacity: ready ? 1 : 0 }}
      transition={{ delay: STRIP_START, duration: 0.8, ease: EASE }}
    >
      <motion.span
        aria-hidden
        className='bg-border absolute inset-x-0 top-0 h-px origin-left'
        initial={{ transform: 'scaleX(0)' }}
        animate={{ transform: ready ? 'scaleX(1)' : 'scaleX(0)' }}
        transition={{ delay: STRIP_START, duration: 1.4, ease: EASE }}
      />

      <div
        className={cn(WRAP, 'flex flex-wrap items-center gap-x-10 gap-y-7 py-8 xl:flex-nowrap xl:gap-x-0 xl:py-[30px]')}
      >
        <motion.p
          className={cn(CAPS, 'order-1 shrink-0 text-[10px] leading-[1.7] text-(--ps-dim-soft)')}
          initial={{ clipPath: 'inset(0% 100% 0% 0%)' }}
          animate={{ clipPath: ready ? 'inset(0% 0% 0% 0%)' : 'inset(0% 100% 0% 0%)' }}
          transition={{ delay: STRIP_START + 0.1, duration: 0.9, ease: EASE }}
        >
          {trust.label.map(line => (
            <span key={line} className='block'>
              {line}
            </span>
          ))}
        </motion.p>

        <ol className='order-2 flex w-full flex-col gap-3 sm:order-3 sm:flex-row sm:items-center sm:gap-0 xl:order-2 xl:w-auto xl:flex-1 xl:px-[clamp(16px,3vw,48px)]'>
          {trust.steps.map((step, index) => {
            const isDone = done[index]
            const isNext = !isDone && done.slice(0, index).every(Boolean)

            return (
              <motion.li
                key={step.number}
                className='flex items-center gap-3 sm:flex-1'
                initial={{ opacity: 0, transform: 'translateY(8px)' }}
                animate={
                  ready ? { opacity: 1, transform: 'translateY(0px)' } : { opacity: 0, transform: 'translateY(8px)' }
                }
                transition={{ delay: STRIP_START + 0.25 + index * 0.1, duration: 0.7, ease: EASE }}
              >
                <span
                  className={cn(
                    CAPS,
                    'shrink-0 text-[10.5px] transition-colors duration-500',
                    isDone || isNext ? 'text-primary' : 'text-(--ps-muted)'
                  )}
                >
                  {step.number}
                </span>
                <span
                  className={cn(
                    SERIF,
                    'relative text-[15.5px] whitespace-nowrap transition-colors duration-500',
                    isDone ? 'text-primary' : isNext ? 'text-foreground' : 'text-(--ps-quiet)'
                  )}
                >
                  {step.text}
                  <motion.span
                    aria-hidden
                    className='bg-primary absolute -bottom-1 left-0 h-px w-full origin-left'
                    initial={false}
                    animate={{ transform: isDone ? 'scaleX(1)' : 'scaleX(0)' }}
                    transition={{ duration: 0.6, ease: STRIKE_EASE }}
                  />
                </span>
                {index < trust.steps.length - 1 && (
                  <span aria-hidden className='bg-border mx-4 hidden h-px flex-1 sm:block' />
                )}
              </motion.li>
            )
          })}
        </ol>

        <div
          onPointerEnter={() => setStarRound(current => current + 1)}
          className='relative order-3 flex shrink-0 items-center gap-7 sm:order-2 sm:ml-auto xl:order-3 xl:py-2 xl:pl-[clamp(24px,2.7vw,44px)]'
        >
          <motion.span
            aria-hidden
            className='absolute inset-y-0 left-0 hidden w-px origin-top bg-(--ps-rule-soft) xl:block'
            initial={{ transform: 'scaleY(0)' }}
            animate={{ transform: ready ? 'scaleY(1)' : 'scaleY(0)' }}
            transition={{ delay: STRIP_START + 0.3, duration: 0.8, ease: EASE }}
          />
          <div>
            <p
              className={cn(
                SERIF,
                'text-primary text-[30px] leading-none tabular-nums [font-variation-settings:"opsz"_36]'
              )}
            >
              <span className='sr-only'>{trust.rating.score}</span>
              <span aria-hidden>
                <motion.span>{shownScore}</motion.span>
                {scoreRest}
              </span>
            </p>
            <Rating
              key={starRound}
              readOnly
              icon={<PathstudioStar />}
              value={trust.rating.stars}
              max={trust.rating.stars}
              size={12}
              aria-label={`Rated ${trust.rating.score.replace('/', ' out of ')}`}
              style={{ '--ps-star-base': `${starRound === 0 ? STRIP_START + 0.9 : 0}s` } as CSSProperties}
              className={cn('[&_svg]:text-primary mt-2 gap-[5px]', ready ? STARS_IN : STARS_HIDDEN)}
            />
          </div>
          <p className={cn(CAPS, 'text-[10px] leading-[1.9] tracking-[0.24em] whitespace-nowrap text-(--ps-dim)')}>
            {trust.rating.label.map(line => (
              <span key={line} className='block'>
                {line}
              </span>
            ))}
          </p>
        </div>
      </div>
    </motion.div>
  )
}

const HeroLayout = ({ header, content }: { header: ReactNode; content: HeroContentType }) => {
  const ready = useReady()

  const gridDials = { '--ps-grid-cell': `${GRID.cell}px`, '--ps-grid-strength': GRID.strength } as CSSProperties

  return (
    <section id='top' className='bg-background relative flex min-h-svh flex-col overflow-x-clip'>
      {header}
      <div
        className={cn(
          'relative isolate flex flex-1 flex-col before:absolute before:inset-0 before:-z-10 before:[background-image:linear-gradient(to_right,rgb(var(--ps-grid-line)/var(--ps-grid-strength))_1px,transparent_1px),linear-gradient(to_bottom,rgb(var(--ps-grid-line)/var(--ps-grid-strength))_1px,transparent_1px)] before:[mask-image:var(--ps-grid-fade)] before:[background-size:var(--ps-grid-cell)_var(--ps-grid-cell)] before:[background-position:center_top]',
          ready ? 'before:animate-[ps-fade_1.4s_ease-out_both] motion-reduce:before:animate-none' : 'before:opacity-0'
        )}
        style={gridDials}
      >
        <GridGlow />
        <div
          className={cn(
            WRAP,
            'grid flex-1 content-center gap-y-16 pt-12 pb-14 lg:grid-cols-[minmax(0,46fr)_minmax(0,54fr)] lg:items-center lg:gap-x-[clamp(24px,2.3vw,32px)] lg:py-[clamp(40px,8svh,88px)] xl:grid-cols-[minmax(0,42fr)_minmax(0,58fr)]'
          )}
        >
          <HeroCopy copy={content.copy} />
          <TransformationArt />
        </div>
        <TrustStrip trust={content.trust} />
      </div>
    </section>
  )
}

const HeroSection = ({ header, content }: { header: ReactNode; content: HeroContentType }) => {
  return (
    <>
      <link rel='preconnect' href='https://fonts.googleapis.com' />
      <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
      <link rel='stylesheet' href={FONTS_URL} precedence='default' />
      <style href='hero-section-56-fallback-faces' precedence='default'>
        {FALLBACK_FACES}
      </style>
      <style href='hero-section-56-keyframes' precedence='default'>
        {KEYFRAMES}
      </style>
      <HeroIntro brandName={content.brandName} splash={content.splash}>
        <PathProvider paths={content.paths} fieldCopy={content.fieldCopy}>
          <HeroLayout header={header} content={content} />
        </PathProvider>
      </HeroIntro>
    </>
  )
}

export default HeroSection
