'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/registry/radix/ui/avatar'
import { Button } from '@/registry/radix/ui/button'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/registry/radix/ui/hover-card'

const contact = {
  name: 'Daniel Kim',
  role: 'Support engineer',
  email: 'daniel.kim@acme.co',
  phone: '+1 (415) 555-0132'
}

const HoverCardContactDemo = () => {
  // States
  const [copied, setCopied] = useState<'email' | 'phone' | null>(null)

  // Refs
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timeoutRef.current), [])

  const copy = async (field: 'email' | 'phone') => {
    await navigator.clipboard.writeText(contact[field])
    setCopied(field)
    clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => setCopied(null), 1500)
  }

  const rows = [
    {
      field: 'email' as const,
      icon: (
        <IconPlaceholder
          lucide='MailIcon'
          tabler='IconMail'
          hugeicons='MailIcon'
          phosphor='EnvelopeIcon'
          remixicon='RiMailLine'
          className='text-muted-foreground size-4 shrink-0'
        />
      )
    },
    {
      field: 'phone' as const,
      icon: (
        <IconPlaceholder
          lucide='PhoneIcon'
          tabler='IconPhone'
          hugeicons='Call02Icon'
          phosphor='PhoneIcon'
          remixicon='RiPhoneLine'
          className='text-muted-foreground size-4 shrink-0'
        />
      )
    }
  ]

  return (
    <div className='flex w-full max-w-xs items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm'>
      <span className='text-muted-foreground'>Assignee</span>
      <HoverCard openDelay={150} closeDelay={200}>
        <HoverCardTrigger asChild>
          <button
            type='button'
            className='hover:bg-muted focus-visible:ring-ring/50 flex min-w-0 cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 font-medium outline-none focus-visible:ring-2'
          >
            <Avatar size='sm'>
              <AvatarImage
                src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-88.png?width=48&format=auto'
                alt={contact.name}
                loading='lazy'
              />
              <AvatarFallback>DK</AvatarFallback>
            </Avatar>
            <span className='truncate'>{contact.name}</span>
          </button>
        </HoverCardTrigger>
        <HoverCardContent collisionPadding={8} align='end' className='w-64 p-0'>
          <div className='px-3 pt-3 pb-2'>
            <p className='text-sm font-medium'>{contact.name}</p>
            <p className='text-muted-foreground text-xs'>{contact.role}</p>
          </div>
          <ul className='px-1.5 pb-1.5'>
            {rows.map(row => (
              <li key={row.field} className='hover:bg-muted flex items-center gap-2 rounded-md py-1 pr-1 pl-1.5'>
                {row.icon}
                <span className='min-w-0 flex-1 truncate text-sm'>{contact[row.field]}</span>
                <Button variant='ghost' size='icon-xs' onClick={() => copy(row.field)} aria-label={`Copy ${row.field}`}>
                  {copied === row.field ? (
                    <IconPlaceholder
                      lucide='CheckIcon'
                      tabler='IconCheck'
                      hugeicons='Tick02Icon'
                      phosphor='CheckIcon'
                      remixicon='RiCheckLine'
                    />
                  ) : (
                    <IconPlaceholder
                      lucide='CopyIcon'
                      tabler='IconCopy'
                      hugeicons='CopyIcon'
                      phosphor='CopyIcon'
                      remixicon='RiFileCopyLine'
                    />
                  )}
                </Button>
              </li>
            ))}
          </ul>
        </HoverCardContent>
      </HoverCard>
    </div>
  )
}

export default HoverCardContactDemo
