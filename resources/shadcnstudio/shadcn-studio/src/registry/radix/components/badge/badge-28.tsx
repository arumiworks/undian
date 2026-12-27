import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from '@/registry/radix/ui/avatar'
import { Badge } from '@/registry/radix/ui/badge'

const collaborators = [
  {
    name: 'Hallie Richards',
    initials: 'HR',
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png?width=48&height=48&format=auto'
  },
  {
    name: 'Jenny Wilson',
    initials: 'JW',
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png?width=48&height=48&format=auto'
  },
  {
    name: 'Howard Lloyd',
    initials: 'HL',
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png?width=48&height=48&format=auto'
  },
  {
    name: 'Olivia Sparks',
    initials: 'OS',
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-79.png?width=48&height=48&format=auto'
  }
]

const BadgeAvatarGroupPillDemo = () => {
  return (
    <Badge variant='outline' className='h-auto gap-2 rounded-full p-1 pr-2.5'>
      <AvatarGroup className='-space-x-1.5'>
        {collaborators.map(user => (
          <Avatar key={user.name} size='sm' className='size-6'>
            <AvatarImage src={user.src} alt={user.name} loading='lazy' />
            <AvatarFallback className='text-xs'>{user.initials}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>
      +5 collaborators
    </Badge>
  )
}

export default BadgeAvatarGroupPillDemo
