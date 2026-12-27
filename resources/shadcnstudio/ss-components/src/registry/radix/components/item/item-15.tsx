// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/radix/ui/badge'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemHeader,
  ItemMedia,
  ItemTitle
} from '@/registry/radix/ui/item'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

const stages = ['Ordered', 'Packed', 'Shipped', 'Delivered']
const currentStage = 2

const ItemShipmentDemo = () => {
  return (
    <Item variant='outline' className='w-full max-w-2xl'>
      <ItemHeader>
        <span className='text-muted-foreground text-xs'>
          Order <span className='text-foreground font-mono'>#SS-20418</span>
        </span>
        <Badge variant='secondary'>
          <IconPlaceholder
            lucide='TruckIcon'
            tabler='IconTruck'
            hugeicons='TruckIcon'
            phosphor='TruckIcon'
            remixicon='RiTruckLine'
          />
          In transit
        </Badge>
      </ItemHeader>
      <ItemMedia variant='icon'>
        <IconPlaceholder
          lucide='PackageIcon'
          tabler='IconPackage'
          hugeicons='PackageIcon'
          phosphor='PackageIcon'
          remixicon='RiBox3Line'
        />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Mechanical keyboard + 2 items</ItemTitle>
        <ItemDescription>Arriving Thu, Dec 3 · Berlin, DE</ItemDescription>
      </ItemContent>
      <ItemFooter className='flex-col items-stretch gap-3'>
        <ol className='grid grid-cols-4 gap-1.5' aria-label='Shipment progress'>
          {stages.map((stage, index) => (
            <li key={stage} className='space-y-1.5' aria-current={index === currentStage ? 'step' : undefined}>
              <div className={cn('h-1 rounded-full', index <= currentStage ? 'bg-primary' : 'bg-muted')} />
              <p
                className={cn(
                  'text-xs',
                  index <= currentStage ? 'text-foreground font-medium' : 'text-muted-foreground'
                )}
              >
                {stage}
              </p>
            </li>
          ))}
        </ol>
        <Item size='xs' variant='muted' asChild className='hover:bg-accent focus-visible:bg-accent'>
          <a href='#'>
            <ItemContent>
              <ItemDescription className='text-foreground'>Track with carrier · DHL 00340434</ItemDescription>
            </ItemContent>
            <ItemActions>
              <IconPlaceholder
                lucide='ArrowUpRightIcon'
                tabler='IconArrowUpRight'
                hugeicons='ArrowUpRight01Icon'
                phosphor='ArrowUpRightIcon'
                remixicon='RiArrowRightUpLine'
                className='text-muted-foreground size-4'
                aria-hidden='true'
              />
            </ItemActions>
          </a>
        </Item>
      </ItemFooter>
    </Item>
  )
}

export default ItemShipmentDemo
