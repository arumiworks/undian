'use client'

import type { CSSProperties, KeyboardEvent } from 'react'

import { AnimatePresence, m } from 'motion/react'

import { cn } from '@/lib/utils'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { CampaignPhoto } from '@/components/shadcn-studio/blocks/hero-section-70/asset-artwork'
import {
  BADGE_RESET,
  CAMPAIGNS,
  EASE,
  ENTRANCE,
  FORMATS,
  GENERATE,
  WORDMARK,
  brandStyle,
  buttonClass,
  inDelay
} from '@/components/shadcn-studio/blocks/hero-section-70/data'
import type {
  AutoplayType,
  CampaignId,
  CampaignType,
  FormatId,
  PhaseType
} from '@/components/shadcn-studio/blocks/hero-section-70/data'

export type CheckState = 'off' | 'on'

// Stays still while assets generate; the Generate button carries that motion
export const FormatCheck = ({ state, className }: { state: CheckState; className?: string }) => {
  return (
    <span
      aria-hidden
      className={cn(
        'relative grid size-4 shrink-0 place-items-center rounded-[5px] transition-colors duration-300 ring-inset',
        state === 'off' && 'ring-border ring-1',
        state === 'on' && 'bg-(--cf-accent) text-(--cf-on-accent)',
        className
      )}
    >
      {state === 'on' && (
        <m.span
          className='grid place-items-center'
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
        >
          <IconPlaceholder
            lucide='CheckIcon'
            tabler='IconCheck'
            hugeicons='Tick02Icon'
            phosphor='CheckIcon'
            remixicon='RiCheckLine'
            className='size-3'
            strokeWidth={3}
          />
        </m.span>
      )}
    </span>
  )
}

type CampaignComposerProps = {
  campaign: CampaignType
  channels: FormatId[]
  phase: PhaseType
  current: FormatId | null
  generatedCount: number
  onSelectCampaign: (id: CampaignId) => void
  onToggleChannel: (id: FormatId) => void
  onHoverChannel: (id: FormatId | null) => void
  focus: FormatId | null
  onGenerate: () => void
  autoplay: AutoplayType
  onToggleAutoplay: () => void
  isNudging: boolean
}

const GLYPH: Record<FormatId, string> = {
  story: 'h-[13px] w-[8px]',
  social: 'size-[11px]',
  email: '',
  web: 'h-[9px] w-[15px]',
  mobile: 'h-[12px] w-[10px]'
}

const FormatGlyph = ({ format }: { format: FormatId }) =>
  format === 'email' ? (
    <IconPlaceholder
      lucide='MailIcon'
      tabler='IconMail'
      hugeicons='MailIcon'
      phosphor='EnvelopeIcon'
      remixicon='RiMailLine'
      className='size-[15px]'
      strokeWidth={1.8}
      aria-hidden
    />
  ) : (
    <span aria-hidden className={cn('inline-block rounded-[2.5px] border-[1.6px] border-current', GLYPH[format])} />
  )

// Two half rings sweep in turn, so the progress ring animates on transform alone
const RING_HALVES = [
  {
    side: 'right-0',
    arc: 'right-0 animate-[cf-ring-right_var(--cf-hold)_linear_both] border-t-(--cf-ring) border-r-(--cf-ring)'
  },
  {
    side: 'left-0',
    arc: 'left-0 animate-[cf-ring-left_var(--cf-hold)_linear_both] border-b-(--cf-ring) border-l-(--cf-ring)'
  }
]

