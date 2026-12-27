'use client'

// Third-party Imports
import { AnimatePresence, motion } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  CruncheryBag,
  CruncheryBox,
  CruncheryMarkerArrow,
  CruncheryPouch,
  CruncheryRibbon,
  CruncheryScribble,
  CruncheryTagCurl
} from '@/components/shadcn-studio/blocks/hero-section-62/illustrations'

// Data Imports
import {
  BUTTON_BASE,
  DISPLAY,
  ENTRANCE,
  MARKER,
  PRIORITY_SPOT,
  RIBBON,
  SHELF,
  SPOT,
  STICKER,
  STICKERS,
  useReducedMotion
} from '@/components/shadcn-studio/blocks/hero-section-62/data'
import type {
  CssVarsType,
  ProductType,
  SpotType,
  StickerContentType
} from '@/components/shadcn-studio/blocks/hero-section-62/data'

const PACKETS = { pouch: CruncheryPouch, bag: CruncheryBag, box: CruncheryBox }

export const SnackPacket = ({ product, priority = false }: { product: ProductType; priority?: boolean }) => {
  const Packet = PACKETS[product.kind]

  if (product.image) {
    return (
      <img
        src={product.image.src}
        alt=''
        width={product.image.width}
        height={product.image.height}
        fetchPriority={priority ? 'high' : undefined}
        loading={priority ? undefined : 'lazy'}
        decoding='async'
        draggable={false}
        className={cn(
          'block h-full w-auto max-w-full object-contain object-bottom',
          product.shadow !== false && 'drop-shadow-[0_10px_10px_rgb(60_30_0/0.25)]'
        )}
      />
    )
  }

  return (
    <Packet
      colors={product.colors}
      word={product.word}
      flavor={product.flavor}
      weight={product.weight}
      className='block h-full w-auto'
    />
  )
}

const DeliveryRibbon = ({ startDelay }: { startDelay: number }) => {
  const reduceMotion = useReducedMotion()

  return (
    <motion.p
      initial={reduceMotion ? false : { opacity: 0, transform: 'scale(0.6) rotate(-10deg)' }}
      animate={{ opacity: 1, transform: 'scale(1) rotate(-3deg)' }}
      transition={{ type: 'spring', duration: 0.8, bounce: 0.35, delay: startDelay + ENTRANCE.tagDelay + 1 }}
      className='text-primary-foreground absolute -bottom-7 -left-3 inline-flex h-14 items-center gap-2.5 px-9 text-[0.85rem] leading-[1.5] font-bold tracking-wide whitespace-nowrap uppercase sm:-left-4'
    >
      <CruncheryRibbon className='absolute inset-0 -z-10 size-full drop-shadow-[0_6px_8px_rgb(28_26_25/0.18)]' />
      <IconPlaceholder
        lucide='TruckIcon'
        tabler='IconTruck'
        hugeicons='TruckIcon'
        phosphor='TruckIcon'
        remixicon='RiTruckLine'
        aria-hidden
        className='size-5'
      />
      {RIBBON.label}
    </motion.p>
  )
}

type HeroStickerProps = {
  section: string
  content: StickerContentType
  hasNavigated: boolean
  onNavigate: (href: string) => void
  startDelay: number
}

