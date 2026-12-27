'use client'

import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import { AnimatePresence, motion } from 'motion/react'

import { cn } from '@/lib/utils'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CircularProgress } from '@/components/ui/circular-progress'
import { NumberTicker } from '@/components/ui/number-ticker'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  BUTTON_BASE,
  COPY,
  EASE,
  FLAVOURS,
  MONO,
  PRODUCT
} from '@/components/shadcn-studio/blocks/hero-section-65/data'

type GlyphProps = { className?: string; strokeWidth?: number }

const DumbbellGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='DumbbellIcon'
    tabler='IconBarbell'
    hugeicons='Dumbbell01Icon'
    phosphor='BarbellIcon'
    remixicon='RiWeightLine'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

const BicepsGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='BicepsFlexedIcon'
    tabler='IconStretching'
    hugeicons='BodyPartMuscleIcon'
    phosphor='PersonArmsSpreadIcon'
    remixicon='RiBodyScanLine'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

const FlameGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='FlameIcon'
    tabler='IconFlame'
    hugeicons='FireIcon'
    phosphor='FireIcon'
    remixicon='RiFireLine'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

const TrophyGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='TrophyIcon'
    tabler='IconTrophy'
    hugeicons='Trophy'
    phosphor='TrophyIcon'
    remixicon='RiTrophyLine'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

const ZapGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='ZapIcon'
    tabler='IconBolt'
    hugeicons='FlashIcon'
    phosphor='LightningIcon'
    remixicon='RiFlashlightLine'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

const RING_TEXT = 'NEW FLAVOURS · 24 G PROTEIN · LOW SUGAR · '

type ToneType = 'cocoa' | 'flavour' | 'cream'

const TONES: Record<ToneType, string> = {
  cocoa: 'bg-primary text-[#fbf4ec] [transition:scale_0.3s_cubic-bezier(0.34,1.56,0.64,1)]',
  flavour:
    'bg-(color:--sl-pulse) text-[#1f1510] [transition:scale_0.3s_cubic-bezier(0.34,1.56,0.64,1),background-color_0.5s_ease]',
  cream: 'bg-[#f7f2ea] text-primary [transition:scale_0.3s_cubic-bezier(0.34,1.56,0.64,1)]'
}

const Sticker = ({ tone, className, children }: { tone: ToneType; className?: string; children: ReactNode }) => (
  <span
    className={cn(
      'group/sticker grid size-[0.64em] place-items-center rounded-[0.17em] border-[0.05em] border-white shadow-[0_0.06em_0.14em_rgb(31_21_16/0.28)] hover:scale-[1.12]',
      TONES[tone],
      className
    )}
  >
    {children}
  </span>
)

const PAUSE = 'group-data-[active=false]/sl:[animation-play-state:paused]'

const INLINE = [
  {
    tone: 'cocoa',
    Glyph: DumbbellGlyph,
    className:
      '-rotate-10 motion-safe:animate-[sl-pop_0.7s_cubic-bezier(0.34,1.56,0.64,1)_0.62s_backwards,sl-bob_3.2s_ease-in-out_0.62s_infinite_alternate]',
    glyph: 'origin-[50%_80%] motion-safe:animate-[sl-lift_2.8s_ease-in-out_1.4s_infinite]'
  },
  {
    tone: 'flavour',
    Glyph: BicepsGlyph,
    className:
      '-ml-[0.14em] rotate-6 motion-safe:animate-[sl-pop_0.7s_cubic-bezier(0.34,1.56,0.64,1)_0.72s_backwards,sl-bob_3.2s_ease-in-out_0.72s_infinite_alternate]',
    glyph: 'motion-safe:animate-[sl-flex_2.4s_ease-in-out_1.7s_infinite]'
  },
  {
    tone: 'cream',
    Glyph: FlameGlyph,
    className:
      '-ml-[0.14em] -rotate-4 motion-safe:animate-[sl-pop_0.7s_cubic-bezier(0.34,1.56,0.64,1)_0.82s_backwards,sl-bob_3.2s_ease-in-out_0.82s_infinite_alternate]',
    glyph: 'origin-[50%_90%] motion-safe:animate-[sl-flicker_1.4s_ease-in-out_1.2s_infinite]'
  }
] as const

export const InlineStickers = () => (
  <span aria-hidden className='inline-flex items-center pl-[0.04em]'>
    {INLINE.map(({ tone, Glyph, className, glyph }) => (
      <Sticker key={tone} tone={tone} className={cn(className, PAUSE)}>
        <Glyph
          strokeWidth={2.2}
          className={cn(
            'size-[0.34em]',
            glyph,
            PAUSE,
            'group-hover/sticker:motion-safe:animate-[sl-wiggle_0.5s_ease-in-out]'
          )}
        />
      </Sticker>
    ))}
  </span>
)

