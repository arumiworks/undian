'use client'

// React Imports
import type { ReactNode } from 'react'
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle
} from '@/registry/radix/ui/field'
import { Switch } from '@/registry/radix/ui/switch'

type Channel = 'email' | 'push' | 'sms'

const channels: { id: Channel; label: string; icon: ReactNode }[] = [
  {
    id: 'email',
    label: 'Email',
    icon: (
      <IconPlaceholder
        lucide='MailIcon'
        tabler='IconMail'
        hugeicons='MailIcon'
        phosphor='EnvelopeIcon'
        remixicon='RiMailLine'
        className='size-4'
      />
    )
  },
  {
    id: 'push',
    label: 'Push',
    icon: (
      <IconPlaceholder
        lucide='SmartphoneIcon'
        tabler='IconDeviceMobile'
        hugeicons='SmartPhone01Icon'
        phosphor='DeviceMobileCameraIcon'
        remixicon='RiSmartphoneLine'
        className='size-4'
      />
    )
  },
  {
    id: 'sms',
    label: 'SMS',
    icon: (
      <IconPlaceholder
        lucide='MessageSquareIcon'
        tabler='IconMessage'
        hugeicons='Comment02Icon'
        phosphor='Chat'
        remixicon='RiChat4Line'
        className='size-4'
      />
    )
  }
]

const events = [
  { id: 'mentions', title: 'Mentions & replies', description: 'When someone tags you or answers your comment.' },
  { id: 'assigned', title: 'Assigned to you', description: 'New tasks and changes to their due dates.' },
  { id: 'digest', title: 'Weekly digest', description: 'A Monday summary of what moved last week.' },
  { id: 'security', title: 'Security alerts', description: 'New sign-ins and password changes.', locked: true }
]

const initialMatrix: Record<string, Record<Channel, boolean>> = {
  mentions: { email: true, push: true, sms: false },
  assigned: { email: true, push: false, sms: false },
  digest: { email: true, push: false, sms: false },
  security: { email: true, push: true, sms: true }
}

const FieldNotificationMatrixDemo = () => {
  // States
  const [matrix, setMatrix] = useState(initialMatrix)
  const [paused, setPaused] = useState(false)

  const toggle = (event: string, channel: Channel, checked: boolean) => {
    setMatrix(current => ({ ...current, [event]: { ...current[event], [channel]: checked } }))
  }

  return (
    <FieldSet className='w-full max-w-lg'>
      <FieldLegend>Notify me about</FieldLegend>
      <FieldDescription>Pick a channel for each kind of update.</FieldDescription>
      <div className='flex flex-col gap-4'>
        <div className='flex items-center gap-4' aria-hidden='true'>
          <span className='flex-1' />
          {channels.map(channel => (
            <span
              key={channel.id}
              className='text-muted-foreground flex w-10 flex-col items-center gap-1 text-xs font-medium'
            >
              {channel.icon}
              {channel.label}
            </span>
          ))}
        </div>
        {events.map(event => (
          <Field key={event.id} orientation='horizontal' className='gap-4'>
            <FieldContent>
              <FieldTitle>{event.title}</FieldTitle>
              <FieldDescription>{event.description}</FieldDescription>
            </FieldContent>
            {channels.map(channel => (
              <div key={channel.id} className='flex w-10 shrink-0 justify-center'>
                <Switch
                  size='sm'
                  checked={matrix[event.id][channel.id] && (!paused || !!event.locked)}
                  disabled={event.locked || paused}
                  onCheckedChange={checked => toggle(event.id, channel.id, checked)}
                  aria-label={`${event.title} by ${channel.label}`}
                />
              </div>
            ))}
          </Field>
        ))}
        <FieldSeparator />
        <Field orientation='horizontal'>
          <IconPlaceholder
            lucide='BellOffIcon'
            tabler='IconBellOff'
            hugeicons='NotificationOff01Icon'
            phosphor='BellSlashIcon'
            remixicon='RiNotificationOffLine'
            className='text-muted-foreground size-4 shrink-0'
          />
          <FieldContent>
            <FieldLabel htmlFor='pause-notifications'>Pause everything</FieldLabel>
            <FieldDescription>Security alerts always come through.</FieldDescription>
          </FieldContent>
          <Switch id='pause-notifications' checked={paused} onCheckedChange={setPaused} />
        </Field>
      </div>
    </FieldSet>
  )
}

export default FieldNotificationMatrixDemo