export const HeroSticker = ({ section, content, hasNavigated, onNavigate, startDelay }: HeroStickerProps) => {
  const reduceMotion = useReducedMotion()

  const tint: CssVarsType = { '--cr-sticker-tint': content.tint }

  const slap = reduceMotion
    ? { initial: false as const, animate: { rotate: STICKER.tilt } }
    : {
        initial: { opacity: 0, scale: 1.25, rotate: STICKER.tilt - 8, y: -24 },
        animate: { opacity: 1, scale: 1, rotate: STICKER.tilt, y: 0 },
        transition: {
          type: 'spring' as const,
          duration: ENTRANCE.tagDuration,
          bounce: 0.35,
          delay: startDelay + ENTRANCE.tagDelay
        }
      }

  const copyDelay = hasNavigated ? 0 : startDelay + ENTRANCE.tagDelay

  const copy = reduceMotion
    ? { initial: false as const, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const, delay: copyDelay } },
        exit: { opacity: 0, y: -8, transition: { duration: 0.18, ease: 'easeIn' as const } }
      }

  const underline = reduceMotion
    ? {}
    : {
        initial: { clipPath: 'inset(0 100% 0 0)' },
        animate: { clipPath: 'inset(0 0% 0 0)' },
        transition: { duration: 0.7, ease: 'easeOut' as const, delay: copyDelay + (hasNavigated ? 0.2 : 0.8) }
      }

  const handleLink = (href: string) => {
    if (STICKERS[href] && href !== section) onNavigate(href)
  }

  return (
    <motion.div
      {...slap}
      className='pointer-events-auto relative z-10 w-(--cr-tag-w) [filter:drop-shadow(0_18px_20px_rgb(90_50_15/0.18))_drop-shadow(0_2px_3px_rgb(90_50_15/0.16))]'
    >
      <div
        style={tint}
        className='text-foreground [container-type:inline-size] rounded-[30px] bg-(color:--cr-sticker-tint) px-[clamp(26px,2.6vw,40px)] pt-[clamp(32px,3.4vw,46px)] pb-[clamp(60px,5vw,68px)] text-center shadow-[inset_0_0_0_7px_var(--primary-foreground)] transition-colors duration-500 [clip-path:polygon(0_0,100%_0,100%_calc(100%_-_56px),calc(100%_-_56px)_100%,0_100%)]'
      >
        <AnimatePresence mode='wait'>
          <motion.div key={section} {...copy}>
            <Badge
              render={<p />}
              className='bg-foreground text-primary-foreground h-auto overflow-visible rounded-full border-0 px-3 py-1 text-xs leading-[1.5] font-semibold tracking-wide uppercase'
            >
              {content.eyebrow}
            </Badge>

            <h1
              id='cr-headline'
              aria-live='polite'
              className={cn(
                DISPLAY,
                'mt-5 text-[length:min(clamp(2.5rem,1.4rem_+_2.6vw,3.6rem),17cqi)] font-normal tracking-[-0.01em] whitespace-nowrap uppercase',
                'leading-[0.98]'
              )}
            >
              <span className='block'>{content.headline[0]}</span>
              <span className='relative inline-block'>
                {content.headline[1]}
                <motion.span {...underline} aria-hidden className='absolute inset-x-[-4%] -bottom-2 block'>
                  <CruncheryScribble className='text-primary block h-3 w-full' />
                </motion.span>
              </span>
            </h1>

            <p className='text-foreground/80 mx-auto mt-6 line-clamp-3 min-h-[4.875em] max-w-[30ch] text-[0.95rem] leading-[1.625]'>
              {content.body}
            </p>

            <div className='mt-7 flex min-h-12 flex-wrap items-center justify-center gap-x-5 gap-y-3 xl:flex-nowrap xl:gap-x-4 xl:whitespace-nowrap'>
              <Button
                nativeButton={false}
                render={
                  <motion.a
                    href={content.cta.href}
                    onClick={() => handleLink(content.cta.href)}
                    whileHover={reduceMotion ? undefined : { scale: 1.03 }}
                    whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                  />
                }
                className={cn(
                  BUTTON_BASE,
                  'group bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus-visible:outline-foreground min-h-12 gap-2 rounded-full px-5! text-[0.95rem] font-bold tracking-wide uppercase focus-visible:outline-offset-2 sm:px-6!',
                  'leading-[1.5]'
                )}
              >
                {content.cta.label}
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                  aria-hidden
                  className='size-4 transition-transform duration-200 group-hover:translate-x-0.5'
                />
              </Button>
              <Button
                variant='ghost'
                nativeButton={false}
                render={<a href={content.secondary.href} onClick={() => handleLink(content.secondary.href)} />}
                className={cn(
                  BUTTON_BASE,
                  'text-foreground hover:text-foreground focus-visible:outline-foreground min-h-11 rounded-none bg-transparent p-0! text-[0.95rem] font-semibold underline decoration-2 underline-offset-4 transition-opacity duration-200 ease-[ease] hover:bg-transparent hover:opacity-70 focus-visible:outline-offset-2',
                  'leading-[1.5]'
                )}
              >
                {content.secondary.label}
              </Button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <CruncheryTagCurl className='absolute right-0 bottom-0 size-14' />
      <DeliveryRibbon startDelay={startDelay} />
    </motion.div>
  )
}

type SnackShelfProps = {
  product: ProductType
  spot: SpotType
  index: number
  hasNavigated: boolean
  startDelay: number
  onOpen: (product: ProductType) => void
}

