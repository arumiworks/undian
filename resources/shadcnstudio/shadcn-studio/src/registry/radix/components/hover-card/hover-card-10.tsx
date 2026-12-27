'use client'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/radix/ui/badge'
import { Button } from '@/registry/radix/ui/button'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/registry/radix/ui/hover-card'
import { Progress } from '@/registry/radix/ui/progress'
import { Separator } from '@/registry/radix/ui/separator'

// Hook Imports
import { useIsMobile } from '@/registry/radix/hooks/use-mobile'

const settings = [
  { label: 'Session timeout', description: 'Sign out idle members', value: '30 min' },
  { label: 'Login alerts', description: 'Email on new device sign-in', value: 'On' }
]

const proFeatures = [
  'Unlimited audit log exports',
  'Stream events to your SIEM',
  '1-year log retention',
  'Enforce SSO for all members'
]

const exportsUsed = 3
const exportsLimit = 3

const HoverCardUpgradeDemo = () => {
  // Hooks
  const isMobile = useIsMobile()

  return (
    <div className='w-full max-w-sm divide-y rounded-xl border'>
      {settings.map(setting => (
        <div key={setting.label} className='flex items-center justify-between gap-4 px-4 py-3'>
          <div>
            <p className='text-sm font-medium'>{setting.label}</p>
            <p className='text-muted-foreground text-xs'>{setting.description}</p>
          </div>
          <span className='text-muted-foreground text-sm'>{setting.value}</span>
        </div>
      ))}
      <HoverCard openDelay={150} closeDelay={200}>
        <HoverCardTrigger asChild>
          <button
            type='button'
            className='hover:bg-muted/50 focus-visible:ring-ring/50 flex w-full cursor-pointer items-center justify-between gap-4 rounded-b-xl px-4 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset'
          >
            <span>
              <span className='text-muted-foreground block text-sm font-medium'>Audit log export</span>
              <span className='text-muted-foreground block text-xs'>Download a CSV of every workspace event</span>
            </span>
            <Badge variant='outline'>
              <IconPlaceholder
                lucide='LockIcon'
                tabler='IconLock'
                hugeicons='SquareLock02Icon'
                phosphor='LockIcon'
                remixicon='RiLockLine'
              />
              Pro
            </Badge>
          </button>
        </HoverCardTrigger>
        <HoverCardContent
          collisionPadding={8}
          side={isMobile ? 'bottom' : 'right'}
          align='start'
          sideOffset={8}
          className='w-64 p-0 sm:w-72'
        >
          <div className='flex items-center gap-3 p-4'>
            <span className='bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-md'>
              <IconPlaceholder
                lucide='SparklesIcon'
                tabler='IconSparkles'
                hugeicons='SparklesIcon'
                phosphor='SparkleIcon'
                remixicon='RiSparkling2Fill'
                className='size-4'
              />
            </span>
            <div>
              <p className='text-sm font-semibold'>Unlock with Pro</p>
              <p className='text-muted-foreground text-xs'>$24 per seat / month</p>
            </div>
          </div>
          <div className='space-y-2 px-4 pb-4'>
            <div className='flex items-center justify-between text-xs'>
              <span className='text-muted-foreground'>Exports this month</span>
              <span className='font-medium tabular-nums'>
                {exportsUsed} / {exportsLimit}
              </span>
            </div>
            <Progress value={(exportsUsed / exportsLimit) * 100} aria-label='Free plan exports used' />
            <p className='text-destructive text-xs'>You&apos;ve reached the Free plan limit.</p>
          </div>
          <Separator />
          <ul className='space-y-2 p-4'>
            {proFeatures.map(feature => (
              <li key={feature} className='flex items-center gap-2 text-sm'>
                <IconPlaceholder
                  lucide='CircleCheckIcon'
                  tabler='IconCircleCheck'
                  hugeicons='CheckmarkCircle02Icon'
                  phosphor='CheckCircleIcon'
                  remixicon='RiCheckboxCircleLine'
                  className='text-primary size-4 shrink-0'
                />
                {feature}
              </li>
            ))}
          </ul>
          <div className='space-y-2 border-t p-4'>
            <Button className='w-full'>Upgrade to Pro</Button>
            <p className='text-muted-foreground text-center text-xs'>14-day free trial, no card required</p>
          </div>
        </HoverCardContent>
      </HoverCard>
    </div>
  )
}

export default HoverCardUpgradeDemo
