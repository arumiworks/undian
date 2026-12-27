// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from '@/registry/radix/ui/avatar'
import { Badge } from '@/registry/radix/ui/badge'
import { Button } from '@/registry/radix/ui/button'
import { ButtonGroup } from '@/registry/radix/ui/button-group'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/registry/radix/ui/hover-card'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

const workStart = 9
const workEnd = 18
const currentHour = 23

const hourLabels = ['12a', '6a', '12p', '6p']

const hourClassName = (hour: number) => {
  if (hour === currentHour) return 'bg-primary h-full'
  if (hour >= workStart && hour < workEnd) return 'bg-primary/30 h-3/4'

  return 'bg-muted h-1/2'
}

const HoverCardTimezoneDemo = () => {
  return (
    <div className='bg-muted/50 max-w-sm rounded-xl border p-4 text-sm'>
      <p className='text-muted-foreground mb-1 text-xs'>#launch-week · Jordan</p>
      <p>
        Can{' '}
        <HoverCard openDelay={200} closeDelay={150}>
          <HoverCardTrigger asChild>
            <button
              type='button'
              className='bg-primary/10 text-primary hover:bg-primary/20 focus-visible:ring-ring/50 cursor-pointer rounded-sm px-1 font-medium outline-none focus-visible:ring-2'
            >
              @Mei Tanaka
            </button>
          </HoverCardTrigger>
          <HoverCardContent collisionPadding={8} className='w-64 p-0 sm:w-80'>
            <div className='flex items-center gap-3 p-4'>
              <Avatar size='lg'>
                <AvatarImage
                  src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-92.png?width=80&format=auto'
                  alt='Mei Tanaka'
                  loading='lazy'
                />
                <AvatarFallback>MT</AvatarFallback>
                <AvatarBadge className='bg-muted-foreground' />
              </Avatar>
              <div className='min-w-0 flex-1'>
                <p className='truncate font-medium'>Mei Tanaka</p>
                <p className='text-muted-foreground text-xs'>Product Designer · Tokyo</p>
              </div>
              <Badge variant='secondary'>
                <IconPlaceholder
                  lucide='MoonIcon'
                  tabler='IconMoon'
                  hugeicons='Moon02Icon'
                  phosphor='MoonIcon'
                  remixicon='RiMoonLine'
                />
                Off hours
              </Badge>
            </div>
            <div className='space-y-3 border-y px-4 py-3'>
              <div className='flex flex-wrap items-baseline justify-between gap-x-2'>
                <span className='text-2xl font-semibold tabular-nums'>11:40 PM</span>
                <span className='text-muted-foreground text-xs'>Thu · GMT+9 · 14h ahead</span>
              </div>
              <div>
                <div className='flex h-6 items-end gap-0.5' aria-hidden='true'>
                  {Array.from({ length: 24 }, (_, hour) => (
                    <span key={hour} className={cn('flex-1 rounded-xs', hourClassName(hour))} />
                  ))}
                </div>
                <div className='text-muted-foreground mt-1 grid grid-cols-4 text-xs' aria-hidden='true'>
                  {hourLabels.map(label => (
                    <span key={label}>{label}</span>
                  ))}
                </div>
              </div>
              <p className='text-muted-foreground flex items-center gap-1.5 text-xs'>
                <IconPlaceholder
                  lucide='ClockIcon'
                  tabler='IconClock'
                  hugeicons='Clock01Icon'
                  phosphor='ClockIcon'
                  remixicon='RiTimeLine'
                  className='size-3.5'
                />
                Works 9:00 AM – 6:00 PM · back in about 9 hours
              </p>
            </div>
            <div className='p-3'>
              <ButtonGroup className='w-full'>
                <Button variant='outline' size='sm' className='flex-1'>
                  <IconPlaceholder
                    lucide='MessageCircleIcon'
                    tabler='IconMessageCircle'
                    hugeicons='MessageIcon'
                    phosphor='ChatCircleIcon'
                    remixicon='RiChat3Line'
                  />
                  Message
                </Button>
                <Button variant='outline' size='sm' className='flex-1'>
                  <IconPlaceholder
                    lucide='CalendarPlusIcon'
                    tabler='IconCalendarPlus'
                    hugeicons='CalendarAdd01Icon'
                    phosphor='CalendarPlusIcon'
                    remixicon='RiCalendar2Line'
                  />
                  Schedule
                </Button>
              </ButtonGroup>
            </div>
          </HoverCardContent>
        </HoverCard>{' '}
        review the onboarding copy before Friday&apos;s launch?
      </p>
    </div>
  )
}

export default HoverCardTimezoneDemo
