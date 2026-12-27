'use client'

import { useEffect, useLayoutEffect, useRef } from 'react'

import { AnimatePresence, motion, useAnimate } from 'motion/react'

import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { BUTTON_BASE, CATEGORIES, EASE, VIEWER, WORKS } from '@/components/shadcn-studio/blocks/hero-section-64/data'
import type { FrameRectType } from '@/components/shadcn-studio/blocks/hero-section-64/data'

const ArrowLeftGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='ArrowLeftIcon'
    tabler='IconArrowLeft'
    hugeicons='ArrowLeft02Icon'
    phosphor='ArrowLeftIcon'
    remixicon='RiArrowLeftLine'
    aria-hidden
    className={className}
  />
)

const ArrowRightGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='ArrowRightIcon'
    tabler='IconArrowRight'
    hugeicons='ArrowRight02Icon'
    phosphor='ArrowRightIcon'
    remixicon='RiArrowRightLine'
    aria-hidden
    className={className}
  />
)

const CloseGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='XIcon'
    tabler='IconX'
    hugeicons='Cancel01Icon'
    phosphor='XIcon'
    remixicon='RiCloseLine'
    aria-hidden
    className={className}
  />
)

type Props = {
  tile: number

  origin: FrameRectType
  originTile: number
  isClosing: boolean
  onClose: () => void
  onClosed: () => void
  onStep: (direction: number) => void
}

const pad = (value: number) => String(value).padStart(3, '0')

const LABEL = 'text-[12px] font-medium tracking-[0.06em] uppercase'

const SQUARE_BUTTON =
  'flex size-11 items-center justify-center rounded-full border border-(color:--mr-line) text-foreground transition-colors duration-300 hover:border-foreground hover:bg-foreground hover:text-background'

