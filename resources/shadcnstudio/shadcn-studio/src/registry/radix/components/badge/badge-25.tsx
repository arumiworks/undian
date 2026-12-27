import { Avatar, AvatarFallback, AvatarImage } from '@/registry/radix/ui/avatar'
import { Badge } from '@/registry/radix/ui/badge'

const BadgeAvatarPillDemo = () => {
  return (
    <Badge variant='outline' className='h-auto gap-1.5 rounded-full p-1 pr-2.5'>
      <Avatar size='sm' className='size-6'>
        <AvatarImage
          src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png?width=48&height=48&format=auto'
          loading='lazy'
          alt='Hallie Richards'
        />
        <AvatarFallback className='text-xs'>HR</AvatarFallback>
      </Avatar>
      Hallie Richards
    </Badge>
  )
}

export default BadgeAvatarPillDemo
