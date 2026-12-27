// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/registry/radix/ui/avatar'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/registry/radix/ui/hover-card'
import { Separator } from '@/registry/radix/ui/separator'

const latestPosts = ['Designing calm notification systems', 'What we learned shipping dark mode']

const HoverCardAuthorDemo = () => {
  return (
    <div className='flex items-center gap-3'>
      <Avatar size='sm'>
        <AvatarImage
          src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-87.png?width=48&format=auto'
          alt='Priya Nair'
          loading='lazy'
        />
        <AvatarFallback>PN</AvatarFallback>
      </Avatar>
      <p className='text-muted-foreground text-sm'>
        By{' '}
        <HoverCard openDelay={200} closeDelay={150}>
          <HoverCardTrigger asChild>
            <button
              type='button'
              className='text-foreground focus-visible:ring-ring/50 cursor-pointer rounded-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2'
            >
              Priya Nair
            </button>
          </HoverCardTrigger>
          <HoverCardContent collisionPadding={8} align='start' className='w-64 p-0'>
            <div className='space-y-1 p-3'>
              <p className='text-sm font-medium'>Priya Nair</p>
              <p className='text-muted-foreground text-xs'>Staff writer · 24 articles</p>
            </div>
            <Separator />
            <div className='p-1.5'>
              <p className='text-muted-foreground px-1.5 py-1 text-xs'>Latest</p>
              {latestPosts.map(post => (
                <button
                  key={post}
                  type='button'
                  className='hover:bg-muted focus-visible:ring-ring/50 block w-full cursor-pointer truncate rounded-md px-1.5 py-1.5 text-left text-sm transition-colors outline-none focus-visible:ring-2'
                >
                  {post}
                </button>
              ))}
            </div>
          </HoverCardContent>
        </HoverCard>{' '}
        · Nov 18 · 6 min read
      </p>
    </div>
  )
}

export default HoverCardAuthorDemo
