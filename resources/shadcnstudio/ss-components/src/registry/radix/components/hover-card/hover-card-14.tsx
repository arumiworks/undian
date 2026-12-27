'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/registry/radix/ui/avatar'
import { Button } from '@/registry/radix/ui/button'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/registry/radix/ui/hover-card'

const mutuals = [
  { name: 'Sam Rivera', fallback: 'SR', avatar: 'avatar-89' },
  { name: 'Theo Park', fallback: 'TP', avatar: 'avatar-75' },
  { name: 'Mina Patel', fallback: 'MP', avatar: 'avatar-82' }
]

const avatarSrc = (avatar: string, width: number) =>
  `https://cdn.shadcnstudio.com/ss-assets/avatar/${avatar}.png?width=${width}&format=auto`

const HoverCardFollowDemo = () => {
  // States
  const [following, setFollowing] = useState(false)

  return (
    <div className='max-w-sm space-y-1 text-sm'>
      <HoverCard openDelay={200} closeDelay={200}>
        <HoverCardTrigger asChild>
          <button
            type='button'
            className='focus-visible:ring-ring/50 cursor-pointer rounded-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2'
          >
            @lena.codes
          </button>
        </HoverCardTrigger>
        <HoverCardContent collisionPadding={8} align='start' className='w-64 space-y-3 p-3'>
          <div className='flex items-center gap-3'>
            <Avatar>
              <AvatarImage src={avatarSrc('avatar-85', 64)} alt='Lena Ortiz' loading='lazy' />
              <AvatarFallback>LO</AvatarFallback>
            </Avatar>
            <div className='min-w-0 flex-1'>
              <p className='truncate text-sm font-medium'>Lena Ortiz</p>
              <p className='text-muted-foreground truncate text-xs'>@lena.codes</p>
            </div>
            <Button
              size='xs'
              variant={following ? 'secondary' : 'default'}
              aria-pressed={following}
              onClick={() => setFollowing(value => !value)}
            >
              {following ? (
                'Following'
              ) : (
                <>
                  <IconPlaceholder
                    lucide='UserPlusIcon'
                    tabler='IconUserPlus'
                    hugeicons='UserAdd02Icon'
                    phosphor='UserPlusIcon'
                    remixicon='RiUserAddLine'
                  />
                  Follow
                </>
              )}
            </Button>
          </div>
          <div className='flex items-center gap-2'>
            <div className='flex -space-x-1.5'>
              {mutuals.map(person => (
                <Avatar key={person.name} size='sm' className='ring-popover size-5 ring-2'>
                  <AvatarImage src={avatarSrc(person.avatar, 40)} alt={person.name} loading='lazy' />
                  <AvatarFallback>{person.fallback}</AvatarFallback>
                </Avatar>
              ))}
            </div>
            <p className='text-muted-foreground truncate text-xs'>Followed by Sam, Theo and 12 others</p>
          </div>
        </HoverCardContent>
      </HoverCard>
      <p className='text-muted-foreground'>This saved me an afternoon of debugging. Thanks for writing it up!</p>
    </div>
  )
}

export default HoverCardFollowDemo