const Swatches = ({
  campaign,
  autoplay,
  onSelectCampaign,
  size = 'size-10'
}: {
  campaign: CampaignType
  autoplay: AutoplayType
  onSelectCampaign: (id: CampaignId) => void
  size?: string
}) => {
  const handleKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const step =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? -1
          : 0

    if (!step) return
    event.preventDefault()

    const index = CAMPAIGNS.findIndex(item => item.id === campaign.id)
    const next = (index + step + CAMPAIGNS.length) % CAMPAIGNS.length
    const buttons = event.currentTarget.querySelectorAll('button')

    onSelectCampaign(CAMPAIGNS[next].id)
    buttons[next]?.focus()
  }

  return (
    <div role='radiogroup' aria-label='Example campaign' className='flex gap-1' onKeyDown={handleKey}>
      {CAMPAIGNS.map((item, index) => {
        const isActive = item.id === campaign.id

        return (
          <Button
            key={item.id}
            type='button'
            variant='ghost'
            role='radio'
            aria-checked={isActive}
            tabIndex={isActive ? 0 : -1}
            aria-label={`${item.name}, ${item.category}`}
            title={item.name}
            onClick={() => onSelectCampaign(item.id)}
            className={buttonClass(
              'relative shrink-0 rounded-full p-[3px]! transition-shadow duration-300 ring-inset',
              size,
              !isActive && 'ring-border hover:ring-foreground/35 ring-1'
            )}
          >
            <img
              src={item.thumb}
              alt=''
              width={120}
              height={120}
              decoding='async'
              className={cn('size-full rounded-full object-cover', ENTRANCE.swatch)}
              style={inDelay(0.62 + index * 0.05)}
            />
            {isActive && (
              <span
                key={item.id}
                aria-hidden
                className='pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_0_2.5px_var(--border)] [--cf-ring:color-mix(in_srgb,var(--cf-accent)_45%,var(--cf-accent-ink))]'
              >
                {autoplay.isOn ? (
                  RING_HALVES.map(half => (
                    <span key={half.side} className={cn('absolute top-0 h-full w-1/2 overflow-hidden', half.side)}>
                      <i
                        className={cn(
                          'absolute top-0 h-full w-[200%] transform-[rotate(-138deg)] rounded-full border-[2.5px] border-transparent motion-reduce:animate-none',
                          half.arc
                        )}
                        style={
                          {
                            '--cf-hold': `${autoplay.hold}ms`,
                            animationPlayState: autoplay.isRunning ? 'running' : 'paused'
                          } as CSSProperties
                        }
                      />
                    </span>
                  ))
                ) : (
                  <span className='absolute inset-0 rounded-full shadow-[inset_0_0_0_2.5px_var(--cf-ring)]' />
                )}
              </span>
            )}
          </Button>
        )
      })}
    </div>
  )
}

const TourButton = ({ autoplay, onToggle }: { autoplay: AutoplayType; onToggle: () => void }) => (
  <Button
    type='button'
    variant='ghost'
    onClick={onToggle}
    aria-label={autoplay.isOn ? 'Pause the automatic campaign tour' : 'Play the automatic campaign tour'}
    title={autoplay.isOn ? 'Pause tour' : 'Play tour'}
    className={buttonClass(
      'border-border text-muted-foreground hover:text-foreground grid size-7 shrink-0 place-items-center rounded-full border transition-colors'
    )}
  >
    {autoplay.isOn ? (
      <IconPlaceholder
        lucide='PauseIcon'
        tabler='IconPlayerPause'
        hugeicons='PauseIcon'
        phosphor='PauseIcon'
        remixicon='RiPauseLine'
        className='size-2.5 fill-current'
        aria-hidden
      />
    ) : (
      <IconPlaceholder
        lucide='PlayIcon'
        tabler='IconPlayerPlay'
        hugeicons='PlayIcon'
        phosphor='PlayIcon'
        remixicon='RiPlayLine'
        className='size-2.5 translate-x-px fill-current'
        aria-hidden
      />
    )}
  </Button>
)

type GenerateButtonProps = {
  phase: PhaseType
  label: string
  meta?: string
  progress: number
  isNudging: boolean
  onGenerate: () => void
  className: string
  radius: string
}

const NUDGE_PAUSE =
  'group-hover/nudge:[animation-play-state:paused] group-data-[active=false]/hero:[animation-play-state:paused] motion-reduce:animate-none'

const NUDGE = `animate-[cf-nudge_1.6s_cubic-bezier(0.33,1,0.68,1)_1.4s_infinite] hover:[animation-play-state:paused] group-data-[active=false]/hero:[animation-play-state:paused] motion-reduce:animate-none`

const NUDGE_RING = `animate-[cf-nudge-ring_1.6s_cubic-bezier(0.22,1,0.36,1)_1.4s_infinite] opacity-0 ${NUDGE_PAUSE}`

const NUDGE_WAND = `animate-[cf-nudge-wand_1.6s_ease-in-out_1.4s_infinite] ${NUDGE_PAUSE}`

