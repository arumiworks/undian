'use client'

import { useId } from 'react'
import type { CSSProperties, Ref } from 'react'

import { AnimatePresence, m } from 'motion/react'

import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import {
  MONO_FONT,
  PRODUCTS,
  PROMO,
  SKIN,
  buttonClass,
  findProduct,
  formatMoney
} from '@/components/shadcn-studio/blocks/hero-section-73/data'
import type { SelectionType } from '@/components/shadcn-studio/blocks/hero-section-73/data'

import BillforgeBrandMark from '@/assets/svg/billforge-brand-mark'
import type { ProductId } from '@/assets/svg/billforge-brand-mark'

export type IssuedType = {
  number: string
}

type DocumentPanelProps = {
  ref?: Ref<HTMLElement>
  selection: SelectionType

  isPrinting: boolean
  printDuration: number
  issued: IssuedType | null
  onProduct: (value: ProductId) => void
  onToggleAddOn: (id: string) => void
  onPromo: (hasPromo: boolean) => void
  onDownload: () => void
  className?: string
}

// The dock: each product's icon (at most; it shrinks to fit a narrow phone) and the gap between them, in px
const DOCK_ICON = 72
const DOCK_GAP = 14

// The icon size as CSS: four icons and three gaps always fit the panel's width
const DOCK_SIZE = `min(${DOCK_ICON}px, calc((100cqw - ${DOCK_GAP * 3}px) / 4))`

const EASE = [0.22, 1, 0.36, 1] as const

// One arrow of the download mark, in its 24-unit box
const ARROW = 'M12 3v12m-5-5 5 5 5-5'

const ARROW_MOVE =
  'transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none [transform-box:view-box]'

