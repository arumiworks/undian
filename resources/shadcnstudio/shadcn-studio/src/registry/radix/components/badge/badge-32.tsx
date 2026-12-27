import { Avatar, AvatarFallback, AvatarImage } from '@/registry/radix/ui/avatar'
import { Badge } from '@/registry/radix/ui/badge'

const BadgeMentionPillDemo = () => {
  return (
    <Badge variant='secondary' className='h-auto gap-1 rounded-full p-0.5 pr-2'>
      <Avatar size='sm' className='size-5'>
        <AvatarImage
          src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-80.png?width=40&height=40&format=auto'
          loading='lazy'
          alt='Maya Chen'
        />
        <AvatarFallback className='text-[10px]'>MC</AvatarFallback>
      </Avatar>
      @mayachen
    </Badge>
  )
}

export default BadgeMentionPillDemo