const GenerateButton = ({
  phase,
  label,
  meta,
  progress,
  isNudging,
  onGenerate,
  className,
  radius
}: GenerateButtonProps) => (
  <div className={cn('group/nudge relative', isNudging && NUDGE)}>
    {isNudging && (
      <span aria-hidden className={cn('absolute inset-0 border-2 border-(--cf-accent)', NUDGE_RING, radius)} />
    )}
    <Button
      type='button'
      variant='ghost'
      onClick={onGenerate}
      disabled={phase === 'generating'}
      render={<m.button whileTap={{ scale: 0.985 }} />}
      className={buttonClass(
        'group relative flex items-center justify-start overflow-hidden bg-(--cf-accent) font-medium text-(--cf-on-accent) transition-[filter] hover:brightness-95 disabled:cursor-progress',
        radius,
        className
      )}
    >
      {/* scaleX keeps the fill on the compositor */}
      <m.span
        aria-hidden
        className='absolute inset-0 origin-left bg-(--cf-on-accent)/15'
        initial={false}
        animate={{ scaleX: progress, opacity: phase === 'ready' ? 0 : 1 }}
        transition={{ duration: 0.5, ease: EASE }}
      />
      <span className='relative flex items-center gap-2'>
        {phase === 'ready' ? (
          <IconPlaceholder
            lucide='RotateCcwIcon'
            tabler='IconRotate'
            hugeicons='UndoIcon'
            phosphor='ArrowCounterClockwiseIcon'
            remixicon='RiResetLeftLine'
            className='size-[17px]'
            aria-hidden
          />
        ) : (
          <span aria-hidden className={cn('grid', isNudging && NUDGE_WAND)}>
            <IconPlaceholder
              lucide='WandSparklesIcon'
              tabler='IconWand'
              hugeicons='WandSparkles'
              phosphor='MagicWand'
              remixicon='RiMagicLine'
              className='size-[17px]'
              aria-hidden
            />
          </span>
        )}
        <AnimatePresence mode='wait' initial={false}>
          <m.span
            key={label}
            className='whitespace-nowrap'
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            {label}
          </m.span>
        </AnimatePresence>
      </span>
      {meta && (
        <span className='relative ml-auto flex items-center gap-2 text-[13px] whitespace-nowrap opacity-70'>
          {/* On the narrowest phones the status line below already gives the count, so the label keeps its one line */}
          <span className='tabular-nums max-[399px]:hidden'>{meta}</span>
          <IconPlaceholder
            lucide='ArrowRightIcon'
            tabler='IconArrowRight'
            hugeicons='ArrowRight02Icon'
            phosphor='ArrowRightIcon'
            remixicon='RiArrowRightLine'
            className='size-4 transition-transform duration-200 group-hover:translate-x-0.5'
            aria-hidden
          />
        </span>
      )}
    </Button>
  </div>
)