export const SnackShelf = ({ product, spot, index, hasNavigated, startDelay, onOpen }: SnackShelfProps) => {
  const reduceMotion = useReducedMotion()

  const price = `$${product.price.toFixed(2)}`

  const delay = (hasNavigated ? 0.05 : startDelay + ENTRANCE.packetDelay) + index * ENTRANCE.packetStagger

  const shelfVars: CssVarsType = {
    '--cr-x': `${spot.x}%`,
    '--cr-y': `${spot.y}%`,
    '--cr-tilt': `${spot.tilt}deg`,
    '--cr-size': product.size,
    '--cr-sink': product.sink ?? 0
  }

  return (
    <motion.li
      initial={reduceMotion ? false : { opacity: 0, transform: 'translateY(-40px)' }}
      animate={{ opacity: 1, transform: 'translateY(0px)' }}
      transition={{ type: 'spring', duration: ENTRANCE.packetDuration, bounce: 0.35, delay }}
      style={shelfVars}
      className={cn(
        'relative flex max-w-72 basis-full flex-col items-center px-2 sm:px-4 md:max-w-none md:basis-1/3',
        SPOT
      )}
    >
      <button
        type='button'
        onClick={() => onOpen(product)}
        aria-haspopup='dialog'
        aria-label={`View ${product.name} details, ${price}`}
        className='group relative flex w-full flex-col items-center outline-none'
      >
        {product.note && (
          <motion.span
            aria-hidden
            initial={reduceMotion ? false : { opacity: 0, transform: 'scale(0.8)' }}
            animate={{ opacity: 1, transform: 'scale(1)' }}
            transition={{ duration: 0.5, delay: delay + 0.7 }}
            className='pointer-events-none absolute top-[4%] left-[80%] hidden w-28 flex-col items-start text-(color:--cr-on-wall) xl:flex'
          >
            <span className={cn(MARKER, '-rotate-6 text-[1.6rem] leading-none')}>{product.note}</span>
            <CruncheryMarkerArrow className='mt-1 -ml-3 w-12' />
          </motion.span>
        )}

        <span className='relative z-10 flex h-[calc(var(--cr-pack)*var(--cr-size))] items-end justify-center transition-transform duration-300 ease-out group-hover:-translate-y-2.5 group-focus-visible:-translate-y-2.5'>
          <span className='block h-full origin-bottom [translate:0_calc(var(--cr-sink)*100%)]'>
            <SnackPacket product={product} priority={!hasNavigated && index === PRIORITY_SPOT} />
          </span>
          <span
            aria-hidden
            className='bg-foreground text-primary-foreground group-focus-visible:ring-primary pointer-events-none absolute top-1 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full px-2.5 py-1 text-[0.7rem] font-bold tracking-wide whitespace-nowrap uppercase opacity-0 shadow-md transition duration-200 group-hover:top-3 group-hover:opacity-100 group-focus-visible:top-3 group-focus-visible:opacity-100 group-focus-visible:ring-2'
          >
            <IconPlaceholder
              lucide='EyeIcon'
              tabler='IconEye'
              hugeicons='ViewIcon'
              phosphor='EyeIcon'
              remixicon='RiEyeLine'
              className='size-3.5'
            />
            View
          </span>
        </span>

        {product.shadow !== false && (
          <span
            aria-hidden
            className='relative z-10 -mt-2 block h-3 w-[70%] rounded-[50%] bg-[rgb(40_20_0/0.45)] blur-[4px] transition duration-300 group-hover:scale-x-75 group-hover:opacity-40'
          />
        )}
        <span aria-hidden className={cn(SHELF, 'z-[2] -mt-2.5 w-full')} />

        <span
          aria-hidden
          className='relative z-[1] -mt-0.5 flex w-[82%] origin-top flex-col items-center motion-safe:group-hover:animate-[cr-sway_1.1s_ease-out]'
        >
          <span className='relative block h-6 w-full'>
            <span className='absolute top-[-4px] bottom-[-2px] left-[14%] w-[1.5px] -translate-x-1/2 rounded-[1px] bg-[linear-gradient(#4a3e31,#7a6650)]' />
            <span className='absolute top-[-4px] right-[14%] bottom-[-2px] w-[1.5px] translate-x-1/2 rounded-[1px] bg-[linear-gradient(#4a3e31,#7a6650)]' />
          </span>
          <span className='bg-card text-foreground relative flex w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-[8px] border border-[rgb(133_84_40/0.22)] px-3 py-2 text-left shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_10px_16px_-10px_rgb(40_20_0/0.45)] xl:flex-nowrap xl:gap-x-1.5 xl:px-2.5'>
            <span className='min-w-0 basis-full xl:flex-1 xl:basis-0'>
              <span className='block text-[0.78rem] leading-tight font-bold sm:text-[0.82rem] xl:text-[0.75rem] xl:whitespace-nowrap'>
                {product.name}
              </span>
              <span className='text-muted-foreground hidden text-[0.7rem] sm:block'>{product.weight}</span>
            </span>
            <span className={cn(DISPLAY, 'text-sm font-normal sm:text-base')}>{price}</span>
          </span>
        </span>
      </button>
    </motion.li>
  )
}