const DownloadMark = ({ id }: { id: string }) => {
  return (
    <svg
      aria-hidden
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth={1.9}
      strokeLinecap='round'
      strokeLinejoin='round'
      className='size-[18px]'
    >
      <defs>
        <clipPath id={`${id}-arrow`}>
          <rect x='0' y='0' width='24' height='16.5' />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-arrow)`}>
        <path d={ARROW} className={cn(ARROW_MOVE, 'group-enabled:group-hover:translate-y-[16px]')} />
        <path d={ARROW} className={cn(ARROW_MOVE, '-translate-y-[16px] group-enabled:group-hover:translate-y-0')} />
      </g>
      <path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' />
    </svg>
  )
}

const DocumentPanel = ({
  ref,
  selection,
  isPrinting,
  printDuration,
  issued,
  onProduct,
  onToggleAddOn,
  onPromo,
  onDownload,
  className
}: DocumentPanelProps) => {
  const id = useId()

  const product = findProduct(selection.productId)

  const productIndex = Math.max(
    0,
    PRODUCTS.findIndex(item => item.id === selection.productId)
  )

  const dockStyle = { '--dock-icon': DOCK_SIZE } as CSSProperties

  const dotStyle = {
    transform: `translateX(calc(${productIndex} * (var(--dock-icon) + ${DOCK_GAP}px) + var(--dock-icon) / 2 - 3px))`
  }

  return (
    <section ref={ref} aria-labelledby={`${id}-title`} className={cn('relative', className)}>
      <div className='flex items-center gap-3'>
        <h2
          id={`${id}-title`}
          className={cn(MONO_FONT, 'text-muted-foreground text-[11px] tracking-[0.18em] uppercase')}
        >
          Try it with a sample order
        </h2>
        <Separator aria-hidden className='flex-1 bg-white/12 data-horizontal:w-auto' />
      </div>

      {/* The dock: radio buttons under the icons, so arrow keys move through the products */}
      <div className='@container mt-6'>
        <div
          role='radiogroup'
          aria-labelledby={`${id}-title`}
          className='relative flex items-end pb-4'
          style={dockStyle}
        >
          {PRODUCTS.map((item, index) => {
            const isChecked = item.id === selection.productId

            return (
              <label
                key={item.id}
                className='has-[:focus-visible]:outline-primary group relative cursor-pointer rounded-[calc(var(--dock-icon)*0.28+2px)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4'
                style={{ marginLeft: index ? DOCK_GAP : 0 }}
              >
                <input
                  type='radio'
                  name={`${id}-product`}
                  value={item.id}
                  checked={isChecked}
                  onChange={() => onProduct(item.id)}
                  aria-label={`${item.sample}, ${item.kind === 'Hero' ? 'hero section' : 'landing page'}, ${formatMoney(item.product.unitPrice)}`}
                  className='sr-only'
                />
                <m.span
                  aria-hidden
                  className={cn(
                    'block rounded-[calc(var(--dock-icon)*0.28)] transition-[opacity,box-shadow] duration-300',
                    isChecked
                      ? 'opacity-100 shadow-[0_0_0_1px_rgb(213_245_160/0.55),0_14px_32px_-12px_rgb(213_245_160/0.35)]'
                      : 'opacity-55 shadow-[0_0_0_1px_rgb(255_255_255/0.12)] group-hover:opacity-90'
                  )}
                  initial={false}
                  animate={{ y: isChecked ? -6 : 0, scale: isChecked ? 1 : 0.86 }}
                  transition={{ duration: 0.45, ease: EASE }}
                >
                  <BillforgeBrandMark
                    brand={item.id}
                    className='block size-(--dock-icon) rounded-[calc(var(--dock-icon)*0.28)]'
                  />
                </m.span>
                <span
                  aria-hidden
                  className='bg-foreground text-background pointer-events-none absolute bottom-full left-1/2 z-10 mb-3 flex -translate-x-1/2 translate-y-1 items-baseline gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold tracking-[-0.01em] whitespace-nowrap opacity-0 shadow-[0_8px_24px_-8px_rgb(0_0_0/0.8)] transition-[opacity,transform] duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-has-[:focus-visible]:translate-y-0 group-has-[:focus-visible]:opacity-100 motion-reduce:transition-none'
                >
                  {item.sample}
                  <span
                    className={cn(MONO_FONT, 'text-background/55 text-[9.5px] font-medium tracking-[0.1em] uppercase')}
                  >
                    {item.kind} · {formatMoney(item.product.unitPrice)}
                  </span>
                </span>
              </label>
            )
          })}
          <span
            aria-hidden
            className='bg-primary absolute bottom-0 left-0 size-1.5 rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'
            style={dotStyle}
          />
        </div>
      </div>

      <div aria-hidden className='mt-5 flex items-end justify-between gap-4'>
        <div className='relative h-[38px] min-w-0 flex-1 overflow-hidden'>
          <AnimatePresence initial={false}>
            <m.p
              key={selection.productId}
              className='absolute inset-x-0 bottom-0 truncate text-[34px] leading-[1.1] font-semibold tracking-[-0.04em]'
              initial={{ opacity: 0, y: '100%' }}
              animate={{ opacity: 1, y: '0%' }}
              exit={{ opacity: 0, y: '-100%' }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              {product.sample}
            </m.p>
          </AnimatePresence>
        </div>
        <m.p
          key={selection.productId}
          className={cn(
            MONO_FONT,
            'text-muted-foreground shrink-0 pb-1.5 text-[10px] tracking-[0.14em] uppercase tabular-nums'
          )}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08, ease: EASE }}
        >
          {product.kind} · {formatMoney(product.product.unitPrice)}
        </m.p>
      </div>

      <ul aria-label='Add-ons' className='mt-5'>
        {product.addOns.map(addOn => {
          const isOn = selection.addOnIds.includes(addOn.id)

          return (
            <li key={addOn.id}>
              <Button
                type='button'
                variant='ghost'
                aria-pressed={isOn}
                onClick={() => onToggleAddOn(addOn.id)}
                title={addOn.description}
                className={buttonClass(
                  'group/line focus-visible:outline-primary flex h-11 w-full cursor-pointer items-center justify-start gap-3 rounded-[8px] text-left whitespace-normal transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2',
                  isOn ? 'text-foreground' : 'text-foreground/45 hover:text-foreground/80'
                )}
              >
                <BillforgeBrandMark
                  brand={addOn.icon}
                  className={cn('size-6 shrink-0 transition-opacity duration-300', isOn ? 'opacity-100' : 'opacity-40')}
                />
                <span className='text-[14.5px] tracking-[-0.01em]'>{addOn.name}</span>
                <span
                  aria-hidden
                  className={cn(
                    'mt-2 h-px flex-1 border-b border-dotted transition-colors duration-300',
                    isOn ? 'border-white/35' : 'border-white/15 group-hover/line:border-white/25'
                  )}
                />
                <span className={cn(MONO_FONT, 'text-[11px] tabular-nums')}>+{formatMoney(addOn.unitPrice)}</span>
                <span
                  aria-hidden
                  className={cn(
                    'grid size-5 shrink-0 place-items-center rounded-full transition-colors duration-300',
                    isOn
                      ? 'bg-primary text-primary-foreground'
                      : 'border border-dashed border-white/30 group-hover/line:border-white/55'
                  )}
                >
                  {isOn ? (
                    <IconPlaceholder
                      lucide='CheckIcon'
                      tabler='IconCheck'
                      hugeicons='Tick02Icon'
                      phosphor='CheckIcon'
                      remixicon='RiCheckLine'
                      className='size-3'
                      strokeWidth={3}
                    />
                  ) : (
                    <IconPlaceholder
                      lucide='PlusIcon'
                      tabler='IconPlus'
                      hugeicons='PlusSignIcon'
                      phosphor='PlusIcon'
                      remixicon='RiAddLine'
                      className='size-3'
                      strokeWidth={2.4}
                    />
                  )}
                </span>
              </Button>
            </li>
          )
        })}
      </ul>

      {/* The coupon: a ticket stub with a notch cut from each side, outlined by a slightly larger copy behind it */}
      <Button
        type='button'
        variant='ghost'
        role='switch'
        aria-checked={selection.hasPromo}
        aria-label={`Promo code ${PROMO.code}, ${Math.round(PROMO.rate * 100)}% off`}
        onClick={() => onPromo(!selection.hasPromo)}
        className={buttonClass(
          'group focus-visible:outline-primary relative mt-6 block h-[58px] w-full cursor-pointer rounded-[10px] text-left focus-visible:outline-2 focus-visible:outline-offset-3'
        )}
      >
        <span
          aria-hidden
          className={cn(
            SKIN.coupon,
            'absolute inset-0 rounded-[10px] transition-colors duration-300',
            selection.hasPromo ? 'bg-primary' : 'bg-white/[0.16] group-hover:bg-white/[0.3]'
          )}
        />
        <span
          aria-hidden
          className={cn(
            SKIN.couponFill,
            'absolute inset-px rounded-[9px] transition-colors duration-300',
            selection.hasPromo ? 'bg-primary' : 'bg-card'
          )}
        />
        <span
          className={cn(
            'relative flex h-full items-stretch transition-colors duration-300',
            selection.hasPromo ? 'text-primary-foreground' : 'text-foreground'
          )}
        >
          <span className='flex min-w-0 flex-1 items-center gap-3.5 pl-5 sm:pl-7'>
            <IconPlaceholder
              lucide='ScissorsIcon'
              tabler='IconScissors'
              hugeicons='ScissorIcon'
              phosphor='ScissorsIcon'
              remixicon='RiScissorsLine'
              aria-hidden
              className='size-4 shrink-0 opacity-60 max-[360px]:hidden'
              strokeWidth={1.8}
            />
            <span className={cn(MONO_FONT, 'text-[13px] font-semibold tracking-[0.12em]')}>{PROMO.code}</span>
            <span
              className={cn(
                'text-[13px] whitespace-nowrap',
                selection.hasPromo ? 'opacity-70' : 'text-muted-foreground'
              )}
            >
              {Math.round(PROMO.rate * 100)}% off
            </span>
          </span>
          <span
            aria-hidden
            className={cn(
              'my-3 border-l border-dashed transition-colors duration-300',
              selection.hasPromo ? 'border-black/25' : 'border-white/22'
            )}
          />
          <span
            className={cn(
              MONO_FONT,
              'flex w-[108px] shrink-0 items-center justify-center gap-1.5 pr-2 text-[10px] tracking-[0.14em] whitespace-nowrap uppercase sm:w-[124px] sm:tracking-[0.16em]',
              selection.hasPromo ? 'text-primary-foreground' : 'text-(--billforge-lime-text)'
            )}
          >
            {selection.hasPromo && (
              <IconPlaceholder
                lucide='CheckIcon'
                tabler='IconCheck'
                hugeicons='Tick02Icon'
                phosphor='CheckIcon'
                remixicon='RiCheckLine'
                aria-hidden
                className='size-3'
                strokeWidth={2.6}
              />
            )}
            {selection.hasPromo ? 'Applied' : 'Tap to apply'}
          </span>
        </span>
      </Button>

      <Button
        type='button'
        variant='ghost'
        onClick={onDownload}
        disabled={isPrinting}
        aria-busy={isPrinting}
        className={buttonClass(
          'group bg-primary text-primary-foreground focus-visible:outline-primary hover:text-primary-foreground relative mt-7 flex h-[54px] w-full cursor-pointer items-center justify-center overflow-hidden rounded-full text-[15px] font-semibold transition-[filter,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-3 enabled:hover:-translate-y-px enabled:hover:shadow-[0_12px_32px_-12px_rgb(213_245_160/0.65)] enabled:hover:brightness-105 enabled:active:translate-y-0 enabled:active:scale-[0.985] disabled:cursor-progress motion-reduce:transition-none'
        )}
      >
        <AnimatePresence>
          {isPrinting && (
            <m.span
              aria-hidden
              className='absolute inset-0 origin-left bg-black/10'
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: printDuration, ease: 'linear' }}
            />
          )}
        </AnimatePresence>
        <span
          aria-hidden
          className='pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.55),transparent)] opacity-0 group-enabled:group-hover:translate-x-[420%] group-enabled:group-hover:opacity-100 group-enabled:group-hover:transition-[translate,opacity] group-enabled:group-hover:duration-700 group-enabled:group-hover:ease-out motion-reduce:hidden'
        />
        <span className='relative flex items-center gap-2.5'>
          <DownloadMark id={id} />
          {isPrinting ? 'Downloading…' : 'Download invoice'}
        </span>
      </Button>

      {/* A fixed slot, so the builder never changes height when the downloaded note comes and goes */}
      <div className='h-[50px] pt-4'>
        <AnimatePresence initial={false}>
          {issued && !isPrinting && (
            <m.div
              key={issued.number}
              className='flex items-center gap-3 text-[12.5px]'
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE }}
            >
              <span className='text-muted-foreground flex min-w-0 items-center gap-1.5' role='status'>
                <IconPlaceholder
                  lucide='CircleCheckIcon'
                  tabler='IconCircleCheck'
                  hugeicons='CheckmarkCircle02Icon'
                  phosphor='CheckCircleIcon'
                  remixicon='RiCheckboxCircleLine'
                  aria-hidden
                  className='text-foreground/70 size-3.5 shrink-0'
                  strokeWidth={2}
                />
                <span className='truncate'>{issued.number}.png downloaded</span>
              </span>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}

export default DocumentPanel
