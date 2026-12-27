'use client'

// React Imports
import { Fragment, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/radix/ui/badge'
import { Button } from '@/registry/radix/ui/button'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle
} from '@/registry/radix/ui/item'

const deviceIcons = {
  laptop: (
    <IconPlaceholder
      lucide='LaptopIcon'
      tabler='IconDeviceLaptop'
      hugeicons='LaptopIcon'
      phosphor='LaptopIcon'
      remixicon='RiMacbookLine'
    />
  ),
  phone: (
    <IconPlaceholder
      lucide='SmartphoneIcon'
      tabler='IconDeviceMobile'
      hugeicons='SmartPhone01Icon'
      phosphor='DeviceMobileCameraIcon'
      remixicon='RiSmartphoneLine'
    />
  ),
  tablet: (
    <IconPlaceholder
      lucide='TabletIcon'
      tabler='IconDeviceTablet'
      hugeicons='Tablet01Icon'
      phosphor='DeviceTabletCameraIcon'
      remixicon='RiTabletLine'
    />
  )
}

const initialSessions = [
  {
    id: 's1',
    device: 'laptop' as const,
    name: 'MacBook Pro',
    meta: 'Chrome · Berlin, DE',
    active: 'Active now',
    current: true
  },
  { id: 's2', device: 'phone' as const, name: 'iPhone 16', meta: 'Safari · Berlin, DE', active: '2 hours ago' },
  { id: 's3', device: 'tablet' as const, name: 'Galaxy Tab S9', meta: 'App · Lisbon, PT', active: '6 days ago' }
]

const ItemSessionsDemo = () => {
  const [sessions, setSessions] = useState(initialSessions)

  return (
    <div className='w-full max-w-md rounded-lg border'>
      <div className='flex items-center justify-between gap-2 px-4 py-3'>
        <p className='text-sm font-medium'>Active sessions</p>
        <span className='text-muted-foreground text-xs'>{sessions.length} devices</span>
      </div>
      <ItemSeparator className='my-0' />
      <ItemGroup>
        {sessions.map((session, index) => (
          <Fragment key={session.id}>
            {index > 0 && <ItemSeparator className='my-0' />}
            <Item size='sm' className='rounded-none px-4'>
              <ItemMedia variant='icon'>{deviceIcons[session.device]}</ItemMedia>
              <ItemContent>
                <ItemTitle>
                  {session.name}
                  {session.current && <Badge variant='secondary'>This device</Badge>}
                </ItemTitle>
                <ItemDescription>
                  {session.meta} · {session.active}
                </ItemDescription>
              </ItemContent>
              {!session.current && (
                <ItemActions>
                  <Button
                    variant='ghost'
                    size='sm'
                    className='text-destructive hover:text-destructive'
                    onClick={() => setSessions(current => current.filter(item => item.id !== session.id))}
                  >
                    Revoke
                  </Button>
                </ItemActions>
              )}
            </Item>
          </Fragment>
        ))}
      </ItemGroup>
    </div>
  )
}

export default ItemSessionsDemo