const FrameViewer = ({ tile, origin, originTile, isClosing, onClose, onClosed, onStep }: Props) => {
  const boxRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  const [scope, animate] = useAnimate()

  const work = WORKS[tile]

  const homeOf = () => {
    const box = boxRef.current
    const root = scope.current as HTMLElement | null

    if (!box || !root) return null

    const rootRect = root.getBoundingClientRect()
    const rect = box.getBoundingClientRect()

    return {
      x: origin.x - (rect.left - rootRect.left + rect.width / 2),
      y: origin.y - (rect.top - rootRect.top + rect.height / 2),
      scale: origin.width / rect.width,
      rotate: origin.rotate
    }
  }

  useLayoutEffect(() => {
    const box = boxRef.current
    const home = homeOf()

    if (!box || !home) return

    animate(
      box,
      { x: [home.x, 0], y: [home.y, 0], scale: [home.scale, 1], rotate: [home.rotate, 0] },
      { type: 'spring', stiffness: 110, damping: 19, mass: 1 }
    )
    closeRef.current?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per opening
  }, [])

  useEffect(() => {
    if (!isClosing) return

    const box = boxRef.current
    const home = homeOf()

    const flight =
      box && home && tile === originTile
        ? animate(box, { x: home.x, y: home.y, scale: home.scale, rotate: home.rotate }, { duration: 0.6, ease: EASE })
        : box
          ? animate(box, { opacity: 0, scale: 0.94 }, { duration: 0.3 })
          : null

    if (flight) flight.then(onClosed)
    else onClosed()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per closing
  }, [isClosing])

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      else if (event.key === 'ArrowLeft') onStep(-1)
      else if (event.key === 'ArrowRight') onStep(1)
    }

    window.addEventListener('keydown', handleKey)

    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose, onStep])

  const handlePrevious = () => {
    onStep(-1)
  }

  const handleNext = () => {
    onStep(1)
  }

  return (
    <div
      ref={scope}
      role='dialog'
      aria-modal='true'
      aria-label={`${work.title}, ${work.project}`}
      className='absolute inset-0 z-40 flex flex-col items-center justify-center gap-7 px-6 py-20 lg:flex-row lg:items-end lg:gap-16 lg:pb-[14vh]'
    >
      <motion.button
        type='button'
        aria-label={VIEWER.close}
        tabIndex={-1}
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: isClosing ? 0 : 1 }}
        transition={{ duration: 0.4 }}
        className='bg-background/85 absolute inset-0 cursor-zoom-out backdrop-blur-[18px]'
      />

      <div
        ref={boxRef}
        className='relative aspect-[4/3] w-[min(88vw,560px)] overflow-hidden rounded-[16px] bg-(color:--mr-mist) shadow-[0_50px_90px_-40px_rgb(20_20_18/0.55),0_14px_28px_-14px_rgb(20_20_18/0.3)] lg:w-[min(50vw,780px,calc((100dvh-15rem)*4/3))]'
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={tile}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className='absolute inset-0'
          >
            <video
              src={work.video}
              poster={work.poster}
              aria-label={`${work.title}, ${work.project}`}
              width={720}
              height={540}
              autoPlay
              muted
              loop
              playsInline
              className='absolute inset-0 size-full object-cover'
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <motion.div
        initial={{ opacity: 0, transform: 'translateY(14px)' }}
        animate={
          isClosing ? { opacity: 0, transform: 'translateY(8px)' } : { opacity: 1, transform: 'translateY(0px)' }
        }
        transition={{ duration: 0.6, delay: isClosing ? 0 : 0.35, ease: EASE }}
        className='relative flex w-full max-w-[320px] flex-col'
      >
        <div
          className={cn(LABEL, 'flex justify-between border-b border-(color:--mr-line) pb-2.5 text-(color:--mr-grey)')}
        >
          Project
          <span className='text-foreground tabular-nums'>
            {pad(tile + 1)} / {pad(WORKS.length)}
          </span>
        </div>

        <h2 className='mt-4 text-[clamp(2.2rem,4vw,3.4rem)] leading-[0.95] font-medium tracking-[-0.05em]'>
          {work.title}
        </h2>

        <div className={cn(LABEL, 'text-muted-foreground mt-4')}>
          {work.project} · {CATEGORIES[work.category]}
        </div>

        <p className='text-muted-foreground mt-5 hidden text-[15px] leading-relaxed sm:block'>{VIEWER.note}</p>

        <div className='mt-6 flex items-center gap-2 lg:mt-8'>
          <Button
            variant='ghost'
            nativeButton={false}
            render={<a href={VIEWER.license.href} />}
            className={cn(
              BUTTON_BASE,
              'bg-primary hover:bg-primary flex h-11 items-center rounded-full px-5! text-[14px] font-medium text-white shadow-[0_6px_16px_-6px_rgb(17_17_17/0.4)] hover:text-white',
              'leading-[1.5]'
            )}
          >
            {VIEWER.license.label}
          </Button>
          <Button
            type='button'
            variant='ghost'
            aria-label={VIEWER.previous}
            onClick={handlePrevious}
            className={cn(BUTTON_BASE, SQUARE_BUTTON)}
          >
            <ArrowLeftGlyph className='size-4' />
          </Button>
          <Button
            type='button'
            variant='ghost'
            aria-label={VIEWER.next}
            onClick={handleNext}
            className={cn(BUTTON_BASE, SQUARE_BUTTON)}
          >
            <ArrowRightGlyph className='size-4' />
          </Button>
        </div>
      </motion.div>

      <Button
        type='button'
        variant='ghost'
        onClick={onClose}
        render={
          <motion.button
            ref={closeRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: isClosing ? 0 : 1 }}
            transition={{ duration: 0.35, delay: isClosing ? 0 : 0.25 }}
          />
        }
        className={cn(
          BUTTON_BASE,
          LABEL,
          'text-foreground hover:text-foreground absolute top-[4.5rem] right-[calc(var(--g)+1rem)] flex h-9 items-center gap-2 hover:bg-transparent lg:top-[5.25rem] lg:right-[calc(var(--g)+1.5rem)]',
          'gap-2 leading-[1.5]'
        )}
      >
        {VIEWER.close}
        <CloseGlyph className='size-4' />
      </Button>
    </div>
  )
}

export default FrameViewer
