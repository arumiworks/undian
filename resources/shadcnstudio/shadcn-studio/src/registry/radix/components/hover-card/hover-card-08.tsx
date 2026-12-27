// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/registry/radix/ui/avatar'
import { Button } from '@/registry/radix/ui/button'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/registry/radix/ui/hover-card'
import { Separator } from '@/registry/radix/ui/separator'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

const fileMeta = [
  { label: 'Pages', value: '24' },
  { label: 'Size', value: '2.4 MB' },
  { label: 'Modified', value: 'Nov 24' }
]

const versions = [
  { version: 'v3', author: 'Hallie Richards', note: 'Updated revenue charts', time: '2h ago' },
  { version: 'v2', author: 'Howard Lloyd', note: 'Added hiring plan', time: 'Yesterday' },
  { version: 'v1', author: 'Hallie Richards', note: 'First draft', time: 'Nov 20' }
]

const previewLines = ['w-full', 'w-3/4', 'w-5/6', 'w-1/2']
const previewBars = ['h-3', 'h-5', 'h-4', 'h-7', 'h-6']

const HoverCardAttachmentDemo = () => {
  return (
    <div className='flex w-full max-w-sm items-start gap-3'>
      <Avatar>
        <AvatarImage
          src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-84.png?width=64&format=auto'
          alt='Hallie Richards'
          loading='lazy'
        />
        <AvatarFallback>HR</AvatarFallback>
      </Avatar>
      <div className='min-w-0 space-y-2'>
        <p className='text-sm'>
          <span className='font-medium'>Hallie Richards</span>{' '}
          <span className='text-muted-foreground text-xs'>10:24 AM</span>
        </p>
        <p className='text-sm'>Final board deck is ready for review.</p>
        <HoverCard openDelay={200} closeDelay={150}>
          <HoverCardTrigger asChild>
            <button
              type='button'
              className='hover:bg-muted/50 focus-visible:ring-ring/50 flex max-w-full cursor-pointer items-center gap-3 rounded-lg border p-2 pr-4 text-left outline-none focus-visible:ring-2'
            >
              <span className='bg-destructive/10 text-destructive flex size-9 shrink-0 items-center justify-center rounded-md'>
                <IconPlaceholder
                  lucide='FileTextIcon'
                  tabler='IconFileText'
                  hugeicons='File02Icon'
                  phosphor='FileTextIcon'
                  remixicon='RiFileTextLine'
                  className='size-4'
                />
              </span>
              <span className='min-w-0'>
                <span className='block truncate text-sm font-medium'>Q3-board-report.pdf</span>
                <span className='text-muted-foreground block text-xs'>PDF · 2.4 MB</span>
              </span>
            </button>
          </HoverCardTrigger>
          <HoverCardContent collisionPadding={8} align='start' className='w-64 overflow-hidden p-0 sm:w-80'>
            <div className='bg-muted flex justify-center pt-5' aria-hidden='true'>
              <div className='bg-background w-36 space-y-2 rounded-t-md p-3 shadow-sm'>
                <div className='bg-foreground/80 h-1.5 w-2/3 rounded-full' />
                {previewLines.map(width => (
                  <div key={width} className={cn('bg-muted-foreground/20 h-1 rounded-full', width)} />
                ))}
                <div className='flex h-8 items-end gap-1 pt-1'>
                  {previewBars.map((height, index) => (
                    <div key={index} className={cn('bg-primary/60 flex-1 rounded-xs', height)} />
                  ))}
                </div>
              </div>
            </div>
            <dl className='grid grid-cols-3 divide-x border-y'>
              {fileMeta.map(item => (
                <div key={item.label} className='px-3 py-2.5'>
                  <dt className='text-muted-foreground text-xs'>{item.label}</dt>
                  <dd className='text-sm font-medium'>{item.value}</dd>
                </div>
              ))}
            </dl>
            <div className='space-y-3 p-4'>
              <span className='text-muted-foreground flex items-center gap-1.5 text-xs font-medium'>
                <IconPlaceholder
                  lucide='HistoryIcon'
                  tabler='IconHistory'
                  hugeicons='Clock02Icon'
                  phosphor='ClockCounterClockwiseIcon'
                  remixicon='RiHistoryLine'
                  className='size-3.5'
                />
                Version history
              </span>
              <ol>
                {versions.map((item, index) => (
                  <li key={item.version} className='flex gap-3'>
                    <div className='flex flex-col items-center pt-1.5'>
                      <span
                        className={cn('size-2 rounded-full', index === 0 ? 'bg-primary' : 'bg-muted-foreground/40')}
                      />
                      {index < versions.length - 1 && <span className='bg-border w-px flex-1' />}
                    </div>
                    <div className='flex flex-1 items-start justify-between gap-2 pb-3'>
                      <div>
                        <p className='text-sm font-medium'>
                          {item.version} <span className='text-muted-foreground font-normal'>· {item.note}</span>
                        </p>
                        <p className='text-muted-foreground text-xs'>{item.author}</p>
                      </div>
                      <span className='text-muted-foreground shrink-0 text-xs'>{item.time}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <Separator />
            <div className='flex gap-2 p-3'>
              <Button size='sm' className='flex-1'>
                <IconPlaceholder
                  lucide='DownloadIcon'
                  tabler='IconDownload'
                  hugeicons='Download01Icon'
                  phosphor='DownloadSimpleIcon'
                  remixicon='RiDownload2Line'
                />
                Download
              </Button>
              <Button size='sm' variant='outline' className='flex-1'>
                <IconPlaceholder
                  lucide='Share2Icon'
                  tabler='IconShare'
                  hugeicons='Share08Icon'
                  phosphor='ShareNetworkIcon'
                  remixicon='RiShare2Line'
                />
                Share
              </Button>
            </div>
          </HoverCardContent>
        </HoverCard>
      </div>
    </div>
  )
}

export default HoverCardAttachmentDemo