const CampaignComposer = ({
  campaign,
  channels,
  phase,
  current,
  generatedCount,
  onSelectCampaign,
  onToggleChannel,
  onHoverChannel,
  focus,
  onGenerate,
  autoplay,
  onToggleAutoplay,
  isNudging
}: CampaignComposerProps) => {
  const isGenerating = phase === 'generating'
  const total = channels.length
  const seconds = Math.max(1, Math.round((GENERATE.startDelay + total * GENERATE.step) / 1000))
  const currentFormat = FORMATS.find(format => format.id === current)
  const progress = isGenerating ? generatedCount / total : phase === 'ready' ? 1 : 0

  const status = isGenerating
    ? `${generatedCount} of ${total} ready · ${currentFormat?.status ?? 'Preparing the brief'}`
    : phase === 'ready'
      ? `${total} ${total === 1 ? 'asset' : 'assets'} ready · hover one to inspect it`
      : `${total} ${total === 1 ? 'format' : 'formats'} selected · about ${seconds} ${seconds === 1 ? 'second' : 'seconds'}`

  const longLabel = isGenerating
    ? `Adapting ${currentFormat?.chip ?? 'assets'}…`
    : phase === 'ready'
      ? 'Regenerate assets'
      : 'Generate campaign assets'

  const channelProps = (id: FormatId) => ({
    type: 'button' as const,
    'aria-pressed': channels.includes(id),
    disabled: isGenerating,
    onClick: () => onToggleChannel(id),
    onPointerEnter: () => onHoverChannel(id),
    onPointerLeave: () => onHoverChannel(null),
    onFocus: () => onHoverChannel(id),
    onBlur: () => onHoverChannel(null)
  })

  const statusLine = (className: string) => (
    <p aria-live='polite' className={cn('text-muted-foreground text-[12.5px]', className)}>
      {status}
    </p>
  )

  return (
    <Card
      role='region'
      aria-label='Campaign generator'
      className='bg-card ring-border relative block overflow-visible rounded-[24px] p-3 text-base leading-[1.5] shadow-[0_1px_2px_rgba(0,0,0,0.05),0_28px_56px_-32px_rgba(0,0,0,0.4)] ring-1'
    >
      {/* These breakpoints keep every format row on one line on narrow phones */}
      <div className='grid grid-cols-[104px_minmax(0,1fr)] gap-3 min-[380px]:grid-cols-[128px_minmax(0,1fr)]'>
        <div className='relative aspect-4/5 overflow-hidden rounded-[16px] bg-black'>
          <AnimatePresence initial={false}>
            <m.div
              key={campaign.id}
              className='@container absolute inset-0'
              style={brandStyle(campaign)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
            >
              <CampaignPhoto campaign={campaign} focus={campaign.focus.social} />
              <div className='absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-(--b-scrim) to-transparent' />
              <div className='absolute inset-x-[8cqw] bottom-[8cqw] text-(--b-on-photo)'>
                <p className={cn(WORDMARK, '[--wm-size:20cqw]')}>{campaign.wordmark.text}</p>
                <p className='mt-[3cqw] truncate text-[8.5cqw] opacity-85'>{campaign.campaign}</p>
              </div>
            </m.div>
          </AnimatePresence>
          <Badge
            variant='ghost'
            className={cn(
              BADGE_RESET,
              'absolute top-2 left-2 bg-white/90 px-2 py-0.5 text-[10.5px] font-semibold text-[#141414]',
              'leading-[1.5]'
            )}
          >
            Master
          </Badge>
        </div>

        <div className='flex flex-col'>
          <p className='text-muted-foreground px-2 pt-1 pb-1.5 text-[11.5px] font-semibold tracking-[0.12em] uppercase'>
            Adapt into
          </p>
          {FORMATS.map(format => {
            const isOn = channels.includes(format.id)

            return (
              <Button
                key={format.id}
                variant='ghost'
                {...channelProps(format.id)}
                className={buttonClass(
                  'hover:bg-background flex h-[30px] items-center justify-start gap-2.5 rounded-[9px] px-2! text-[13.5px] font-medium transition-colors disabled:cursor-not-allowed',
                  isOn ? 'text-foreground' : 'text-muted-foreground/60',
                  focus === format.id && 'bg-background'
                )}
              >
                <FormatCheck state={isOn ? 'on' : 'off'} />
                <span className='grid w-4 place-items-center max-[379px]:hidden'>
                  <FormatGlyph format={format.id} />
                </span>
                {format.chip}

                <span className='text-muted-foreground ml-auto text-[11.5px] font-normal whitespace-nowrap'>
                  {format.ratio}
                </span>
              </Button>
            )
          })}
        </div>
      </div>

      <div className='mt-3 flex items-center justify-between gap-3 px-1'>
        <Swatches campaign={campaign} autoplay={autoplay} onSelectCampaign={onSelectCampaign} size='size-9' />
        <TourButton autoplay={autoplay} onToggle={onToggleAutoplay} />
      </div>

      <div className='mt-3'>
        <GenerateButton
          phase={phase}
          label={longLabel}
          meta={isGenerating ? `${generatedCount}/${total}` : `${total} ${total === 1 ? 'format' : 'formats'}`}
          progress={progress}
          isNudging={isNudging}
          onGenerate={onGenerate}
          radius='rounded-[16px]'
          className='h-[52px] w-full pr-4! pl-5! text-[15px]'
        />
      </div>
      {statusLine('px-1 pt-2')}
    </Card>
  )
}

export default CampaignComposer
