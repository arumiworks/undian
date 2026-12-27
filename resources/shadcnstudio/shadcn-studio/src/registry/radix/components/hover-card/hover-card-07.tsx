// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/radix/ui/badge'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/registry/radix/ui/hover-card'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

type DayStatus = 'up' | 'degraded' | 'down'

const totalDays = 30

const services: { name: string; uptime: string; incidents: Record<number, DayStatus> }[] = [
  { name: 'API', uptime: '99.98%', incidents: { 21: 'degraded' } },
  { name: 'Dashboard', uptime: '100%', incidents: {} },
  { name: 'Webhooks', uptime: '99.12%', incidents: { 11: 'down', 12: 'degraded' } },
  { name: 'Database', uptime: '99.95%', incidents: { 4: 'degraded' } }
]

const statusClassName: Record<DayStatus, string> = {
  up: 'bg-primary/70',
  degraded: 'bg-primary/25',
  down: 'bg-destructive'
}

const HoverCardStatusDemo = () => {
  return (
    <HoverCard openDelay={150} closeDelay={150}>
      <HoverCardTrigger asChild>
        <button
          type='button'
          className='hover:bg-muted focus-visible:ring-ring/50 inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium outline-none focus-visible:ring-2'
        >
          <span className='relative flex size-2'>
            <span className='bg-primary absolute inline-flex size-full animate-ping rounded-full opacity-75' />
            <span className='bg-primary relative inline-flex size-2 rounded-full' />
          </span>
          All systems operational
        </button>
      </HoverCardTrigger>
      <HoverCardContent collisionPadding={8} className='w-64 overflow-hidden p-0 sm:w-80'>
        <div className='flex items-center justify-between gap-2 px-4 pt-4'>
          <span className='text-sm font-semibold'>System status</span>
          <span className='text-muted-foreground text-xs'>Updated 2 min ago</span>
        </div>
        <ul className='space-y-3 p-4'>
          {services.map(service => (
            <li key={service.name} className='space-y-1.5'>
              <div className='flex items-center justify-between text-sm'>
                <span className='font-medium'>{service.name}</span>
                <span className='text-muted-foreground text-xs tabular-nums'>{service.uptime} uptime</span>
              </div>
              <div className='flex h-5 gap-px' aria-hidden='true'>
                {Array.from({ length: totalDays }, (_, day) => (
                  <span
                    key={day}
                    className={cn('flex-1 rounded-xs', statusClassName[service.incidents[day] ?? 'up'])}
                  />
                ))}
              </div>
            </li>
          ))}
          <li className='text-muted-foreground flex justify-between text-xs'>
            <span>30 days ago</span>
            <span>Today</span>
          </li>
        </ul>
        <div className='bg-muted/50 flex items-start gap-2 border-t px-4 py-3'>
          <IconPlaceholder
            lucide='TriangleAlertIcon'
            tabler='IconAlertTriangle'
            hugeicons='AlertIcon'
            phosphor='WarningIcon'
            remixicon='RiAlertLine'
            className='text-destructive mt-0.5 size-4 shrink-0'
          />
          <div className='flex-1 space-y-0.5'>
            <p className='text-sm font-medium'>Webhook delivery delays</p>
            <p className='text-muted-foreground text-xs'>Nov 7 · lasted 42 min</p>
          </div>
          <Badge variant='outline'>Resolved</Badge>
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}

export default HoverCardStatusDemo