export const RoundSticker = () => (
  <span
    aria-hidden
    className='relative grid size-[124px] place-items-center drop-shadow-[0_14px_22px_rgb(31_21_16/0.18)] motion-safe:animate-[sl-round-in_1s_cubic-bezier(0.34,1.3,0.64,1)_0.7s_backwards]'
  >
    <svg
      viewBox='0 0 120 120'
      aria-hidden
      className={cn(
        'absolute inset-0 size-full text-[#1f1510] motion-safe:animate-[sl-spin_22s_linear_infinite]',
        PAUSE
      )}
    >
      <defs>
        <path id='setlab-round-sticker-path' d='M60 60 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0' />
      </defs>
      <circle cx='60' cy='60' r='58' fill='#f7f2ea' stroke='currentColor' strokeOpacity='0.14' />
      <text fontSize='8.6' letterSpacing='1.6' fill='currentColor' className={MONO}>
        <textPath href='#setlab-round-sticker-path' textLength='285'>
          {RING_TEXT}
        </textPath>
      </text>
    </svg>
    <span className='relative grid size-[54px] place-items-center rounded-full border-3 border-white bg-(color:--sl-pulse) text-[#1f1510] transition-colors duration-500'>
      <DumbbellGlyph strokeWidth={2} className='size-6' />
    </span>
  </span>
)

const DROP_GLYPHS = [DumbbellGlyph, BicepsGlyph, FlameGlyph, TrophyGlyph, ZapGlyph]
const DROP_TONES: ToneType[] = ['cocoa', 'flavour', 'cream']

export type DropType = { id: number; x: number; y: number; tilt: number }

type StickerDropsProps = {
  drops: DropType[]
  onDone: (id: number) => void
}

export const StickerDrops = ({ drops, onDone }: StickerDropsProps) => (
  <div aria-hidden className='pointer-events-none absolute inset-0 z-6'>
    {drops.map(drop => {
      const Glyph = DROP_GLYPHS[drop.id % DROP_GLYPHS.length]

      return (
        <span
          key={drop.id}
          className='absolute -translate-x-1/2 -translate-y-1/2 animate-[sl-sticker-drop_1.7s_cubic-bezier(0.22,1,0.36,1)_forwards]'
          style={{ left: drop.x, top: drop.y, rotate: `${drop.tilt}deg` }}
          onAnimationEnd={() => onDone(drop.id)}
        >
          <Sticker tone={DROP_TONES[drop.id % DROP_TONES.length]} className='text-[72px]'>
            <Glyph strokeWidth={2.2} className='size-[22px]' />
          </Sticker>
        </span>
      )
    })}
  </div>
)

const ADDED_FOR = 1800

const CheckGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='CheckIcon'
    tabler='IconCheck'
    hugeicons='Tick02Icon'
    phosphor='CheckIcon'
    remixicon='RiCheckLine'
    aria-hidden
    strokeWidth={2.6}
    className={className}
  />
)

const PlusGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='PlusIcon'
    tabler='IconPlus'
    hugeicons='Add01Icon'
    phosphor='PlusIcon'
    remixicon='RiAddLine'
    aria-hidden
    strokeWidth={2.4}
    className={className}
  />
)

const CARD =
  'gap-0 rounded-[10px] p-3 text-base leading-[1.5] ring-0 shadow-[0_24px_40px_-24px_rgb(31_21_16/0.6)] bg-card text-card-foreground xl:p-3.5 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.05),0_0_0_1px_rgb(242_234_224/0.06),0_24px_40px_-24px_rgb(0_0_0/0.8)]'

const CHIP =
  'h-auto rounded-[5px] border-0 bg-card-foreground/10 px-[7px] py-[3px] text-[10px] font-normal text-card-foreground'

const MUTED = 'text-card-foreground/55'

type Props = { flavour: number; reduceMotion: boolean }

