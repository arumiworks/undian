'use client'

// React Imports
import type { ChangeEvent, KeyboardEvent } from 'react'
import { useRef, useState } from 'react'

// Component Imports
import { FieldDescription, FieldLegend, FieldSet } from '@/registry/radix/ui/field'
import { Input } from '@/registry/radix/ui/input'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

type Part = 'month' | 'day' | 'year'

const parts: { id: Part; label: string; placeholder: string; length: number; className: string }[] = [
  { id: 'month', label: 'Month', placeholder: 'MM', length: 2, className: 'w-14' },
  { id: 'day', label: 'Day', placeholder: 'DD', length: 2, className: 'w-14' },
  { id: 'year', label: 'Year', placeholder: 'YYYY', length: 4, className: 'w-20' }
]

const FieldDateOfBirthDemo = () => {
  // States
  const [values, setValues] = useState<Record<Part, string>>({ month: '', day: '', year: '' })

  // Refs
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  const handleChange = (index: number, event: ChangeEvent<HTMLInputElement>) => {
    const part = parts[index]
    const digits = event.target.value.replace(/\D/g, '').slice(0, part.length)

    setValues(current => ({ ...current, [part.id]: digits }))

    if (digits.length === part.length) inputRefs.current[index + 1]?.focus()
  }

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !event.currentTarget.value) inputRefs.current[index - 1]?.focus()
  }

  return (
    <FieldSet className='w-fit'>
      <FieldLegend variant='label'>Date of birth</FieldLegend>
      <div className='flex items-center gap-2'>
        {parts.map((part, index) => (
          <div key={part.id} className='flex items-center gap-2'>
            {index > 0 && (
              <span className='text-muted-foreground' aria-hidden='true'>
                /
              </span>
            )}
            <Input
              ref={element => {
                inputRefs.current[index] = element
              }}
              value={values[part.id]}
              onChange={event => handleChange(index, event)}
              onKeyDown={event => handleKeyDown(index, event)}
              inputMode='numeric'
              autoComplete={`bday-${part.id}`}
              placeholder={part.placeholder}
              aria-label={part.label}
              className={cn('text-center tabular-nums', part.className)}
            />
          </div>
        ))}
      </div>
      <FieldDescription>You must be 18 or older to open an account.</FieldDescription>
    </FieldSet>
  )
}

export default FieldDateOfBirthDemo
