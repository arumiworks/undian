// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/registry/radix/ui/avatar'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/registry/radix/ui/hover-card'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

const members = [
  { name: 'Ava Martinez', role: 'Design lead', online: true, fallback: 'AM', avatar: 'avatar-80' },
  { name: 'Noah Bennett', role: 'Engineer', online: true, fallback: 'NB', avatar: 'avatar-74' },
  { name: 'Lily Chen', role: 'Product manager', online: false, fallback: 'LC', avatar: 'avatar-86' },
  { name: 'Ethan Brooks', role: 'Marketing', online: false, fallback: 'EB', avatar: 'avatar-77' }
]

const HoverCardTeamStackDemo = () => {
  return (
    <div className='flex -space-x-2'>
      {members.map(member => (
        <HoverCard key={member.name} openDelay={100} closeDelay={50}>
          <HoverCardTrigger asChild>
            <button
              type='button'
              aria-label={member.name}
              className='focus-visible:ring-ring/50 relative cursor-pointer rounded-full transition-transform outline-none hover:z-10 hover:-translate-y-0.5 focus-visible:z-10 focus-visible:ring-2'
            >
              <Avatar className='ring-background ring-2'>
                <AvatarImage
                  src={`https://cdn.shadcnstudio.com/ss-assets/avatar/${member.avatar}.png?width=64&format=auto`}
                  alt={member.name}
                  loading='lazy'
                />
                <AvatarFallback>{member.fallback}</AvatarFallback>
              </Avatar>
            </button>
          </HoverCardTrigger>
          <HoverCardContent collisionPadding={8} side='top' sideOffset={8} className='w-auto px-3 py-2'>
            <div className='flex items-center gap-2 whitespace-nowrap'>
              <span
                className={cn('size-2 shrink-0 rounded-full', member.online ? 'bg-primary' : 'bg-muted-foreground/40')}
              />
              <span className='text-sm font-medium'>{member.name}</span>
              <span className='text-muted-foreground text-xs'>{member.role}</span>
            </div>
          </HoverCardContent>
        </HoverCard>
      ))}
    </div>
  )
}

export default HoverCardTeamStackDemo
