'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/registry/radix/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from '@/registry/radix/ui/input-group'
import { Spinner } from '@/registry/radix/ui/spinner'

type Status = 'idle' | 'checking' | 'available' | 'taken' | 'invalid'

const claimedSlugs = ['acme', 'studio', 'design', 'admin', 'acme-hq']
const slugPattern = /^[a-z0-9](?:[a-z0-9-]{1,22}[a-z0-9])$/

const resolveStatus = (slug: string): Status => {
  if (!slug) return 'idle'
  if (!slugPattern.test(slug)) return 'invalid'

  return claimedSlugs.includes(slug) ? 'taken' : 'available'
}

const FieldWorkspaceUrlDemo = () => {
  // States
  const [slug, setSlug] = useState('acme')
  const [status, setStatus] = useState<Status>(() => resolveStatus('acme'))

  // Refs
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timeoutRef.current), [])

  const check = (next: string) => {
    setSlug(next)
    clearTimeout(timeoutRef.current)

    if (!next) {
      setStatus('idle')

      return
    }

    setStatus('checking')
    timeoutRef.current = setTimeout(() => setStatus(resolveStatus(next)), 600)
  }

  const suggestions = [`${slug}-team`, `get-${slug}`, `${slug}-labs`].filter(
    suggestion => resolveStatus(suggestion) === 'available'
  )

  const invalid = status === 'taken' || status === 'invalid'

  return (
    <Field data-invalid={invalid} className='w-full max-w-sm'>
      <FieldLabel htmlFor='workspace-url'>Workspace URL</FieldLabel>
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>acme.studio/</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          id='workspace-url'
          value={slug}
          onChange={event => check(event.target.value.toLowerCase().replace(/\s+/g, '-'))}
          aria-invalid={invalid}
          aria-describedby='workspace-url-status'
          spellCheck={false}
          autoComplete='off'
          className='pl-0.5'
        />
        <InputGroupAddon align='inline-end'>
          {status === 'checking' && <Spinner />}
          {status === 'available' && (
            <IconPlaceholder
              lucide='CircleCheckIcon'
              tabler='IconCircleCheck'
              hugeicons='CheckmarkCircle02Icon'
              phosphor='CheckCircleIcon'
              remixicon='RiCheckboxCircleLine'
              className='text-primary size-4'
            />
          )}
          {invalid && (
            <IconPlaceholder
              lucide='CircleAlertIcon'
              tabler='IconExclamationCircle'
              hugeicons='AlertCircleIcon'
              phosphor='WarningCircleIcon'
              remixicon='RiErrorWarningLine'
              className='text-destructive size-4'
            />
          )}
        </InputGroupAddon>
      </InputGroup>
      <div id='workspace-url-status' aria-live='polite' className='flex flex-col gap-2'>
        {status === 'taken' && (
          <>
            <FieldError>acme.studio/{slug} is already claimed.</FieldError>
            {suggestions.length > 0 && (
              <div className='flex flex-wrap items-center gap-1.5'>
                <span className='text-muted-foreground text-xs'>Try</span>
                {suggestions.map(suggestion => (
                  <Button
                    key={suggestion}
                    type='button'
                    variant='outline'
                    size='xs'
                    className='rounded-full font-mono'
                    onClick={() => check(suggestion)}
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
            )}
          </>
        )}
        {status === 'invalid' && (
          <FieldError>
            Use 3–24 lowercase letters, numbers, or hyphens, not starting or ending with a hyphen.
          </FieldError>
        )}
        {status === 'available' && (
          <FieldDescription>
            <span className='text-foreground font-medium'>acme.studio/{slug}</span> is available. It&apos;s yours to
            claim.
          </FieldDescription>
        )}
        {(status === 'idle' || status === 'checking') && (
          <FieldDescription>
            {status === 'checking' ? 'Checking availability…' : 'This is where your team will sign in.'}
          </FieldDescription>
        )}
      </div>
    </Field>
  )
}

export default FieldWorkspaceUrlDemo
