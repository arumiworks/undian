'use client'

// React Imports
import { useEffect, useRef } from 'react'

// Third-party Imports
import { AnimatePresence, m } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { Button } from '@/components/ui/button'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Data Imports
import { DISPLAY, KEY, MONO, WORK } from '@/components/shadcn-studio/blocks/hero-section-58/data'
import type { BoxType } from '@/components/shadcn-studio/blocks/hero-section-58/data'

type SectionPreviewProps = {
  index: number | null
  from: BoxType | null
  to: BoxType | null
  width: number
  height: number
  onClose: () => void
  onStep: (direction: 1 | -1) => void
}

const ease = [0.22, 1, 0.36, 1] as const

const SQUARE =
  'text-foreground size-11 rounded-[13px] border-0 p-0! text-base leading-[1.5] font-normal transition-transform ease-[ease] hover:-translate-y-0.5 hover:bg-[#f3f2ee] active:not-aria-[haspopup]:translate-y-0 focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground'

const IMAGE_ASPECT = 600 / 960

const BAR_HEIGHT = 36

const windowBox = (width: number, height: number): BoxType => {
  const w = Math.min(width * 0.66, 940, (height - 190 - BAR_HEIGHT) / IMAGE_ASPECT)
  const h = w * IMAGE_ASPECT + BAR_HEIGHT

  return { left: (width - w) / 2, top: Math.max(16, (height - h) / 2 - 44), width: w, height: h }
}

const SectionPreview = ({ index, from, to, width, height, onClose, onStep }: SectionPreviewProps) => {
  const closeRef = useRef<HTMLButtonElement>(null)
  const returnRef = useRef<Element | null>(null)

  const work = index === null ? null : WORK[index]
  const target = windowBox(width, height)

  useEffect(() => {
    if (index === null) return

    returnRef.current = returnRef.current ?? document.activeElement
    closeRef.current?.focus({ preventScroll: true })
  }, [index])

  useEffect(() => {
    if (index !== null) return

    if (returnRef.current instanceof HTMLElement) returnRef.current.focus({ preventScroll: true })

    returnRef.current = null
  }, [index])

  useEffect(() => {
    if (index === null) return

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      else if (event.key === 'ArrowRight') onStep(1)
      else if (event.key === 'ArrowLeft') onStep(-1)
    }

    window.addEventListener('keydown', handleKey)

    return () => window.removeEventListener('keydown', handleKey)
  }, [index, onClose, onStep])

  return (
    <AnimatePresence custom={to}>
      {work && from && (
        <m.div
          key='preview'
          className='absolute inset-0 z-300'
          role='dialog'
          aria-modal='true'
          aria-label={`${work.name}, ${work.kind}`}
        >
          <m.button
            type='button'
            aria-label='Close preview'
            tabIndex={-1}
            onClick={onClose}
            className='bg-background/90 absolute inset-0 cursor-default'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          />

          <m.div
            className='absolute flex flex-col overflow-hidden rounded-[16px] bg-white shadow-[0_0_0_1px_rgb(17_17_20/0.08),0_50px_90px_-40px_rgb(30_28_20/0.55)]'
            variants={{ start: from, open: target, back: (box: BoxType | null) => box ?? from }}
            initial='start'
            animate='open'
            exit='back'
            transition={{ duration: 0.5, ease }}
          >
            <div className='border-border flex h-9 shrink-0 items-center gap-2 border-b bg-[#fbfaf8] px-4'>
              <span className='size-2.5 rounded-full bg-[#e7e5df]' />
              <span className='size-2.5 rounded-full bg-[#e7e5df]' />
              <span className='size-2.5 rounded-full bg-[#e7e5df]' />
              <span
                className={cn(MONO, 'ml-3 truncate rounded-md bg-[#f1efea] px-3 py-1 text-[11px] text-(--or-grey)')}
              >
                orrery.studio/work/{work.slug}
              </span>
            </div>
            <div className='relative min-h-0 flex-1 overflow-hidden'>
              <AnimatePresence initial={false}>
                <m.img
                  key={work.slug}
                  src={work.image}
                  alt={work.alt}
                  width={960}
                  height={600}
                  draggable={false}
                  className='absolute inset-0 size-full object-cover object-top'
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease }}
                />
              </AnimatePresence>
            </div>
          </m.div>

          <m.div
            className='absolute flex flex-wrap items-center justify-between gap-4'
            style={{ left: target.left, top: target.top + target.height + 18, width: target.width }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6, transition: { duration: 0.12 } }}
            transition={{ duration: 0.4, delay: 0.15, ease }}
          >
            <div className='flex flex-wrap items-baseline gap-x-3 gap-y-1'>
              <p className={cn(DISPLAY, 'text-[22px] font-bold tracking-[-0.02em]')}>{work.name}</p>
              <p className='text-muted-foreground text-[15px]'>{work.kind}</p>
            </div>
            <div className='flex items-center gap-2'>
              <Button
                type='button'
                variant='ghost'
                onClick={() => onStep(-1)}
                aria-label='Previous section'
                className={cn(KEY, SQUARE)}
              >
                <IconPlaceholder
                  lucide='ArrowLeftIcon'
                  tabler='IconArrowLeft'
                  hugeicons='ArrowLeft02Icon'
                  phosphor='ArrowLeftIcon'
                  remixicon='RiArrowLeftLine'
                  aria-hidden
                  className='size-4'
                />
              </Button>
              <Button
                type='button'
                variant='ghost'
                onClick={() => onStep(1)}
                aria-label='Next section'
                className={cn(KEY, SQUARE)}
              >
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                  aria-hidden
                  className='size-4'
                />
              </Button>
              <Button
                render={<a href='#work' />}
                nativeButton={false}
                className='group bg-foreground text-primary-foreground focus-visible:outline-foreground h-11 gap-2 rounded-[13px] border-0 px-4! text-[14px] leading-[1.5] font-medium focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid active:not-aria-[haspopup]:translate-y-0'
              >
                Open section
                <span className='bg-primary grid size-7 place-items-center rounded-[9px] text-white'>
                  <IconPlaceholder
                    lucide='ArrowUpRightIcon'
                    tabler='IconArrowUpRight'
                    hugeicons='ArrowUpRight01Icon'
                    phosphor='ArrowUpRightIcon'
                    remixicon='RiArrowRightUpLine'
                    aria-hidden
                    className='size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                  />
                </span>
              </Button>
              <Button
                ref={closeRef}
                type='button'
                variant='ghost'
                onClick={onClose}
                aria-label='Close preview'
                className={cn(KEY, SQUARE)}
              >
                <IconPlaceholder
                  lucide='XIcon'
                  tabler='IconX'
                  hugeicons='Cancel01Icon'
                  phosphor='XIcon'
                  remixicon='RiCloseLine'
                  aria-hidden
                  className='size-4'
                />
              </Button>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  )
}

export default SectionPreview
