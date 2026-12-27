'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent } from 'react'

// Third-party Imports
import { animate, AnimatePresence, motion, useMotionValue, useTransform } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SnackPacket } from '@/components/shadcn-studio/blocks/hero-section-62/shop'

// Data Imports
import { BUTTON_BASE, DISPLAY, FLY, useReducedMotion } from '@/components/shadcn-studio/blocks/hero-section-62/data'
import type { CssVarsType, ProductType } from '@/components/shadcn-studio/blocks/hero-section-62/data'

export type FlightType = {
  key: number
  product: ProductType
  quantity: number
  from: { x: number; y: number; width: number; height: number }
  to: { x: number; y: number }
}

type LandHandler = (key: number, quantity: number) => void

export type AddHandler = (product: ProductType, from: DOMRect, quantity: number) => void

const FOCUSABLE = 'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'

const STEP_BUTTON =
  'size-11 rounded-[12px] bg-transparent text-(color:--cr-panel-ink) hover:bg-(color:--cr-panel-ink)/5 hover:text-(color:--cr-panel-ink) focus-visible:outline-primary focus-visible:outline-offset-0 disabled:opacity-35'

const Flight = ({ flight, onLand }: { flight: FlightType; onLand: LandHandler }) => {
  const progress = useMotionValue(0)

  const { from, to } = flight
  const startScale = Math.min(1, FLY.maxStart / from.height)
  const dx = to.x - (from.x + from.width / 2)
  const dy = to.y - (from.y + from.height / 2)
  const bendX = dx * 0.35
  const bendY = Math.max(Math.min(0, dy) - FLY.lift, dy)

  const x = useTransform(progress, p => 2 * (1 - p) * p * bendX + p * p * dx)
  const y = useTransform(progress, p => 2 * (1 - p) * p * bendY + p * p * dy)
  const scale = useTransform(progress, [0, 0.2, 1], [startScale, startScale * 1.08, FLY.endScale * startScale])
  const rotate = useTransform(progress, [0, 0.5, 1], [0, -10, 14])
  const opacity = useTransform(progress, [0, 0.92, 1], [1, 1, 0])

  const box: CssVarsType = {
    '--fly-top': `${from.y}px`,
    '--fly-left': `${from.x}px`,
    '--fly-w': `${from.width}px`,
    '--fly-h': `${from.height}px`
  }

  useEffect(() => {
    const controls = animate(progress, 1, {
      duration: FLY.duration,
      ease: [0.45, 0, 0.2, 1],
      onComplete: () => onLand(flight.key, flight.quantity)
    })

    return () => controls.stop()
  }, [flight.key, flight.quantity, onLand, progress])

  return (
    <motion.div
      style={{ ...box, x, y, scale, rotate, opacity }}
      className='absolute top-(--fly-top) left-(--fly-left) flex h-(--fly-h) w-(--fly-w) items-end justify-center drop-shadow-[0_18px_18px_rgb(60_30_0/0.35)]'
    >
      <SnackPacket product={flight.product} />
    </motion.div>
  )
}

export const FlyToCart = ({ flights, onLand }: { flights: FlightType[]; onLand: LandHandler }) => (
  <div aria-hidden className='pointer-events-none fixed inset-0 z-[60]'>
    {flights.map(flight => (
      <Flight key={flight.key} flight={flight} onLand={onLand} />
    ))}
  </div>
)

type ModalCardProps = { product: ProductType; onClose: () => void; onAdd: AddHandler }

