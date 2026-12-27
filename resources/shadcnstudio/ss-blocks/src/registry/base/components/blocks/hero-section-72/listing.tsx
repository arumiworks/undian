'use client'

import { useId, useState } from 'react'

import { m } from 'motion/react'

import { cn } from '@/lib/utils'

import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { DISPLAY, LISTING, roomSize } from '@/components/shadcn-studio/blocks/hero-section-72/data'
import type { RoomType, SearchModeType } from '@/components/shadcn-studio/blocks/hero-section-72/data'
import { ActionButton } from '@/components/shadcn-studio/blocks/hero-section-72/header'

// `action` is where the form sends people
export type SearchType = {
  action: string
  modes: SearchModeType[]
}

// Native radios give arrow-key support
export const SearchPanel = ({ search }: { search: SearchType }) => {
  const [modeId, setModeId] = useState<string>(search.modes[0].id)

  const placeId = useId()

  const mode = search.modes.find(item => item.id === modeId) ?? search.modes[0]

  return (
    <form action={search.action} method='get' aria-label='Property search' className='w-full'>
      <Card className='bg-card border-border block w-full overflow-visible rounded-[20px] border p-2 text-base leading-[1.5] shadow-[0_24px_48px_-32px_var(--lintel-shadow)] ring-0'>
        <fieldset className='flex items-center gap-5 px-3 pt-1'>
          <legend className='sr-only'>I want to</legend>
          {search.modes.map(item => (
            <label key={item.id} className='relative cursor-pointer py-2.5'>
              <input
                type='radio'
                name='mode'
                value={item.id}
                checked={item.id === modeId}
                onChange={() => setModeId(item.id)}
                className='peer sr-only'
              />
              <span
                className={cn(
                  'peer-focus-visible:outline-primary rounded-[6px] text-[14.5px] font-medium transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4',
                  item.id === modeId ? 'text-foreground' : 'text-foreground/45 hover:text-foreground/75'
                )}
              >
                {item.label}
              </span>
              {item.id === modeId && (
                <m.span
                  layoutId='lintel-mode'
                  transition={{ type: 'spring', bounce: 0.15, duration: 0.45 }}
                  className='bg-primary absolute inset-x-0 bottom-1 h-[2px] rounded-full'
                />
              )}
            </label>
          ))}
        </fieldset>

        <div className='bg-background border-border has-[input:focus]:border-primary/60 has-[input:focus-visible]:ring-primary/25 mt-1 flex h-[60px] items-center gap-2 rounded-[14px] border py-1.5 pr-1.5 pl-4 transition-colors has-[input:focus-visible]:ring-3'>
          <label htmlFor={placeId} className='flex min-w-0 flex-1 cursor-text items-center gap-3 self-stretch'>
            <IconPlaceholder
              lucide='MapPinIcon'
              tabler='IconMapPin'
              hugeicons='Location01Icon'
              phosphor='MapPinIcon'
              remixicon='RiMapPinLine'
              aria-hidden
              strokeWidth={1.8}
              className='text-primary size-5 shrink-0'
            />
            <span className='sr-only'>{mode.id === 'sell' ? 'Property address' : 'Location'}</span>
            <Input
              id={placeId}
              name='location'
              type='text'
              autoComplete={mode.id === 'sell' ? 'street-address' : 'address-level2'}
              placeholder={mode.placeholder}
              className='text-foreground placeholder:text-foreground/40 h-full w-full min-w-0 rounded-none border-0 bg-transparent p-0 text-[16px] leading-[1.5] shadow-none focus-visible:ring-0 md:text-[16px] md:leading-[1.5] dark:bg-transparent'
            />
          </label>
          <ActionButton size='lg' isCompact className='rounded-[10px]'>
            {mode.button}
          </ActionButton>
        </div>
      </Card>
    </form>
  )
}

// One icon per entry of LISTING.facts, matched by label
const FactIcon = ({ label }: { label: string }) => {
  const className = 'text-foreground/55 size-[15px]'

  if (label === 'Beds') {
    return (
      <IconPlaceholder
        lucide='BedDoubleIcon'
        tabler='IconBed'
        hugeicons='BedIcon'
        phosphor='BedIcon'
        remixicon='RiHotelBedLine'
        aria-hidden
        strokeWidth={1.8}
        className={className}
      />
    )
  }

  if (label === 'Baths') {
    return (
      <IconPlaceholder
        lucide='BathIcon'
        tabler='IconBath'
        hugeicons='BathtubIcon'
        phosphor='BathtubIcon'
        remixicon='RiShowersLine'
        aria-hidden
        strokeWidth={1.8}
        className={className}
      />
    )
  }

  return (
    <IconPlaceholder
      lucide='MaximizeIcon'
      tabler='IconMaximize'
      hugeicons='FullscreenIcon'
      phosphor='CornersOutIcon'
      remixicon='RiFullscreenLine'
      aria-hidden
      strokeWidth={1.8}
      className={className}
    />
  )
}

export const TitleBlock = ({ picked }: { picked: RoomType | null }) => (
  <Card className='bg-background border-border flex flex-row flex-wrap items-center gap-x-4 gap-y-3 overflow-visible rounded-[18px] border p-2.5 text-base leading-[1.5] shadow-none ring-0 xl:h-[84px] xl:flex-nowrap xl:py-0'>
    {/* Always polite and empty until a pick, so the first room chosen is announced too */}
    <p aria-live='polite' className='sr-only'>
      {picked && `${picked.name}, ${roomSize(picked).label}. ${picked.note}`}
    </p>

    <img
      src={LISTING.image}
      alt={LISTING.imageAlt}
      width={320}
      height={320}
      loading='lazy'
      decoding='async'
      className='size-[60px] shrink-0 rounded-[12px] object-cover @min-[420px]:@max-[600px]:hidden'
    />

    <div className='min-w-0 flex-1'>
      <p className='flex items-baseline gap-2'>
        <span
          className={cn(
            'text-foreground truncate text-[18px] font-semibold tracking-[-0.03em] max-[359px]:whitespace-normal',
            DISPLAY,
            'leading-tight'
          )}
        >
          {LISTING.name}
        </span>
        <span className='text-muted-foreground truncate text-[13px] @max-[680px]:hidden'>{LISTING.place}</span>
      </p>
      <ul className='text-muted-foreground mt-1.5 flex items-center gap-3.5 text-[13px] whitespace-nowrap'>
        {LISTING.facts.map(fact => (
          <li key={fact.label} className='flex items-center gap-1.5'>
            <FactIcon label={fact.label} />
            <span className='text-foreground font-medium'>{fact.value}</span>
            {fact.label !== 'Area' && <span className='sr-only'>{fact.label.toLowerCase()}</span>}
          </li>
        ))}
      </ul>
    </div>

    <div className='flex items-center gap-4 max-sm:w-full max-sm:flex-col max-sm:items-stretch max-sm:gap-3'>
      <p className='px-1 sm:text-right'>
        <span className='text-muted-foreground block text-[12px]'>{LISTING.priceLabel}</span>
        <span className='text-foreground block text-[19px] leading-tight font-semibold tracking-[-0.02em]'>
          {LISTING.price}
        </span>
      </p>
      <ActionButton href={LISTING.cta.href}>{LISTING.cta.label}</ActionButton>
    </div>
  </Card>
)
