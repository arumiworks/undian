'use client'

// React Imports
import type { ClipboardEvent, KeyboardEvent } from 'react'
import { useRef, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/radix/ui/badge'
import { Button } from '@/registry/radix/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/registry/radix/ui/field'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

const seats = 10
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const FieldInviteEmailsDemo = () => {
  // States
  const [emails, setEmails] = useState<string[]>(['maya@acme.co', 'jordan@acme', 'li.wei@acme.co'])
  const [draft, setDraft] = useState('')

  // Refs
  const inputRef = useRef<HTMLInputElement>(null)

  // Vars
  const invalidEmails = emails.filter(email => !emailPattern.test(email))
  const validCount = emails.length - invalidEmails.length
  const seatsLeft = seats - validCount

  const addEmails = (raw: string) => {
    const incoming = raw
      .split(/[\s,;]+/)
      .map(email => email.trim().toLowerCase())
      .filter(Boolean)

    if (incoming.length === 0) return

    setEmails(current => [...current, ...incoming.filter(email => !current.includes(email))])
    setDraft('')
  }

  const removeEmail = (email: string) => {
    setEmails(current => current.filter(item => item !== email))
    inputRef.current?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (['Enter', ',', ' ', 'Tab'].includes(event.key) && draft.trim()) {
      event.preventDefault()
      addEmails(draft)
    } else if (event.key === 'Backspace' && !draft && emails.length > 0) {
      setEmails(current => current.slice(0, -1))
    }
  }

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault()
    addEmails(event.clipboardData.getData('text'))
  }

  return (
    <Field data-invalid={invalidEmails.length > 0} className='w-full max-w-md'>
      <div className='flex items-baseline justify-between gap-2'>
        <FieldLabel htmlFor='invite-emails'>Invite teammates</FieldLabel>
        <span className='text-muted-foreground text-xs tabular-nums'>
          {seatsLeft} of {seats} seats left
        </span>
      </div>
      <div
        className={cn(
          'border-input dark:bg-input/30 focus-within:border-ring focus-within:ring-ring/50 flex min-h-9 w-full cursor-text flex-wrap items-center gap-1.5 rounded-md border px-2 py-1.5 shadow-xs transition-shadow focus-within:ring-2',
          invalidEmails.length > 0 &&
            'border-destructive focus-within:border-destructive focus-within:ring-destructive/20'
        )}
        onClick={() => inputRef.current?.focus()}
      >
        {emails.map(email => {
          const invalid = !emailPattern.test(email)

          return (
            <Badge key={email} variant={invalid ? 'destructive' : 'secondary'} className='gap-1 pr-0.5'>
              {email}
              <button
                type='button'
                onClick={event => {
                  event.stopPropagation()
                  removeEmail(email)
                }}
                className='hover:bg-foreground/10 focus-visible:ring-ring/50 cursor-pointer rounded-full p-0.5 outline-none focus-visible:ring-2'
                aria-label={`Remove ${email}`}
              >
                <IconPlaceholder
                  lucide='XIcon'
                  tabler='IconX'
                  hugeicons='Cancel01Icon'
                  phosphor='XIcon'
                  remixicon='RiCloseLine'
                  className='size-3'
                />
              </button>
            </Badge>
          )
        })}
        <input
          ref={inputRef}
          id='invite-emails'
          type='text'
          inputMode='email'
          value={draft}
          onChange={event => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onBlur={() => addEmails(draft)}
          placeholder={emails.length ? 'Add more…' : 'name@company.com'}
          aria-invalid={invalidEmails.length > 0}
          className='placeholder:text-muted-foreground min-w-24 flex-1 bg-transparent py-0.5 text-sm outline-none'
        />
      </div>
      <FieldError
        errors={invalidEmails.map(email => ({ message: `${email} doesn't look like a complete email address.` }))}
      />
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <FieldDescription>Paste a list, or press Enter after each address.</FieldDescription>
        <Button
          type='button'
          size='sm'
          disabled={validCount === 0 || invalidEmails.length > 0 || seatsLeft < 0}
          onClick={() => setEmails([])}
        >
          <IconPlaceholder
            lucide='UserPlusIcon'
            tabler='IconUserPlus'
            hugeicons='UserAdd02Icon'
            phosphor='UserPlusIcon'
            remixicon='RiUserAddLine'
          />
          {validCount > 0 ? `Send ${validCount} ${validCount === 1 ? 'invite' : 'invites'}` : 'Send invites'}
        </Button>
      </div>
    </Field>
  )
}

export default FieldInviteEmailsDemo
