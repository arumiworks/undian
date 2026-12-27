'use client'

import type { CSSProperties } from 'react'

import { AnimatePresence, m } from 'motion/react'

import { cn } from '@/lib/utils'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { AssetArtwork, CampaignPhoto } from '@/components/shadcn-studio/blocks/hero-section-70/asset-artwork'
import { FormatCheck } from '@/components/shadcn-studio/blocks/hero-section-70/campaign-composer'
import {
  BADGE_RESET,
  BRAND_TYPE,
  CAMPAIGNS,
  EASE,
  ENTRANCE,
  FORMATS,
  STAGE,
  WORDMARK,
  brandStyle,
  buttonClass,
  cropFrameOnMaster,
  inDelay
} from '@/components/shadcn-studio/blocks/hero-section-70/data'
import type {
  CampaignType,
  FormatId,
  FormatType,
  PhaseType
} from '@/components/shadcn-studio/blocks/hero-section-70/data'

// Remaps the page tokens, so text, wireframes and outlines follow the canvas palette
const CANVAS_SCOPE =
  '[--cf-canvas:var(--cf-cv-surface)] [--background:var(--cf-cv-card)] [--border:var(--cf-cv-line)] [--card-foreground:var(--cf-cv-ink)] [--card:var(--cf-cv-card)] [--foreground:var(--cf-cv-ink)] [--muted-foreground:var(--cf-cv-grey)]'

const STAGE_GRID =
  'relative grid grid-cols-[minmax(0,1fr)] gap-[18px] sm:grid-cols-[minmax(0,0.4fr)_minmax(0,1fr)_minmax(0,0.48fr)] sm:gap-x-[clamp(12px,1.5vw,20px)] sm:gap-y-[clamp(12px,1.3vw,18px)]'

// Side padding keeps the scroll box from clipping the selection outline
const OUTPUTS_ROW =
  '-mx-3 flex snap-x snap-mandatory scroll-px-3 items-start gap-3.5 overflow-x-auto px-3 pt-1.5 pb-3.5 [scrollbar-width:none] sm:contents'

const TOOLBAR_BUTTON = buttonClass(
  'text-foreground enabled:hover:bg-card/80 flex h-9 items-center gap-1.5 rounded-full px-3! text-[12.5px] font-medium transition-[background-color,opacity] disabled:opacity-35'
)

const FormatIcon = ({ format }: { format: FormatId }) => {
  if (format === 'story')
    return (
      <IconPlaceholder
        lucide='RectangleVerticalIcon'
        tabler='IconRectangleVertical'
        hugeicons='RectangularIcon'
        phosphor='RectangleIcon'
        remixicon='RiRectangleLine'
        className='size-4'
        strokeWidth={1.8}
        aria-hidden
      />
    )
  if (format === 'social')
    return (
      <IconPlaceholder
        lucide='SquareIcon'
        tabler='IconSquare'
        hugeicons='SquareIcon'
        phosphor='SquareIcon'
        remixicon='RiSquareLine'
        className='size-4'
        strokeWidth={1.8}
        aria-hidden
      />
    )
  if (format === 'email')
    return (
      <IconPlaceholder
        lucide='MailIcon'
        tabler='IconMail'
        hugeicons='MailIcon'
        phosphor='EnvelopeIcon'
        remixicon='RiMailLine'
        className='size-4'
        strokeWidth={1.8}
        aria-hidden
      />
    )
  if (format === 'web')
    return (
      <IconPlaceholder
        lucide='MonitorIcon'
        tabler='IconDeviceDesktop'
        hugeicons='ComputerIcon'
        phosphor='MonitorIcon'
        remixicon='RiComputerLine'
        className='size-4'
        strokeWidth={1.8}
        aria-hidden
      />
    )

  return (
    <IconPlaceholder
      lucide='SmartphoneIcon'
      tabler='IconDeviceMobile'
      hugeicons='SmartPhone01Icon'
      phosphor='DeviceMobileCameraIcon'
      remixicon='RiSmartphoneLine'
      className='size-4'
      strokeWidth={1.8}
      aria-hidden
    />
  )
}

