'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/registry/radix/ui/avatar'
import { Button } from '@/registry/radix/ui/button'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle
} from '@/registry/radix/ui/item'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

const initialNotifications = [
  {
    id: 'n1',
    name: 'Maya Chen',
    initials: 'MC',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png?width=40&format=auto',
    action: 'mentioned you in',
    target: 'Q4 launch plan',
    preview: 'Can you double-check the pricing table before Friday?',
    time: '4m',
    unread: true
  },
  {
    id: 'n2',
    name: 'Leo Martins',
    initials: 'LM',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png?width=40&format=auto',
    action: 'requested review on',
    target: 'Checkout redesign',
    preview: 'Two screens changed since your last pass.',
    time: '1h',
    unread: true
  },
  {
    id: 'n3',
    name: 'Ava Brooks',
    initials: 'AB',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-86.png?width=40&format=auto',
    action: 'resolved your comment in',
    target: 'Onboarding copy',
    preview: 'Updated the empty state headline as suggested.',
    time: 'Yesterday',
    unread: false
  }
]

const ItemNotificationsDemo = () => {
  const [notifications, setNotifications] = useState(initialNotifications)

  const markRead = (id: string) =>
    setNotifications(current => current.map(item => (item.id === id ? { ...item, unread: false } : item)))

  const archive = (id: string) => setNotifications(current => current.filter(item => item.id !== id))

  return (
    <ItemGroup className='w-full max-w-md gap-1'>
      {notifications.map(item => (
        <Item key={item.id} variant={item.unread ? 'muted' : 'default'} className='items-start'>
          <ItemMedia className='relative'>
            <Avatar>
              <AvatarImage src={item.avatar} alt={item.name} loading='lazy' />
              <AvatarFallback>{item.initials}</AvatarFallback>
            </Avatar>
            {item.unread && (
              <span className='bg-primary ring-background absolute -top-0.5 -right-0.5 size-2.5 rounded-full ring-2' />
            )}
          </ItemMedia>
          <ItemContent>
            <ItemTitle className='line-clamp-2 block font-normal'>
              <span className='font-medium'>{item.name}</span>{' '}
              <span className='text-muted-foreground'>{item.action}</span>{' '}
              <span className='font-medium'>{item.target}</span>
            </ItemTitle>
            <ItemDescription className='line-clamp-1'>{item.preview}</ItemDescription>
          </ItemContent>
          <ItemActions className='relative min-w-16 justify-end self-stretch'>
            <span
              className={cn(
                'text-muted-foreground text-xs transition-opacity group-focus-within/item:opacity-0 group-hover/item:opacity-0',
                item.unread && 'text-foreground font-medium'
              )}
            >
              {item.time}
            </span>
            <div className='absolute top-0 right-0 flex gap-1 opacity-0 transition-opacity group-focus-within/item:opacity-100 group-hover/item:opacity-100'>
              {item.unread && (
                <Button variant='ghost' size='icon-xs' aria-label='Mark as read' onClick={() => markRead(item.id)}>
                  <IconPlaceholder
                    lucide='MailOpenIcon'
                    tabler='IconMailOpened'
                    hugeicons='MailOpen01Icon'
                    phosphor='EnvelopeOpenIcon'
                    remixicon='RiMailOpenLine'
                  />
                </Button>
              )}
              <Button variant='ghost' size='icon-xs' aria-label='Archive' onClick={() => archive(item.id)}>
                <IconPlaceholder
                  lucide='ArchiveIcon'
                  tabler='IconArchive'
                  hugeicons='Archive04Icon'
                  phosphor='ArchiveIcon'
                  remixicon='RiArchiveLine'
                />
              </Button>
            </div>
          </ItemActions>
        </Item>
      ))}
      {notifications.length === 0 && (
        <p className='text-muted-foreground py-8 text-center text-sm'>You&apos;re all caught up.</p>
      )}
    </ItemGroup>
  )
}

export default ItemNotificationsDemo
