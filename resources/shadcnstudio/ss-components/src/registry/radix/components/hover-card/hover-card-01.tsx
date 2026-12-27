// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/radix/ui/badge'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/registry/radix/ui/hover-card'
import { Separator } from '@/registry/radix/ui/separator'

const definitions = [
  'The delay between a user action and the moment the system visibly responds to it.',
  'In networking, the time a packet takes to travel from its source to its destination.'
]

const relatedTerms = ['Throughput', 'Jitter', 'Round-trip time']

const HoverCardGlossaryDemo = () => {
  return (
    <p className='text-muted-foreground max-w-sm text-sm leading-relaxed'>
      Moving the API to the edge cut{' '}
      <HoverCard openDelay={200} closeDelay={100}>
        <HoverCardTrigger asChild>
          <button
            type='button'
            className='text-foreground decoration-muted-foreground/60 hover:decoration-foreground focus-visible:ring-ring/50 cursor-pointer rounded-sm font-medium underline decoration-dotted underline-offset-4 outline-none focus-visible:ring-2'
          >
            latency
          </button>
        </HoverCardTrigger>
        <HoverCardContent collisionPadding={8} side='top' className='w-64 overflow-hidden p-0 sm:w-80'>
          <div className='flex items-start justify-between gap-3 p-4'>
            <div className='space-y-1'>
              <div className='flex items-center gap-2'>
                <span className='text-lg font-semibold'>latency</span>
                <Badge variant='secondary'>noun</Badge>
              </div>
              <span className='text-muted-foreground font-mono text-xs'>/ˈleɪ.tən.si/</span>
            </div>
            <span className='bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-md'>
              <IconPlaceholder
                lucide='BookOpenIcon'
                tabler='IconBook'
                hugeicons='BookOpen01Icon'
                phosphor='BookOpenIcon'
                remixicon='RiBookOpenLine'
                className='size-4'
              />
            </span>
          </div>
          <Separator />
          <ol className='space-y-2.5 p-4'>
            {definitions.map((definition, index) => (
              <li key={definition} className='flex gap-3 text-sm'>
                <span className='text-muted-foreground font-mono text-xs leading-5'>{index + 1}.</span>
                <span>{definition}</span>
              </li>
            ))}
          </ol>
          <div className='bg-muted/50 flex flex-wrap items-center gap-1.5 border-t px-4 py-3'>
            <span className='text-muted-foreground mr-1 text-xs'>See also</span>
            {relatedTerms.map(term => (
              <Badge key={term} variant='outline'>
                {term}
              </Badge>
            ))}
          </div>
        </HoverCardContent>
      </HoverCard>{' '}
      by tens of milliseconds, which users notice most on interactive pages like search and checkout.
    </p>
  )
}

export default HoverCardGlossaryDemo