// Sized in container units, so the sketch scales with its artboard
const Bone = ({ className }: { className: string }) => <span className={cn('bg-foreground/[0.07] block', className)} />

const StorySketch = () => (
  <div className='flex size-full flex-col p-[4cqw]'>
    <div className='flex gap-[1.4cqw]'>
      <Bone className='h-[0.9cqw] flex-1 rounded-full' />
      <Bone className='h-[0.9cqw] flex-1 rounded-full' />
      <Bone className='h-[0.9cqw] flex-1 rounded-full' />
    </div>
    <div className='mt-[3cqw] flex items-center gap-[2cqw]'>
      <Bone className='size-[8cqw] rounded-full' />
      <Bone className='h-[3cqw] w-[34%] rounded-full' />
    </div>
    <div className='mt-auto px-[3cqw]'>
      <Bone className='h-[2.6cqw] w-[30%] rounded-full' />
      <Bone className='mt-[3cqw] h-[11cqw] w-[72%] rounded-[2cqw]' />
      <Bone className='mt-[2.4cqw] h-[5cqw] w-[56%] rounded-full' />
      <Bone className='mx-auto mt-[7cqw] h-[10cqw] w-[44%] rounded-full' />
    </div>
  </div>
)

const SocialSketch = () => (
  <div className='flex size-full flex-col'>
    <div className='flex h-[13cqw] items-center gap-[2.4cqw] px-[3.6cqw]'>
      <Bone className='size-[7.6cqw] rounded-full' />
      <Bone className='h-[3cqw] w-[32%] rounded-full' />
    </div>
    <Bone className='aspect-square w-full' />
    <div className='flex gap-[3.4cqw] px-[3.6cqw] pt-[4cqw]'>
      <Bone className='size-[5cqw] rounded-full' />
      <Bone className='size-[5cqw] rounded-full' />
      <Bone className='size-[5cqw] rounded-full' />
    </div>
    <Bone className='mx-[3.6cqw] mt-[3cqw] h-[3cqw] w-[66%] rounded-full' />
  </div>
)

const EmailSketch = () => (
  <div className='flex size-full flex-col'>
    <div className='px-[4cqw] pt-[4cqw]'>
      <Bone className='h-[3cqw] w-[20%] rounded-full' />
      <Bone className='mt-[3.4cqw] h-[4.6cqw] w-[78%] rounded-full' />
      <div className='mt-[3cqw] flex items-center gap-[2.2cqw]'>
        <Bone className='size-[7cqw] rounded-full' />
        <Bone className='h-[3cqw] w-[26%] rounded-full' />
      </div>
    </div>
    <Bone className='mx-auto mt-[5cqw] h-[4cqw] w-[30%] rounded-full' />
    <Bone className='mt-[4cqw] aspect-video w-full' />
    <Bone className='mx-[4.6cqw] mt-[4cqw] h-[3cqw] w-[80%] rounded-full' />
    <Bone className='mx-[4.6cqw] mt-[2cqw] h-[3cqw] w-[60%] rounded-full' />
  </div>
)

const WebSketch = () => (
  <div className='flex size-full flex-col'>
    <div className='relative flex-1'>
      <Bone className='absolute inset-y-0 right-0 w-[60%]' />
      <div className='absolute top-[3cqw] left-[3.6cqw] flex gap-[2cqw]'>
        <Bone className='h-[2.4cqw] w-[7cqw] rounded-full' />
        <Bone className='h-[2.4cqw] w-[4cqw] rounded-full' />
        <Bone className='h-[2.4cqw] w-[4cqw] rounded-full' />
      </div>
      <div className='absolute top-1/2 left-[3.6cqw] w-[30%] -translate-y-1/2'>
        <Bone className='h-[1.6cqw] w-[60%] rounded-full' />
        <Bone className='mt-[2cqw] h-[4.4cqw] w-full rounded-[1cqw]' />
        <Bone className='mt-[1.2cqw] h-[4.4cqw] w-[70%] rounded-[1cqw]' />
        <div className='mt-[3cqw] flex gap-[1.6cqw]'>
          <Bone className='h-[4.4cqw] w-[36%] rounded-full' />
          <Bone className='h-[4.4cqw] w-[30%] rounded-full' />
        </div>
      </div>
    </div>
  </div>
)

