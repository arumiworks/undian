'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Field, FieldDescription, FieldLabel } from '@/registry/radix/ui/field'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/registry/radix/ui/input-group'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

const rules = [
  { label: '12+ characters', test: (value: string) => value.length >= 12 },
  { label: 'Upper & lowercase', test: (value: string) => /[a-z]/.test(value) && /[A-Z]/.test(value) },
  { label: 'A number', test: (value: string) => /\d/.test(value) },
  { label: 'A symbol', test: (value: string) => /[^A-Za-z0-9]/.test(value) }
]

const strengthLabels = ['Too weak', 'Weak', 'Fair', 'Strong', 'Excellent']
const segmentFills = ['bg-destructive', 'bg-destructive', 'bg-primary/50', 'bg-primary/75', 'bg-primary']

const estimateCrackTime = (value: string) => {
  if (!value) return null

  const pool =
    (/[a-z]/.test(value) ? 26 : 0) +
    (/[A-Z]/.test(value) ? 26 : 0) +
    (/\d/.test(value) ? 10 : 0) +
    (/[^A-Za-z0-9]/.test(value) ? 33 : 0)

  // Assumes an offline attack at ten billion guesses per second.
  const seconds = Math.pow(pool, value.length) / 1e10

  const year = 60 * 60 * 24 * 365

  if (seconds >= year * 1000) return 'centuries'

  const units: [number, string, string][] = [
    [year * 100, 'century', 'centuries'],
    [year, 'year', 'years'],
    [60 * 60 * 24 * 30, 'month', 'months'],
    [60 * 60 * 24, 'day', 'days'],
    [60 * 60, 'hour', 'hours'],
    [60, 'minute', 'minutes']
  ]

  for (const [size, singular, plural] of units) {
    if (seconds >= size) {
      const count = Math.floor(seconds / size)

      return `${count} ${count === 1 ? singular : plural}`
    }
  }

  return 'instantly'
}

const FieldPassphraseDemo = () => {
  // States
  const [value, setValue] = useState('')
  const [visible, setVisible] = useState(false)

  // Vars
  const passed = rules.map(rule => rule.test(value))
  const score = value ? passed.filter(Boolean).length : 0
  const crackTime = estimateCrackTime(value)

  return (
    <Field className='w-full max-w-sm'>
      <div className='flex items-baseline justify-between gap-2'>
        <FieldLabel htmlFor='passphrase'>Passphrase</FieldLabel>
        {value && (
          <span className='text-muted-foreground text-xs' aria-live='polite'>
            {strengthLabels[score]}
          </span>
        )}
      </div>
      <InputGroup>
        <InputGroupInput
          id='passphrase'
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={event => setValue(event.target.value)}
          placeholder='correct-Horse-battery-7'
          autoComplete='new-password'
          aria-describedby='passphrase-rules'
        />
        <InputGroupAddon align='inline-end'>
          <InputGroupButton
            size='icon-xs'
            onClick={() => setVisible(current => !current)}
            aria-label={visible ? 'Hide passphrase' : 'Show passphrase'}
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
      <div className='flex gap-1' aria-hidden='true'>
        {rules.map((rule, index) => (
          <span
            key={rule.label}
            className={cn(
              'h-1 flex-1 rounded-full transition-colors',
              index < score ? segmentFills[score] : 'bg-muted'
            )}
          />
        ))}
      </div>
      <ul id='passphrase-rules' className='grid grid-cols-2 gap-x-3 gap-y-1.5'>
        {rules.map((rule, index) => (
          <li
            key={rule.label}
            className={cn(
              'flex items-center gap-1.5 text-xs transition-colors',
              passed[index] ? 'text-foreground' : 'text-muted-foreground'
            )}
          >
            {passed[index] ? (
              <IconPlaceholder
                lucide='CheckIcon'
                tabler='IconCheck'
                hugeicons='Tick02Icon'
                phosphor='CheckIcon'
                remixicon='RiCheckLine'
                className='text-primary size-3.5 shrink-0'
              />
            ) : (
              <IconPlaceholder
                lucide='CircleDashedIcon'
                tabler='IconCircleDashed'
                hugeicons='DashedLineCircleIcon'
                phosphor='CircleDashedIcon'
                remixicon='RiCircleLine'
                className='size-3.5 shrink-0'
              />
            )}
            {rule.label}
            <span className='sr-only'>{passed[index] ? 'met' : 'not met'}</span>
          </li>
        ))}
      </ul>
      <FieldDescription>
        {crackTime ? (
          <>
            Estimated time to crack: <span className='text-foreground font-medium'>{crackTime}</span>
          </>
        ) : (
          'Use a phrase you can remember. Longer beats complex.'
        )}
      </FieldDescription>
    </Field>
  )
}

export default FieldPassphraseDemo
