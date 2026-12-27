'use client'

// React Imports
import type { KeyboardEvent } from 'react'
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator
} from '@/registry/radix/ui/field'
import { Input } from '@/registry/radix/ui/input'
import { Kbd } from '@/registry/radix/ui/kbd'

type Setting = {
  id: string
  label: string
  description: string
  initialValue: string
  validate: (value: string) => string | null
}

const settings: Setting[] = [
  {
    id: 'display-name',
    label: 'Display name',
    description: 'How you appear in comments and mentions.',
    initialValue: 'Ava Thompson',
    validate: value => (value.trim().length < 2 ? 'Use at least 2 characters.' : null)
  },
  {
    id: 'username',
    label: 'Username',
    description: 'Used in your profile link.',
    initialValue: 'ava.t',
    validate: value =>
      /^[a-z0-9._]{3,20}$/.test(value) ? null : '3–20 lowercase letters, numbers, dots, or underscores.'
  }
]

const EditableSetting = ({ setting }: { setting: Setting }) => {
  // States
  const [value, setValue] = useState(setting.initialValue)
  const [draft, setDraft] = useState(setting.initialValue)
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const startEditing = () => {
    setDraft(value)
    setError(null)
    setEditing(true)
  }

  const save = () => {
    const message = setting.validate(draft)

    if (message) {
      setError(message)

      return
    }

    setValue(draft.trim())
    setEditing(false)
  }

  const cancel = () => {
    setError(null)
    setEditing(false)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      save()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      cancel()
    }
  }

  return (
    <Field orientation='responsive' data-invalid={!!error}>
      <FieldContent>
        <FieldLabel htmlFor={setting.id}>{setting.label}</FieldLabel>
        <FieldDescription>{setting.description}</FieldDescription>
      </FieldContent>
      {editing ? (
        <div className='flex flex-col gap-1.5'>
          <div className='flex items-center gap-1.5'>
            <Input
              id={setting.id}
              value={draft}
              onChange={event => {
                setDraft(event.target.value)
                setError(null)
              }}
              onKeyDown={handleKeyDown}
              aria-invalid={!!error}
              aria-describedby={`${setting.id}-hint`}
              autoFocus
              className='h-8'
            />
            <Button size='icon-sm' onClick={save} aria-label={`Save ${setting.label.toLowerCase()}`}>
              <IconPlaceholder
                lucide='CheckIcon'
                tabler='IconCheck'
                hugeicons='Tick02Icon'
                phosphor='CheckIcon'
                remixicon='RiCheckLine'
              />
            </Button>
            <Button variant='outline' size='icon-sm' onClick={cancel} aria-label='Cancel editing'>
              <IconPlaceholder
                lucide='XIcon'
                tabler='IconX'
                hugeicons='Cancel01Icon'
                phosphor='XIcon'
                remixicon='RiCloseLine'
              />
            </Button>
          </div>
          {error ? (
            <FieldError id={`${setting.id}-hint`}>{error}</FieldError>
          ) : (
            <p id={`${setting.id}-hint`} className='text-muted-foreground flex items-center gap-1 text-xs'>
              <Kbd>Enter</Kbd> to save, <Kbd>Esc</Kbd> to cancel
            </p>
          )}
        </div>
      ) : (
        <div className='flex items-center justify-between gap-2'>
          <span className='truncate text-sm font-medium'>{value}</span>
          <Button variant='ghost' size='sm' onClick={startEditing} aria-label={`Edit ${setting.label.toLowerCase()}`}>
            <IconPlaceholder
              lucide='PencilIcon'
              tabler='IconPencil'
              hugeicons='Edit03Icon'
              phosphor='PencilIcon'
              remixicon='RiPencilLine'
            />
            Edit
          </Button>
        </div>
      )}
    </Field>
  )
}

const FieldInlineEditDemo = () => {
  return (
    <FieldGroup className='w-full max-w-xl gap-5 rounded-lg border p-5'>
      {settings.map((setting, index) => (
        <div key={setting.id} className='flex flex-col gap-5'>
          {index > 0 && <FieldSeparator />}
          <EditableSetting setting={setting} />
        </div>
      ))}
    </FieldGroup>
  )
}

export default FieldInlineEditDemo
