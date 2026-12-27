'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/registry/radix/ui/avatar'
import { Button } from '@/registry/radix/ui/button'
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/registry/radix/ui/item'

const requesters = [
  {
    name: 'Priya Shah',
    initials: 'PS',
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-81.png?width=40&format=auto'
  },
  {
    name: 'Omar Haddad',
    initials: 'OH',
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png?width=40&format=auto'
  },
  {
    name: 'Sofia Lind',
    initials: 'SL',
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-82.png?width=40&format=auto'
  }
]

const extraCount = 2

const ItemAccessRequestsDemo = () => {
  const [status, setStatus] = useState<'pending' | 'approved' | 'declined'>('pending')

  const total = requesters.length + extraCount

  return (
    <Item variant='outline' className='w-full max-w-lg border-dashed'>
      <ItemMedia>
        <div className='flex -space-x-2'>
          {requesters.map(person => (
            <Avatar key={person.name} className='ring-background ring-2'>
              <AvatarImage src={person.src} alt={person.name} loading='lazy' />
              <AvatarFallback>{person.initials}</AvatarFallback>
            </Avatar>
          ))}
          <span className='bg-muted text-muted-foreground ring-background relative flex size-8 items-center justify-center rounded-full text-xs font-medium ring-2'>
            +{extraCount}
          </span>
        </div>
      </ItemMedia>
      <ItemContent>
        {status === 'pending' && (
          <>
            <ItemTitle>{total} people requested access</ItemTitle>
            <ItemDescription>Priya, Omar and {total - 2} others want to join the Marketing workspace.</ItemDescription>
          </>
        )}
        {status === 'approved' && (
          <>
            <ItemTitle>{total} new members added</ItemTitle>
            <ItemDescription>They can now view and edit Marketing projects.</ItemDescription>
          </>
        )}
        {status === 'declined' && (
          <>
            <ItemTitle>Requests declined</ItemTitle>
            <ItemDescription>We let {total} people know their request wasn&apos;t approved.</ItemDescription>
          </>
        )}
      </ItemContent>
      <ItemActions>
        {status === 'pending' ? (
          <>
            <Button variant='ghost' size='sm' onClick={() => setStatus('declined')}>
              Decline
            </Button>
            <Button size='sm' onClick={() => setStatus('approved')}>
              Approve all
            </Button>
          </>
        ) : (
          <Button variant='outline' size='sm' onClick={() => setStatus('pending')}>
            Undo
          </Button>
        )}
      </ItemActions>
    </Item>
  )
}

export default ItemAccessRequestsDemo
