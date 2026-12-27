'use client'

// React Imports
import { useRef, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/registry/base/ui/avatar'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle
} from '@/registry/base/ui/item'
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/base/ui/popover'
import { Separator } from '@/registry/base/ui/separator'

// Util Imports
import { cn } from '@/registry/base/lib/utils'

const members = [
  {
    id: 'ethan',
    name: 'Ethan Cole',
    initials: 'EC',
    role: 'Frontend engineer',
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png?width=40&format=auto'
  },
  {
    id: 'lena',
    name: 'Lena Fischer',
    initials: 'LF',
    role: 'Product designer',
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-85.png?width=40&format=auto'
  },
  {
    id: 'marcus',
    name: 'Marcus Reid',
    initials: 'MR',
    role: 'QA lead',
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-83.png?width=40&format=auto'
  },
  {
    id: 'nora',
    name: 'Nora Patel',
    initials: 'NP',
    role: 'Engineering manager',
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png?width=40&format=auto'
  }
]

const ItemAssigneePickerDemo = () => {
  const [open, setOpen] = useState(false)
  const [assigneeId, setAssigneeId] = useState('lena')

  const listRef = useRef<HTMLDivElement>(null)

  const assignee = members.find(member => member.id === assigneeId) ?? members[0]

  return (
    <div className='flex w-full max-w-xs flex-col gap-1.5'>
      <p className='text-muted-foreground text-xs font-medium'>Assignee</p>
      <Popover open={open} onOpenChange={setOpen}>
        <Item
          variant='outline'
          size='sm'
          render={<PopoverTrigger />}
          className='hover:bg-muted data-popup-open:bg-muted cursor-pointer text-left'
        >
          <ItemMedia>
            <Avatar size='sm'>
              <AvatarImage src={assignee.src} alt={assignee.name} loading='lazy' />
              <AvatarFallback>{assignee.initials}</AvatarFallback>
            </Avatar>
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{assignee.name}</ItemTitle>
            <ItemDescription>{assignee.role}</ItemDescription>
          </ItemContent>
          <ItemActions>
            <IconPlaceholder
              lucide='ChevronsUpDownIcon'
              tabler='IconSelector'
              hugeicons='UnfoldMoreIcon'
              phosphor='CaretUpDownIcon'
              remixicon='RiExpandUpDownLine'
              className='text-muted-foreground size-4'
              aria-hidden='true'
            />
          </ItemActions>
        </Item>
        <PopoverContent
          align='start'
          className='w-72 gap-0 p-1'
          initialFocus={() => {
            listRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus({ preventScroll: true })

            return false
          }}
        >
          <ItemGroup ref={listRef} className='gap-0.5'>
            {members.map(member => {
              const isSelected = member.id === assigneeId

              return (
                <Item
                  key={member.id}
                  size='xs'
                  render={<button type='button' />}
                  aria-pressed={isSelected}
                  onClick={() => {
                    setAssigneeId(member.id)
                    setOpen(false)
                  }}
                  className={cn('hover:bg-muted cursor-pointer text-left', isSelected && 'bg-muted')}
                >
                  <ItemMedia>
                    <Avatar size='sm'>
                      <AvatarImage src={member.src} alt={member.name} loading='lazy' />
                      <AvatarFallback>{member.initials}</AvatarFallback>
                    </Avatar>
                  </ItemMedia>
                  <ItemContent className='gap-0'>
                    <ItemTitle>{member.name}</ItemTitle>
                    <ItemDescription className='text-xs'>{member.role}</ItemDescription>
                  </ItemContent>
                  {isSelected && (
                    <ItemActions>
                      <IconPlaceholder
                        lucide='CheckIcon'
                        tabler='IconCheck'
                        hugeicons='Tick02Icon'
                        phosphor='CheckIcon'
                        remixicon='RiCheckLine'
                        className='text-primary size-4'
                        aria-hidden='true'
                      />
                    </ItemActions>
                  )}
                </Item>
              )
            })}
          </ItemGroup>
          <Separator className='my-1' />
          <Item
            size='xs'
            render={<button type='button' />}
            onClick={() => setOpen(false)}
            className='text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer text-left'
          >
            <ItemMedia className='size-6'>
              <IconPlaceholder
                lucide='UserPlusIcon'
                tabler='IconUserPlus'
                hugeicons='UserAdd02Icon'
                phosphor='UserPlusIcon'
                remixicon='RiUserAddLine'
                className='size-4'
              />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Invite a teammate</ItemTitle>
            </ItemContent>
          </Item>
        </PopoverContent>
      </Popover>
    </div>
  )
}

export default ItemAssigneePickerDemo