const ModalCard = ({ product, onClose, onAdd }: ModalCardProps) => {
  const [quantity, setQuantity] = useState(1)

  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const packetRef = useRef<HTMLDivElement>(null)

  const reduceMotion = useReducedMotion()

  const total = `$${(product.price * quantity).toFixed(2)}`
  const tint: CssVarsType = { '--cr-modal-tint': product.colors.base }

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow

    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    return () => {
      document.body.style.overflow = overflow
      opener?.focus()
    }
  }, [])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      onClose()

      return
    }

    if (event.key !== 'Tab' || !dialogRef.current) return

    const items = [...dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)]
    const first = items[0]
    const last = items[items.length - 1]

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first?.focus()
    }
  }

  const handleAdd = () => {
    if (packetRef.current) onAdd(product, packetRef.current.getBoundingClientRect(), quantity)

    onClose()
  }

  return (
    <motion.div
      ref={dialogRef}
      role='dialog'
      aria-modal='true'
      aria-labelledby='cr-modal-title'
      onClick={(event: MouseEvent<HTMLDivElement>) => event.stopPropagation()}
      onKeyDown={handleKeyDown}
      initial={reduceMotion ? false : { opacity: 0, y: 40, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
      className='relative grid max-h-[calc(100dvh_-_2rem)] w-full max-w-[880px] overflow-y-auto rounded-[28px] bg-(color:--cr-panel) text-(color:--cr-panel-ink) shadow-[0_40px_80px_-30px_rgb(40_20_0/0.6)] sm:max-h-[92dvh] md:grid-cols-[1fr_1.05fr] md:overflow-hidden'
    >
      <Button
        ref={closeRef}
        type='button'
        variant='ghost'
        size='icon'
        onClick={onClose}
        aria-label='Close'
        className={cn(
          BUTTON_BASE,
          'focus-visible:outline-primary absolute top-4 right-4 z-10 size-11 rounded-full bg-(color:--cr-panel-ink)/5 text-(color:--cr-panel-ink) transition-colors duration-200 ease-[ease] hover:bg-(color:--cr-panel-ink)/10 hover:text-(color:--cr-panel-ink) focus-visible:outline-offset-0',
          'leading-[1.5]'
        )}
      >
        <IconPlaceholder
          lucide='XIcon'
          tabler='IconX'
          hugeicons='Cancel01Icon'
          phosphor='XIcon'
          remixicon='RiCloseLine'
          aria-hidden
          className='size-5'
        />
      </Button>

      <div
        style={tint}
        className='relative flex items-center justify-center bg-[radial-gradient(60%_55%_at_50%_42%,var(--cr-stage-glow),transparent_70%),linear-gradient(160deg,color-mix(in_srgb,var(--cr-modal-tint)_30%,var(--cr-stage)),color-mix(in_srgb,var(--cr-modal-tint)_55%,var(--cr-stage)))] p-5 sm:p-6 md:min-h-[260px] md:p-10'
      >
        <motion.div
          ref={packetRef}
          initial={reduceMotion ? false : { opacity: 0, y: 20, rotate: -4 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 18, delay: 0.08 }}
          className='relative z-10 h-[clamp(120px,22dvh,320px)] drop-shadow-[0_24px_22px_rgb(60_30_0/0.3)] md:h-[clamp(200px,34dvh,320px)]'
        >
          <SnackPacket product={product} />
        </motion.div>
        <span
          aria-hidden
          className='absolute bottom-[14%] left-1/2 h-5 w-[46%] -translate-x-1/2 rounded-[50%] bg-[rgb(40_20_0/0.25)] blur-md'
        />
      </div>

      <div className='flex flex-col p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-8 md:p-10'>
        <p className='pr-12 text-xs font-bold tracking-[0.14em] text-(color:--cr-panel-muted) uppercase'>
          {product.flavor} · {product.weight}
        </p>
        <h2
          id='cr-modal-title'
          className={cn(
            DISPLAY,
            'mt-1.5 pr-12 text-[length:clamp(1.6rem,1.2rem_+_1.8vw,2.6rem)] font-normal uppercase md:mt-2',
            'leading-[0.95]'
          )}
        >
          {product.name}
        </h2>
        <p className={cn(DISPLAY, 'mt-1.5 text-2xl leading-[1.33] md:mt-3')}>${product.price.toFixed(2)}</p>
        <p className='mt-2 leading-relaxed text-(color:--cr-panel-ink)/80 md:mt-4'>{product.description}</p>

        <ul aria-label='Details' className='mt-3 flex flex-wrap gap-2 md:mt-5'>
          {product.details.map(detail => (
            <Badge
              key={detail}
              render={<li />}
              className='h-auto overflow-visible rounded-full border border-(color:--cr-panel-ink)/10 bg-(color:--cr-panel-chip) px-3 py-1 text-sm leading-[1.5] font-semibold text-(color:--cr-panel-ink)'
            >
              {detail}
            </Badge>
          ))}
        </ul>

        <div className='mt-auto flex flex-wrap items-center gap-3 pt-5 md:pt-8'>
          <div className='flex items-center rounded-[12px] border border-(color:--cr-panel-ink)/15 bg-(color:--cr-panel-chip)'>
            <Button
              type='button'
              variant='ghost'
              size='icon'
              onClick={() => setQuantity(count => Math.max(1, count - 1))}
              disabled={quantity === 1}
              aria-label='One less'
              className={cn(BUTTON_BASE, STEP_BUTTON, 'leading-[1.5]')}
            >
              <IconPlaceholder
                lucide='MinusIcon'
                tabler='IconMinus'
                hugeicons='MinusSignIcon'
                phosphor='MinusIcon'
                remixicon='RiSubtractLine'
                aria-hidden
                className='size-4'
              />
            </Button>
            <output aria-live='polite' aria-label='Quantity' className='w-8 text-center font-bold tabular-nums'>
              {quantity}
            </output>
            <Button
              type='button'
              variant='ghost'
              size='icon'
              onClick={() => setQuantity(count => Math.min(20, count + 1))}
              aria-label='One more'
              className={cn(BUTTON_BASE, STEP_BUTTON, 'leading-[1.5]')}
            >
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                aria-hidden
                className='size-4'
              />
            </Button>
          </div>

          <Button
            render={
              <motion.button
                type='button'
                whileHover={reduceMotion ? undefined : { scale: 1.02 }}
                whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              />
            }
            onClick={handleAdd}
            className={cn(
              BUTTON_BASE,
              'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus-visible:outline-foreground min-h-12 flex-1 gap-2 rounded-[12px] px-6! font-bold tracking-wide whitespace-nowrap uppercase focus-visible:outline-offset-2',
              'leading-[1.5]'
            )}
          >
            <IconPlaceholder
              lucide='ShoppingBasketIcon'
              tabler='IconBasket'
              hugeicons='ShoppingBasket03Icon'
              phosphor='BasketIcon'
              remixicon='RiShoppingBasket2Line'
              aria-hidden
              className='size-[18px]'
            />
            Add to cart · {total}
          </Button>
        </div>
      </div>
    </motion.div>
  )
}

type ProductModalProps = Omit<ModalCardProps, 'product'> & { product: ProductType | null }

export const ProductModal = ({ product, onClose, onAdd }: ProductModalProps) => (
  <AnimatePresence>
    {product && (
      <motion.div
        key='cr-modal'
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        className='bg-foreground/55 fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6'
      >
        <ModalCard key={product.id} product={product} onClose={onClose} onAdd={onAdd} />
      </motion.div>
    )}
  </AnimatePresence>
)
