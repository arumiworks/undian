'use client'

// React Imports
import type { KeyboardEvent } from 'react'
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Field, FieldDescription, FieldLabel } from '@/registry/radix/ui/field'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/registry/radix/ui/input-group'

const FieldCapsLockDemo = () => {
  // States
  const [capsLock, setCapsLock] = useState(false)
  const [visible, setVisible] = useState(false)

  const detectCapsLock = (event: KeyboardEvent<HTMLInputElement>) => {
    setCapsLock(event.getModifierState('CapsLock'))
  }

  return (
    <Field className='w-full max-w-xs'>
      <div className='flex items-center justify-between gap-2'>
        <FieldLabel htmlFor='sign-in-password'>Password</FieldLabel>
        <a href='#' className='text-muted-foreground hover:text-foreground text-xs underline-offset-4 hover:underline'>
          Forgot?
        </a>
      </div>
      <InputGroup>
        <InputGroupAddon>
          <IconPlaceholder
            lucide='LockIcon'
            tabler='IconLock'
            hugeicons='SquareLock02Icon'
            phosphor='LockIcon'
            remixicon='RiLockLine'
          />
        </InputGroupAddon>
        <InputGroupInput
          id='sign-in-password'
          type={visible ? 'text' : 'password'}
          autoComplete='current-password'
          placeholder='Enter your password'
          onKeyDown={detectCapsLock}
          onKeyUp={detectCapsLock}
          onBlur={() => setCapsLock(false)}
          aria-describedby='sign-in-password-hint'
        />
        <InputGroupAddon align='inline-end'>
          <InputGroupButton
            size='icon-xs'
            onClick={() => setVisible(current => !current)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
          >
            {visible ? (
              <IconPlaceholder
                lucide='EyeOffIcon'
                tabler='IconEyeOff'
                hugeicons='ViewOffSlashIcon'
                phosphor='EyeSlashIcon'
                remixicon='RiEyeOffLine'
              />
            ) : (
              <IconPlaceholder
                lucide='EyeIcon'
                tabler='IconEye'
                hugeicons='ViewIcon'
                phosphor='EyeIcon'
                remixicon='RiEyeLine'
              />
            )}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <FieldDescription id='sign-in-password-hint' aria-live='polite' className='flex items-center gap-1.5'>
        {capsLock ? (
          <>
            <IconPlaceholder
              lucide='InfoIcon'
              tabler='IconInfoCircle'
              hugeicons='InformationCircleIcon'
              phosphor='InfoIcon'
              remixicon='RiInformationLine'
              className='text-foreground size-3.5'
            />
            <span className='text-foreground'>Caps Lock is on</span>
          </>
        ) : (
          'At least 8 characters.'
        )}
      </FieldDescription>
    </Field>
  )
}

export default FieldCapsLockDemo
