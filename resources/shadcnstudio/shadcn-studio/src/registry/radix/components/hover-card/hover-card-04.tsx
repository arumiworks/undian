// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/radix/ui/badge'
import { Button } from '@/registry/radix/ui/button'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/registry/radix/ui/hover-card'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

type CalendarEvent = { title: string; time: string; place: string; remote?: boolean; rail: string }

const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const weekdayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// November 2026 starts on a Sunday, so day N sits at column (N - 1) % 7.
const daysInMonth = 30

const events: Record<number, CalendarEvent[]> = {
  4: [
    { title: 'Design sync', time: '9:30 – 10:00 AM', place: 'Google Meet', remote: true, rail: 'border-chart-1' },
    { title: 'Roadmap review', time: '2:00 – 3:30 PM', place: 'Room 4B', rail: 'border-chart-2' }
  ],
  12: [{ title: 'Customer interview', time: '11:00 – 11:45 AM', place: 'Zoom', remote: true, rail: 'border-chart-3' }],
  18: [
    { title: 'Sprint planning', time: '10:00 – 11:00 AM', place: 'Room 2A', rail: 'border-chart-2' },
    { title: 'Team lunch', time: '12:30 – 1:30 PM', place: 'Harbor Café', rail: 'border-chart-4' },
    { title: '1:1 with Mia', time: '4:00 – 4:30 PM', place: 'Google Meet', remote: true, rail: 'border-chart-1' }
  ],
  25: [{ title: 'Release go / no-go', time: '3:00 – 3:30 PM', place: 'Room 4B', rail: 'border-chart-5' }]
}

const dayCellClassName = 'relative flex size-8 items-center justify-center rounded-md text-sm'

const HoverCardCalendarDemo = () => {
  return (
    <div className='w-fit rounded-xl border p-3'>
      <div className='mb-2 px-1 text-sm font-medium'>November 2026</div>
      <div className='grid grid-cols-7 gap-1'>
        {weekdays.map(day => (
          <span key={day} className='text-muted-foreground flex size-8 items-center justify-center text-xs'>
            {day}
          </span>
        ))}
        {Array.from({ length: daysInMonth }, (_, index) => index + 1).map(day => {
          const dayEvents = events[day]

          if (!dayEvents) {
            return (
              <span key={day} className={cn(dayCellClassName, 'text-muted-foreground')}>
                {day}
              </span>
            )
          }

          const weekday = weekdayNames[(day - 1) % 7]

          return (
            <HoverCard key={day} openDelay={100} closeDelay={100}>
              <HoverCardTrigger asChild>
                <button
                  type='button'
                  aria-label={`${weekday}, November ${day}: ${dayEvents.length} events`}
                  className={cn(
                    dayCellClassName,
                    'hover:bg-accent focus-visible:ring-ring/50 cursor-pointer font-medium outline-none focus-visible:ring-2'
                  )}
                >
                  {day}
                  <span className='bg-primary absolute bottom-1 size-1 rounded-full' />
                </button>
              </HoverCardTrigger>
              <HoverCardContent collisionPadding={8} className='w-64 p-0 sm:w-72'>
                <div className='flex items-center justify-between gap-2 px-4 pt-4'>
                  <span className='text-sm font-semibold'>
                    {weekday}, Nov {day}
                  </span>
                  <Badge variant='secondary'>
                    {dayEvents.length} {dayEvents.length === 1 ? 'event' : 'events'}
                  </Badge>
                </div>
                <ul className='space-y-3 p-4'>
                  {dayEvents.map(event => (
                    <li key={event.title} className={cn('space-y-1 border-l-2 pl-3', event.rail)}>
                      <p className='text-sm font-medium'>{event.title}</p>
                      <p className='text-muted-foreground flex items-center gap-1.5 text-xs'>
                        <IconPlaceholder
                          lucide='ClockIcon'
                          tabler='IconClock'
                          hugeicons='Clock01Icon'
                          phosphor='ClockIcon'
                          remixicon='RiTimeLine'
                          className='size-3.5'
                        />
                        {event.time}
                      </p>
                      <p className='text-muted-foreground flex items-center gap-1.5 text-xs'>
                        {event.remote ? (
                          <IconPlaceholder
                            lucide='VideoIcon'
                            tabler='IconVideo'
                            hugeicons='Video02Icon'
                            phosphor='VideoCameraIcon'
                            remixicon='RiVideoOnLine'
                            className='size-3.5'
                          />
                        ) : (
                          <IconPlaceholder
                            lucide='MapPinIcon'
                            tabler='IconMapPin'
                            hugeicons='Location01Icon'
                            phosphor='MapPinIcon'
                            remixicon='RiMapPinLine'
                            className='size-3.5'
                          />
                        )}
                        {event.place}
                      </p>
                    </li>
                  ))}
                </ul>
                <div className='border-t p-2'>
                  <Button variant='ghost' size='sm' className='w-full justify-start'>
                    <IconPlaceholder
                      lucide='CalendarPlusIcon'
                      tabler='IconCalendarPlus'
                      hugeicons='CalendarAdd01Icon'
                      phosphor='CalendarPlusIcon'
                      remixicon='RiCalendar2Line'
                    />
                    Add event on Nov {day}
                  </Button>
                </div>
              </HoverCardContent>
            </HoverCard>
          )
        })}
      </div>
    </div>
  )
}

export default HoverCardCalendarDemo