const MobileSketch = () => (
  <div className='flex size-full flex-col p-[5cqw]'>
    <div className='flex items-center gap-[2.2cqw]'>
      <Bone className='size-[7.6cqw] rounded-full' />
      <Bone className='h-[3cqw] w-[30%] rounded-full' />
      <Bone className='ml-auto h-[4.6cqw] w-[9cqw] rounded-[1.2cqw]' />
    </div>
    <div className='mt-auto'>
      <Bone className='h-[2.6cqw] w-[44%] rounded-full' />
      <Bone className='mt-[3cqw] h-[8.4cqw] w-[86%] rounded-[2cqw]' />
      <Bone className='mt-[1.8cqw] h-[8.4cqw] w-[52%] rounded-[2cqw]' />
      <Bone className='mt-[5cqw] h-[11cqw] w-full rounded-full' />
    </div>
  </div>
)

const SKETCHES = {
  story: StorySketch,
  social: SocialSketch,
  email: EmailSketch,
  web: WebSketch,
  mobile: MobileSketch
}

const SlotSkeleton = ({ format }: { format: FormatId }) => {
  const Sketch = SKETCHES[format]

  return (
    <div aria-hidden className='@container absolute inset-0'>
      <Sketch />
    </div>
  )
}

type MasterCreativeProps = {
  campaign: CampaignType
  frame: FormatType | null
  isPriority: boolean
}

