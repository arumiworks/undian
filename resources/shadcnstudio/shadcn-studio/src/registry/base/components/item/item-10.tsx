'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { Badge } from '@/registry/base/ui/badge'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle
} from '@/registry/base/ui/item'
import { RadioGroup, RadioGroupItem } from '@/registry/base/ui/radio-group'

// Util Imports
import { cn } from '@/registry/base/lib/utils'

const cycles = [
  { value: 'monthly', title: 'Monthly', description: 'Billed every month, cancel anytime', price: '$24', unit: '/mo' },
  {
    value: 'yearly',
    title: 'Yearly',
    description: 'Billed $230 once a year',
    price: '$19',
    unit: '/mo',
    saving: 'Save 20%'
  },
  { value: 'lifetime', title: 'Lifetime', description: 'One payment, every future update', price: '$490', unit: 'once' }
]

const ItemBillingCycleDemo = () => {
  const [cycle, setCycle] = useState('yearly')

  return (
    <RadioGroup
      value={cycle}
      onValueChange={value => setCycle(value as string)}
      aria-label='Billing cycle'
      className='w-full max-w-md'
    >
      <ItemGroup className='gap-2'>
        {cycles.map(option => (
          <Item
            key={option.value}
            variant='outline'
            render={<label />}
            className={cn('cursor-pointer', cycle === option.value && 'border-primary bg-primary/5')}
          >
            <ItemMedia>
              <RadioGroupItem value={option.value} aria-label={option.title} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>
                {option.title}
                {option.saving && <Badge>{option.saving}</Badge>}
              </ItemTitle>
              <ItemDescription>{option.description}</ItemDescription>
            </ItemContent>
            <ItemActions className='items-baseline gap-0.5'>
              <span className='text-lg font-semibold'>{option.price}</span>
              <span className='text-muted-foreground text-xs'>{option.unit}</span>
            </ItemActions>
          </Item>
        ))}
      </ItemGroup>
    </RadioGroup>
  )
}

export default ItemBillingCycleDemo
