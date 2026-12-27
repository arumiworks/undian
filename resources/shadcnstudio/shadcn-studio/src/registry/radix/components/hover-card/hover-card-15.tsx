// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/registry/radix/ui/avatar'
import { Button } from '@/registry/radix/ui/button'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/registry/radix/ui/hover-card'

const team = [
  { name: 'Grace Lee', fallback: 'GL', avatar: 'avatar-91' },
  { name: 'Marcus Hall', fallback: 'MH', avatar: 'avatar-90' },
  { name: 'Zoe Adams', fallback: 'ZA', avatar: 'avatar-81' }
]

const HoverCardTeamMentionDemo = () => {
  return (
    <p className='text-muted-foreground max-w-sm text-sm'>
      Looping in{' '}
      <HoverCard openDelay={150} closeDelay={150}>
        <HoverCardTrigger asChild>
          <button
            type='button'
            className='text-foreground bg-muted hover:bg-accent focus-visible:ring-ring/50 inline-flex cursor-pointer items-center gap-1 rounded-sm px-1 align-baseline font-medium outline-none focus-visible:ring-2'
          >
            <IconPlaceholder
              lucide='UsersIcon'
              tabler='IconUsers'
              hugeicons='UserMultiple03Icon'
              phosphor='UsersIcon'
              remixicon='RiGroupLine'
              className='size-3.5'
            />
            design-team
          </button>
        </HoverCardTrigger>
        <HoverCardContent collisionPadding={8} className='w-60 space-y-3 p-3'>
          <div className='flex items-center gap-2.5'>
            <span className='bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-md text-sm font-semibold'>
              D
            </span>
            <div className='min-w-0'>
              <p className='truncate text-sm font-medium'>Design Team</p>
              <p className='text-muted-foreground text-xs'>8 members · 3 online</p>
            </div>
          </div>
          <div className='flex items-center justify-between gap-2'>
            <div className='flex -space-x-1.5'>
              {team.map(member => (
                <Avatar key={member.name} size='sm' className='ring-popover ring-2'>
                  <AvatarImage
                    src={`https://cdn.shadcnstudio.com/ss-assets/avatar/${member.avatar}.png?width=48&format=auto`}
                    alt={member.name}
                    loading='lazy'
                  />
                  <AvatarFallback>{member.fallback}</AvatarFallback>
                </Avatar>
              ))}
              <span className='bg-muted text-muted-foreground ring-popover flex size-6 items-center justify-center rounded-full text-xs ring-2'>
                +5
              </span>
            </div>
            <Button variant='outline' size='xs'>
              View team
            </Button>
          </div>
        </HoverCardContent>
      </HoverCard>{' '}
      for a final pass on the checkout screens.
    </p>
  )
}

export default HoverCardTeamMentionDemo
