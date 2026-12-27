'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle
} from '@/registry/radix/ui/item'
import { Kbd, KbdGroup } from '@/registry/radix/ui/kbd'
import { Separator } from '@/registry/radix/ui/separator'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

const spaces = [
  {
    id: 'design',
    name: 'Design Studio',
    initials: 'DS',
    meta: '14 members · Pro',
    tone: 'bg-primary text-primary-foreground'
  },
  { id: 'growth', name: 'Growth Lab', initials: 'GL', meta: '6 members · Free', tone: 'bg-primary/15 text-primary' },
  { id: 'ops', name: 'Platform Ops', initials: 'PO', meta: '23 members · Enterprise', tone: 'bg-muted text-foreground' }
]

const ItemSpaceSwitcherDemo = () => {
  const [selected, setSelected] = useState('design')

  return (
    <div className='bg-card w-full max-w-sm rounded-xl border shadow-sm'>
      <div className='px-4 pt-3 pb-2'>
        <p className='text-sm font-medium'>Switch space</p>
        <p className='text-muted-foreground text-xs'>Projects and members are scoped to each space.</p>
      </div>
      <ItemGroup role='radiogroup' aria-label='Spaces' className='gap-1 px-2 pb-2'>
        {spaces.map(space => {
          const isSelected = selected === space.id

          return (
            <Item
              key={space.id}
              size='sm'
              role='radio'
              aria-checked={isSelected}
              asChild
              onClick={() => setSelected(space.id)}
              className={cn(
                'hover:bg-muted cursor-pointer text-left transition-colors duration-200 ease-out',
                isSelected && 'border-primary/30 bg-primary/5 hover:bg-primary/5'
              )}
            >
              <button type='button'>
                <ItemMedia
                  className={cn('size-9 rounded-lg text-xs font-semibold tracking-wide uppercase', space.tone)}
                >
                  {space.initials}
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{space.name}</ItemTitle>
                  <ItemDescription>{space.meta}</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <span
                    className={cn(
                      'flex size-5 items-center justify-center rounded-full border transition-colors duration-200 ease-out',
                      isSelected ? 'bg-primary border-primary text-primary-foreground' : 'border-border'
                    )}
                  >
                    <IconPlaceholder
                      lucide='CheckIcon'
                      tabler='IconCheck'
                      hugeicons='Tick02Icon'
                      phosphor='CheckIcon'
                      remixicon='RiCheckLine'
                      className={cn(
                        'size-3 transition-all duration-200 ease-out',
                        isSelected ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
                      )}
                      aria-hidden='true'
                    />
                  </span>
                </ItemActions>
              </button>
            </Item>
          )
        })}
      </ItemGroup>
      <Separator />
      <div className='p-2'>
        <Item
          size='sm'
          asChild
          className='text-muted-foreground hover:text-foreground hover:bg-muted border-border cursor-pointer border-dashed text-left'
        >
          <button type='button'>
            <ItemMedia className='size-9 rounded-lg border border-dashed'>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-4'
              />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Create a new space</ItemTitle>
            </ItemContent>
            <ItemActions>
              <KbdGroup>
                <Kbd>⌘</Kbd>
                <Kbd>⇧</Kbd>
                <Kbd>N</Kbd>
              </KbdGroup>
            </ItemActions>
          </button>
        </Item>
      </div>
    </div>
  )
}

export default ItemSpaceSwitcherDemo
