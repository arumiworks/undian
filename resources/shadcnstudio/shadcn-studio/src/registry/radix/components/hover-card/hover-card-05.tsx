// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/registry/radix/ui/hover-card'
import { Progress } from '@/registry/radix/ui/progress'
import { Separator } from '@/registry/radix/ui/separator'

const prices = [178.1, 177.6, 178.9, 179.4, 178.8, 180.2, 181.1, 180.4, 181.8, 182.9, 182.2, 183.0, 182.4]

const quote = { open: 178.13, high: 183.02, low: 177.6, last: 182.4, change: 4.27, changePercent: 2.4 }

const stats = [
  { label: 'Open', value: quote.open.toFixed(2) },
  { label: 'High', value: quote.high.toFixed(2) },
  { label: 'Low', value: quote.low.toFixed(2) },
  { label: 'Volume', value: '41.2M' }
]

const min = Math.min(...prices)
const max = Math.max(...prices)

const points = prices
  .map((price, index) => `${(index / (prices.length - 1)) * 100},${30 - ((price - min) / (max - min)) * 28}`)
  .join(' ')

const dayRangePosition = ((quote.last - quote.low) / (quote.high - quote.low)) * 100

const HoverCardTickerDemo = () => {
  return (
    <p className='text-muted-foreground max-w-sm text-sm leading-relaxed'>
      Shares of{' '}
      <HoverCard openDelay={150} closeDelay={100}>
        <HoverCardTrigger asChild>
          <button
            type='button'
            className='bg-primary/10 text-primary hover:bg-primary/20 focus-visible:ring-ring/50 inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 align-baseline font-mono text-xs font-medium outline-none focus-visible:ring-2'
          >
            ACME
            <IconPlaceholder
              lucide='TrendingUpIcon'
              tabler='IconTrendingUp'
              hugeicons='TradeUpIcon'
              phosphor='TrendUpIcon'
              remixicon='RiArrowRightUpLongLine'
              className='size-3'
            />
            {quote.changePercent}%
          </button>
        </HoverCardTrigger>
        <HoverCardContent collisionPadding={8} className='w-64 space-y-4 p-4 sm:w-72'>
          <div className='flex items-start justify-between gap-3'>
            <div>
              <p className='text-sm font-semibold'>Acme Corp.</p>
              <p className='text-muted-foreground text-xs'>NASDAQ · USD</p>
            </div>
            <div className='text-right'>
              <p className='text-lg leading-none font-semibold tabular-nums'>${quote.last.toFixed(2)}</p>
              <p className='text-primary mt-1 text-xs tabular-nums'>
                +{quote.change.toFixed(2)} ({quote.changePercent}%)
              </p>
            </div>
          </div>
          <svg
            viewBox='0 0 100 32'
            preserveAspectRatio='none'
            className='text-primary h-16 w-full'
            role='img'
            aria-label={`Intraday price moved from ${prices[0]} to ${prices[prices.length - 1]}`}
          >
            <polygon points={`0,32 ${points} 100,32`} fill='currentColor' fillOpacity={0.1} />
            <polyline
              points={points}
              fill='none'
              stroke='currentColor'
              strokeWidth={1.5}
              strokeLinejoin='round'
              vectorEffect='non-scaling-stroke'
            />
          </svg>
          <dl className='grid grid-cols-2 gap-x-6 gap-y-2'>
            {stats.map(stat => (
              <div key={stat.label} className='flex items-center justify-between text-xs'>
                <dt className='text-muted-foreground'>{stat.label}</dt>
                <dd className='font-medium tabular-nums'>{stat.value}</dd>
              </div>
            ))}
          </dl>
          <Separator />
          <div className='space-y-2'>
            <div className='text-muted-foreground flex items-center justify-between text-xs tabular-nums'>
              <span>{quote.low.toFixed(2)}</span>
              <span>Day range</span>
              <span>{quote.high.toFixed(2)}</span>
            </div>
            <Progress value={dayRangePosition} aria-label='Current price within day range' />
          </div>
          <p className='text-muted-foreground text-xs'>Delayed 15 min · Nov 26, 4:00 PM ET</p>
        </HoverCardContent>
      </HoverCard>{' '}
      rallied after the company raised its full-year revenue guidance on Tuesday.
    </p>
  )
}

export default HoverCardTickerDemo