export const ProductCards = ({ flavour, reduceMotion }: Props) => {
  const [addedAt, setAddedAt] = useState(0)
  const [ring, setRing] = useState(0)

  const current = FLAVOURS[flavour]
  const isAdded = addedAt > 0
  const percent = Math.round((PRODUCT.protein / PRODUCT.scoop) * 100)

  const swap = {
    initial: { opacity: 0, y: 6 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -6 },
    transition: { duration: reduceMotion ? 0 : 0.35, ease: EASE }
  }

  useEffect(() => {
    if (!addedAt) return

    const timer = window.setTimeout(() => setAddedAt(0), ADDED_FOR)

    return () => window.clearTimeout(timer)
  }, [addedAt])

  // The shared ring only animates between values, so it starts empty and fills just after mounting
  useEffect(() => {
    const timer = window.setTimeout(() => setRing(percent), 200)

    return () => window.clearTimeout(timer)
  }, [percent])

  const handleAddToCart = () => {
    setAddedAt(performance.now())
  }

  return (
    <div className='grid grid-cols-2 gap-2 lg:grid-cols-[236px] lg:gap-2.5 xl:grid-cols-[repeat(2,236px)]'>
      <Card className={CARD}>
        <header className='flex items-center justify-between gap-3'>
          <span className='flex flex-col'>
            <span className='text-[12px] font-medium'>{COPY.perScoop}</span>
            <span className={cn('text-[10.5px]', MUTED)}>{PRODUCT.scoop} g scoop</span>
          </span>
          <Badge variant='ghost' className={cn(CHIP, 'grid leading-[1.5]')}>
            <AnimatePresence initial={false}>
              <motion.span key={current.id} {...swap} className='[grid-area:1/1]'>
                {current.name}
              </motion.span>
            </AnimatePresence>
          </Badge>
        </header>
        <p className='mt-3 flex items-baseline gap-1.5'>
          <span className='text-[26px] leading-none font-medium tracking-[-0.03em] tabular-nums'>
            {reduceMotion ? PRODUCT.protein : <NumberTicker value={PRODUCT.protein} stiffness={100} />} g
          </span>
          <span className={cn('text-[11px]', MUTED)}>protein</span>
        </p>
        <div className='mt-3 flex items-center gap-3'>
          <div className='grid size-12 shrink-0 place-items-center max-sm:hidden'>
            <CircularProgress
              value={reduceMotion ? percent : ring}
              size={43}
              strokeWidth={5}
              showLabel
              renderLabel={() => `${percent}%`}
              labelClassName='text-[10px] font-medium'
              progressBgClassName='text-(color:--sl-pulse)/14'
              progressClassName='text-(color:--sl-pulse) duration-1200 ease-[cubic-bezier(0.22,1,0.36,1)]'
            />
          </div>
          <AnimatePresence mode='wait' initial={false}>
            <motion.dl key={current.id} {...swap} className='grid gap-[3px] text-[10.5px] max-sm:flex-1'>
              {[
                { label: 'Calories', value: current.nutrition.kcal },
                { label: 'Carbs', value: `${current.nutrition.carbs} g` },
                { label: 'Sugar', value: `${current.nutrition.sugar} g` }
              ].map(fact => (
                <div key={fact.label} className='flex min-w-28 justify-between gap-3.5 max-sm:min-w-0'>
                  <dt className={MUTED}>{fact.label}</dt>
                  <dd className='tabular-nums'>{fact.value}</dd>
                </div>
              ))}
            </motion.dl>
          </AnimatePresence>
        </div>
      </Card>

      <Card className={cn(CARD, 'lg:max-xl:hidden')}>
        <header className='flex items-center justify-between gap-3'>
          <span className='flex flex-col'>
            <span className='text-[12px] font-medium'>{COPY.inTub}</span>
            <span className={cn('text-[10.5px]', MUTED)}>{PRODUCT.weight}</span>
          </span>
          <Badge variant='ghost' className={CHIP}>
            {PRODUCT.servings} servings
          </Badge>
        </header>
        <div className='mt-3 flex items-center gap-3'>
          <span className='grid h-[66px] w-[52px] shrink-0 place-items-end overflow-hidden'>
            <AnimatePresence initial={false}>
              <motion.img
                key={current.id}
                src={current.image}
                alt=''
                width={1122}
                height={1402}
                decoding='async'
                className='h-[66px] w-auto [grid-area:1/1]'
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: reduceMotion ? 0 : 0.45, ease: EASE }}
              />
            </AnimatePresence>
          </span>
          <span className='flex min-w-0 flex-col gap-2'>
            <span className={cn('text-[10.5px] leading-[1.4]', MUTED)}>
              <span className='text-[#9bd3a0]'>● </span>
              {PRODUCT.bestTime}
            </span>
            <Button
              type='button'
              variant='ghost'
              onClick={handleAddToCart}
              aria-live='polite'
              className={cn(
                BUTTON_BASE,
                'h-8 gap-1.5 rounded-[7px] px-[11px]! text-[11px] font-medium transition-[background-color,scale] duration-200 ease-[ease] active:scale-95',
                isAdded
                  ? 'bg-(color:--sl-pulse) text-[#1f1510] hover:bg-(color:--sl-pulse) hover:text-[#1f1510]'
                  : 'bg-card-foreground/10 text-card-foreground hover:bg-card-foreground/18 hover:text-card-foreground',
                'leading-[1.5]'
              )}
            >
              {isAdded ? <CheckGlyph className='size-3.5' /> : <PlusGlyph className='size-3.5' />}
              {isAdded ? PRODUCT.cart.added : PRODUCT.cart.label}
            </Button>
          </span>
        </div>
      </Card>
    </div>
  )
}
