'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/radix/ui/badge'
import { Button } from '@/registry/radix/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/registry/radix/ui/collapsible'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemMedia,
  ItemTitle
} from '@/registry/radix/ui/item'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

const tasks = [
  {
    id: 'password',
    title: 'Strong password',
    description: 'Last changed 12 days ago',
    done: true,
    action: 'Change password',
    steps: ['At least 12 characters', 'Not used on other sites', 'Rotated in the last 90 days']
  },
  {
    id: 'mfa',
    title: 'Two-factor authentication',
    description: 'Protect sign-ins with an authenticator app',
    done: false,
    action: 'Set up now',
    steps: ['Install an authenticator app', 'Scan the QR code', 'Save your 10 recovery codes']
  }
]

const ItemSecurityChecklistDemo = () => {
  const [open, setOpen] = useState('mfa')

  const completed = tasks.filter(task => task.done).length

  return (
    <div className='w-full max-w-md space-y-3'>
      <div className='flex items-center justify-between gap-2'>
        <p className='text-sm font-medium'>Account security</p>
        <Badge variant='outline'>
          {completed} of {tasks.length} complete
        </Badge>
      </div>
      <ItemGroup className='gap-2'>
        {tasks.map(task => {
          const isOpen = open === task.id

          return (
            <Collapsible
              key={task.id}
              open={isOpen}
              onOpenChange={next => {
                if (next) setOpen(task.id)
              }}
              asChild
            >
              <Item variant='outline' className={cn(isOpen && 'bg-muted/50')}>
                <ItemMedia variant='icon' className={cn(task.done && 'bg-primary/10 text-primary border-primary/20')}>
                  {task.done ? (
                    <IconPlaceholder
                      lucide='CircleCheckIcon'
                      tabler='IconCircleCheck'
                      hugeicons='CheckmarkCircle02Icon'
                      phosphor='CheckCircleIcon'
                      remixicon='RiCheckboxCircleLine'
                    />
                  ) : (
                    <IconPlaceholder
                      lucide='CircleDashedIcon'
                      tabler='IconCircleDashed'
                      hugeicons='DashedLineCircleIcon'
                      phosphor='CircleDashedIcon'
                      remixicon='RiLoader2Line'
                    />
                  )}
                </ItemMedia>
                <ItemContent>
                  <ItemTitle className={cn(task.done && 'text-muted-foreground line-through')}>{task.title}</ItemTitle>
                  <ItemDescription>{task.description}</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <CollapsibleTrigger asChild>
                    <Button variant='ghost' size='icon-sm' aria-label={`Steps for ${task.title}`}>
                      <IconPlaceholder
                        lucide='ChevronDownIcon'
                        tabler='IconChevronDown'
                        hugeicons='ArrowDown01Icon'
                        phosphor='CaretDownIcon'
                        remixicon='RiArrowDownSLine'
                        className={cn('transition-transform', isOpen && 'rotate-180')}
                      />
                    </Button>
                  </CollapsibleTrigger>
                </ItemActions>
                <CollapsibleContent asChild>
                  <ItemFooter className='flex-col items-stretch gap-3'>
                    <ol className='border-border ml-4 space-y-2 border-l pl-4'>
                      {task.steps.map((step, index) => (
                        <li key={step} className='text-muted-foreground flex gap-2 text-sm'>
                          <span className='text-foreground font-medium tabular-nums'>{index + 1}.</span>
                          {step}
                        </li>
                      ))}
                    </ol>
                    <Button size='sm' variant={task.done ? 'outline' : 'default'} className='self-end'>
                      {task.action}
                    </Button>
                  </ItemFooter>
                </CollapsibleContent>
              </Item>
            </Collapsible>
          )
        })}
      </ItemGroup>
    </div>
  )
}

export default ItemSecurityChecklistDemo
