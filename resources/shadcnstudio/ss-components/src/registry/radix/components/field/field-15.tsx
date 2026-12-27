'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Field, FieldDescription, FieldLabel } from '@/registry/radix/ui/field'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/registry/radix/ui/input-group'

const referralLink = 'https://acme.studio/join/ava-7Q2K'

const FieldCopyLinkDemo = () => {
  // States
  const [copied, setCopied] = useState(false)

  // Refs
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timeoutRef.current), [])

  const copy = async () => {
    await navigator.clipboard.writeText(referralLink)
    setCopied(true)
    clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Field className='w-full max-w-sm'>
      <FieldLabel htmlFor='referral-link'>Your referral link</FieldLabel>
      <InputGroup>
        <InputGroupInput
          id='referral-link'
          value={referralLink}
          readOnly
          onFocus={event => event.currentTarget.select()}
          aria-describedby='referral-link-hint'
          className='text-muted-foreground truncate'
        />
        <InputGroupAddon align='inline-end'>
          <InputGroupButton onClick={copy} aria-label={copied ? 'Link copied' : 'Copy link'}>
            {copied ? (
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
            {copied ? 'Copied' : 'Copy'}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <FieldDescription id='referral-link-hint' aria-live='polite'>
        {copied ? 'Link copied. Share it anywhere.' : 'Friends get 20% off, you get a free month.'}
      </FieldDescription>
    </Field>
  )
}

export default FieldCopyLinkDemo
