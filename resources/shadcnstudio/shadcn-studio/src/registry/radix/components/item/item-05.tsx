// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemMedia,
  ItemTitle
} from '@/registry/radix/ui/item'
import { Progress } from '@/registry/radix/ui/progress'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

const breakdown = [
  { label: 'Media', value: '9.2 GB', className: 'bg-primary' },
  { label: 'Documents', value: '5.6 GB', className: 'bg-primary/60' },
  { label: 'Backups', value: '3.6 GB', className: 'bg-primary/30' }
]

const ItemStorageDemo = () => {
  return (
    <Item variant='outline' className='w-full max-w-md'>
      <ItemMedia variant='icon'>
        <IconPlaceholder
          lucide='HardDriveIcon'
          tabler='IconDatabase'
          hugeicons='HardDriveIcon'
          phosphor='HardDriveIcon'
          remixicon='RiHardDriveLine'
        />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Cloud storage</ItemTitle>
        <ItemDescription>18.4 GB of 25 GB used</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button size='sm'>Upgrade</Button>
      </ItemActions>
      <ItemFooter className='flex-col items-stretch gap-3'>
        <Progress value={74} aria-label='Storage used' />
        <ul className='flex flex-wrap gap-x-4 gap-y-1'>
          {breakdown.map(item => (
            <li key={item.label} className='text-muted-foreground flex items-center gap-1.5 text-xs'>
              <span className={cn('size-2 rounded-full', item.className)} aria-hidden='true' />
              {item.label}
              <span className='text-foreground font-medium'>{item.value}</span>
            </li>
          ))}
        </ul>
      </ItemFooter>
    </Item>
  )
}

export default ItemStorageDemo