const MasterCreative = ({ campaign, frame, isPriority }: MasterCreativeProps) => {
  const photoAspect = campaign.photoWidth / campaign.photoHeight

  const crop = frame
    ? cropFrameOnMaster(
        photoAspect,
        STAGE.masterAspect,
        campaign.focus.master,
        frame.imageAspect,
        campaign.focus[frame.id]
      )
    : null

  return (
    <div className='sm:col-start-2 sm:row-start-1 sm:self-end'>
      <div className='mb-2 flex h-6 items-center justify-between gap-2'>
        <p className='flex items-center gap-1.5 text-[13px] font-semibold'>
          <IconPlaceholder
            lucide='LayersIcon'
            tabler='IconStack2'
            hugeicons='Layers01Icon'
            phosphor='StackIcon'
            remixicon='RiStackLine'
            className='size-3.5'
            aria-hidden
          />
          Master campaign
        </p>
        <Badge
          variant='ghost'
          className={cn(
            BADGE_RESET,
            'bg-card/80 text-muted-foreground border-border border px-2 py-0.5 text-[11px] font-medium',
            'leading-[1.5]'
          )}
        >
          Source
        </Badge>
      </div>

      <div className='relative'>
        <div aria-hidden className='absolute inset-x-[6%] -bottom-3 h-1/2 rounded-[28px] bg-black/25 blur-2xl' />
        <div
          className='relative overflow-hidden rounded-[18px] shadow-[0_1px_2px_rgba(28,26,23,0.12),0_24px_44px_-24px_rgba(28,26,23,0.45)] ring-1 ring-black/5'
          style={{ aspectRatio: STAGE.masterAspect }}
        >
          {/* A separate wrapper, so the entrance zoom doesn't interfere with the cross-fade */}
          <div className={cn('absolute inset-0', ENTRANCE.zoom)} style={inDelay(0.15)}>
            <AnimatePresence initial={false}>
              <m.div
                key={campaign.id}
                className='@container absolute inset-0 bg-(--b-secondary)'
                style={brandStyle(campaign)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
              >
                <CampaignPhoto
                  campaign={campaign}
                  focus={campaign.focus.master}
                  alt={`${campaign.name} ${campaign.campaign} master campaign`}
                  isPriority={isPriority}
                />
                <div className='absolute inset-x-0 bottom-0 h-[62%] bg-linear-to-t from-(--b-scrim) to-transparent' />
                <div className='absolute inset-x-0 top-0 h-[22%] bg-linear-to-b from-black/25 to-transparent' />

                <div className='absolute inset-x-[5.5cqw] top-[4.6cqw] flex items-center justify-between text-[2.5cqw] font-medium tracking-[0.18em] text-white uppercase'>
                  <span>{campaign.season}</span>
                  <span className='opacity-85'>{campaign.url}</span>
                </div>

                {/* A campaign switch remounts this, which replays the entrance */}
                <div
                  className={cn('absolute inset-x-[5.5cqw] bottom-[5cqw] text-(--b-on-photo)', ENTRANCE.rise)}
                  style={inDelay(0.12)}
                >
                  <p className={cn(WORDMARK, '[--wm-size:16cqw]')}>{campaign.wordmark.text}</p>
                  <p className={cn(BRAND_TYPE, 'mt-[2.2cqw] text-[5.4cqw] leading-[1.05]')}>{campaign.campaign}</p>
                  <p className='mt-[1.4cqw] text-[2.6cqw] opacity-85'>{campaign.copy.tagline}</p>
                </div>
              </m.div>
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {frame && crop && (
              <m.div
                key={`${campaign.id}-${frame.id}`}
                aria-hidden
                className='pointer-events-none absolute rounded-[6px] border border-white/60'
                style={crop}
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28, ease: EASE }}
              >
                <span className='absolute -top-px -left-px size-4 rounded-tl-[6px] border-t-2 border-l-2 border-white' />
                <span className='absolute -top-px -right-px size-4 rounded-tr-[6px] border-t-2 border-r-2 border-white' />
                <span className='absolute -bottom-px -left-px size-4 rounded-bl-[6px] border-b-2 border-l-2 border-white' />
                <span className='absolute -right-px -bottom-px size-4 rounded-br-[6px] border-r-2 border-b-2 border-white' />
                <span className='absolute top-1.5 left-1.5 rounded-[8px] bg-white px-1.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-[#141414]'>
                  {frame.chip} crop
                </span>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

type SlotState = 'off' | 'empty' | 'generating' | 'ready'

type ChannelAssetProps = {
  format: FormatType
  campaign: CampaignType
  state: SlotState
  isFocused: boolean
  isPinned: boolean
  onFocusFormat: (id: FormatId | null) => void
  onPin: (id: FormatId) => void
  isLocked: boolean
  onToggle: (id: FormatId) => void
}

const ARRIVAL: Record<FormatId, { x: number; y: number }> = {
  story: { x: 28, y: 0 },
  mobile: { x: 28, y: -12 },
  social: { x: -28, y: 0 },
  email: { x: -28, y: -12 },
  web: { x: 0, y: -24 }
}

const SLOT_CLASS: Record<FormatId, string> = {
  story: 'w-[150px] sm:col-start-1 sm:row-start-1 sm:self-end',
  social: 'w-[196px] sm:col-start-3 sm:row-start-1 sm:self-end',
  email: 'w-[200px] sm:col-start-3 sm:row-start-2 sm:self-start',
  web: 'w-[300px] sm:col-start-2 sm:row-start-2 sm:self-start',
  mobile: 'w-[180px] sm:col-start-1 sm:row-start-2 sm:self-start'
}

const ChannelAsset = ({
  format,
  campaign,
  state,
  isFocused,
  isPinned,
  onFocusFormat,
  onPin,
  isLocked,
  onToggle
}: ChannelAssetProps) => {
  const isReady = state === 'ready'
  const isOutlined = isFocused && isReady
  const arrival = ARRIVAL[format.id]
  const order = FORMATS.findIndex(item => item.id === format.id)

  return (
    <div
      className={cn('@container/slot shrink-0 snap-start sm:w-auto sm:shrink', SLOT_CLASS[format.id], ENTRANCE.arrive)}
      style={
        {
          ...inDelay(0.45 + order * 0.07),
          '--cf-in-x': `${arrival.x * 0.8}px`,
          '--cf-in-y': `${arrival.y * 0.8}px`
        } as CSSProperties
      }
    >
      <div className='mb-2 flex h-6 items-center justify-between gap-2'>
        <Button
          type='button'
          variant='ghost'
          aria-pressed={state !== 'off'}
          aria-label={state === 'off' ? `Select ${format.label}` : `Deselect ${format.label}`}
          disabled={isLocked}
          onClick={() => onToggle(format.id)}
          className={buttonClass(
            '-mx-1 flex min-w-0 shrink items-center justify-start gap-1.5 rounded-[8px] px-1! text-[13px] font-semibold transition-opacity duration-300',
            state === 'off' && 'opacity-50 hover:opacity-80'
          )}
        >
          <FormatCheck state={state === 'off' ? 'off' : 'on'} />
          <span className='truncate'>{format.chip}</span>
          <span className='text-muted-foreground font-normal @max-[150px]/slot:hidden'>{format.ratio}</span>
        </Button>
        <AnimatePresence>
          {state === 'generating' && (
            <m.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className='text-muted-foreground shrink-0 text-[12px]'
            >
              Adapting…
            </m.span>
          )}
        </AnimatePresence>
      </div>

      <div className='relative'>
        <div
          aria-hidden
          className={cn(
            'absolute inset-0 rounded-[14px] shadow-[0_1px_2px_rgba(28,26,23,0.1),0_14px_28px_-18px_rgba(28,26,23,0.4)] transition-opacity duration-500',
            !isReady && 'opacity-0'
          )}
        />
        <m.div
          aria-hidden
          className='border-primary pointer-events-none absolute -inset-[5px] rounded-[18px] border-2'
          initial={false}
          animate={{ opacity: isOutlined ? 1 : 0 }}
          transition={{ duration: 0.2 }}
        />

        <div
          className={cn(
            'relative overflow-hidden rounded-[14px] transition-[background-color,box-shadow] duration-500',
            isReady ? 'bg-white' : 'bg-card/55 ring-1 ring-black/[0.06] ring-inset'
          )}
          style={{ aspectRatio: format.slotAspect }}
        >
          <div
            className={cn(
              'absolute inset-0 transition-opacity duration-300',
              isReady && 'opacity-0',
              state === 'off' && 'opacity-40'
            )}
          >
            <SlotSkeleton format={format.id} />
          </div>
          {state === 'off' && (
            <Badge
              variant='ghost'
              className={cn(
                BADGE_RESET,
                'bg-card text-muted-foreground absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 text-[11px] font-medium shadow-[0_1px_3px_0_rgb(0_0_0/0.1),0_1px_2px_-1px_rgb(0_0_0/0.1)]',
                'leading-[1.5]'
              )}
            >
              Not selected
            </Badge>
          )}

          {state === 'generating' && (
            <m.div
              aria-hidden
              className='absolute inset-y-0 left-0 w-2/3 bg-linear-to-r from-transparent via-white/80 to-transparent'
              initial={{ x: '-100%' }}
              animate={{ x: '160%' }}
              transition={{ duration: 0.7, ease: 'easeInOut' }}
            />
          )}

          {/* initial={false}: a preview that already exists paints with its slot; only later ones animate in */}
          <AnimatePresence initial={false}>
            {isReady && (
              <m.div
                key='ready'
                aria-hidden
                className='absolute inset-0'
                initial={{ opacity: 0, x: arrival.x, y: arrival.y, scale: 0.94 }}
                animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.55, ease: EASE }}
              >
                <AnimatePresence initial={false}>
                  <m.div
                    key={campaign.id}
                    className='absolute inset-0'
                    style={brandStyle(campaign)}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                  >
                    <AssetArtwork format={format.id} campaign={campaign} />
                  </m.div>
                </AnimatePresence>

                <m.div
                  className='absolute inset-0 bg-white'
                  initial={{ opacity: 0.7 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                />
              </m.div>
            )}
          </AnimatePresence>

          {/* The artwork needs block layout, so the control overlays it instead of wrapping it */}
          <Button
            type='button'
            variant='ghost'
            disabled={!isReady}
            aria-pressed={isReady ? isPinned : undefined}
            aria-label={isReady ? `Inspect the ${format.label}` : `${format.label}, not generated yet`}
            onPointerEnter={() => isReady && onFocusFormat(format.id)}
            onPointerLeave={() => onFocusFormat(null)}
            onFocus={() => onFocusFormat(format.id)}
            onBlur={() => onFocusFormat(null)}
            onClick={() => onPin(format.id)}
            className={buttonClass('absolute inset-0 h-full rounded-[14px]')}
          />
        </div>
      </div>
    </div>
  )
}

type CampaignCanvasProps = {
  campaign: CampaignType
  channels: FormatId[]
  phase: PhaseType
  current: FormatId | null
  generated: FormatId[]
  focus: FormatId | null
  pinned: FormatId | null
  isFirstCampaign: boolean
  onFocusFormat: (id: FormatId | null) => void
  onPin: (id: FormatId) => void
  onToggleChannel: (id: FormatId) => void
  onReplay: () => void
  onReset: () => void
}

const CampaignCanvas = ({
  campaign,
  channels,
  phase,
  current,
  generated,
  focus,
  pinned,
  isFirstCampaign,
  onFocusFormat,
  onPin,
  onToggleChannel,
  onReplay,
  onReset
}: CampaignCanvasProps) => {
  const frameId = current ?? focus
  const frame = FORMATS.find(format => format.id === frameId) ?? null
  const inspected = FORMATS.find(format => format.id === (current ?? focus)) ?? null
  const readyCount = generated.filter(id => channels.includes(id)).length

  const slotState = (id: FormatId): SlotState => {
    if (!channels.includes(id)) return 'off'
    if (generated.includes(id)) return 'ready'
    if (current === id) return 'generating'

    return 'empty'
  }

  const toolbarStatus =
    phase === 'generating'
      ? `Generating ${readyCount + 1} of ${channels.length}`
      : phase === 'ready'
        ? `${readyCount} ${readyCount === 1 ? 'asset' : 'assets'} ready`
        : `${channels.length} of ${FORMATS.length} selected`

  const inspectorKey = inspected ? `${inspected.id}-${current ? 'gen' : 'focus'}` : phase

  return (
    <Card
      role='region'
      aria-label='Campaign canvas'
      className={cn(
        CANVAS_SCOPE,
        'ring-border text-foreground relative block overflow-visible rounded-[28px] bg-(--cf-canvas) p-3 text-base leading-[1.5] shadow-[0_1px_2px_rgba(28,26,23,0.06),0_40px_70px_-44px_rgba(28,26,23,0.45)] ring-1 sm:p-4'
      )}
    >
      <div aria-hidden className='pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]'>
        {CAMPAIGNS.map(item => (
          <m.div
            key={item.id}
            className='absolute top-[8%] left-[18%] h-[70%] w-[64%] rounded-full'
            style={{
              background: `radial-gradient(closest-side, color-mix(in srgb, ${item.colors.primary} ${STAGE.glow * 100}%, transparent), transparent)`
            }}
            initial={false}
            animate={{ opacity: item.id === campaign.id ? 1 : 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        ))}
      </div>

      <div className='relative mb-3 flex h-9 items-center justify-between gap-3 px-1'>
        <p className='flex min-w-0 items-center gap-2 text-[13px]'>
          <img
            src={campaign.thumb}
            alt=''
            width={120}
            height={120}
            decoding='async'
            className='size-5 shrink-0 rounded-full object-cover ring-1 ring-black/10'
          />
          <span className='font-semibold'>{campaign.name}</span>
          <span className='text-muted-foreground truncate'>/ {campaign.campaign}</span>
        </p>

        <div className='flex shrink-0 items-center gap-1'>
          <span className='text-muted-foreground mr-1.5 hidden text-[12.5px] tabular-nums sm:inline' aria-live='polite'>
            {toolbarStatus}
          </span>
          <Button
            type='button'
            variant='ghost'
            onClick={onReplay}
            disabled={phase !== 'ready'}
            className={TOOLBAR_BUTTON}
          >
            <IconPlaceholder
              lucide='RotateCcwIcon'
              tabler='IconRotate'
              hugeicons='UndoIcon'
              phosphor='ArrowCounterClockwiseIcon'
              remixicon='RiResetLeftLine'
              className='size-3.5'
              aria-hidden
            />
            Replay
          </Button>
          <Button
            type='button'
            variant='ghost'
            onClick={onReset}
            disabled={phase === 'idle'}
            className={TOOLBAR_BUTTON}
          >
            <IconPlaceholder
              lucide='Undo2Icon'
              tabler='IconArrowBackUp'
              hugeicons='Undo03Icon'
              phosphor='ArrowUUpLeftIcon'
              remixicon='RiArrowGoBackLine'
              className='size-3.5'
              aria-hidden
            />
            Reset
          </Button>
        </div>
      </div>

      <div className={STAGE_GRID}>
        <MasterCreative campaign={campaign} frame={frame} isPriority={isFirstCampaign} />
        <div className={OUTPUTS_ROW}>
          {FORMATS.map(format => (
            <ChannelAsset
              key={format.id}
              format={format}
              campaign={campaign}
              state={slotState(format.id)}
              isFocused={focus === format.id}
              isPinned={pinned === format.id}
              onFocusFormat={onFocusFormat}
              onPin={onPin}
              isLocked={phase === 'generating' || (channels.length === 1 && channels.includes(format.id))}
              onToggle={onToggleChannel}
            />
          ))}
        </div>
      </div>

      {/* Fixed at two lines, so a longer note on hover never shifts the page */}
      <div className='bg-card/75 relative mt-3 flex h-[56px] items-center gap-3 overflow-hidden rounded-[16px] px-4 py-2 ring-1 ring-white/80'>
        <AnimatePresence mode='wait' initial={false}>
          <m.div
            key={inspectorKey}
            className='flex min-w-0 items-center gap-3'
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: EASE }}
          >
            {inspected ? (
              <>
                <span className='bg-background grid size-8 shrink-0 place-items-center rounded-full'>
                  <FormatIcon format={inspected.id} />
                </span>
                <p className='line-clamp-2 min-w-0 text-[13px] leading-snug'>
                  <span className='font-semibold'>
                    {inspected.label} · {inspected.size}
                  </span>
                  <span className='text-muted-foreground'> {current ? `${inspected.status}…` : inspected.note}</span>
                </p>
              </>
            ) : (
              <p className='text-muted-foreground line-clamp-2 text-[13px] leading-snug'>
                {phase === 'ready' ? (
                  <>
                    <span className='text-foreground font-semibold'>Every asset is re-composed, not resized.</span>{' '}
                    Hover or tap one to see what changed for its channel.
                  </>
                ) : (
                  <>
                    <span className='text-foreground font-semibold'>One master, {channels.length} channels.</span> Hover
                    a channel to preview its crop, then generate.
                  </>
                )}
              </p>
            )}
          </m.div>
        </AnimatePresence>
      </div>
    </Card>
  )
}

export default CampaignCanvas
