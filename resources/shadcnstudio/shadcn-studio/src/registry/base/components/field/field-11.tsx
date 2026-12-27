'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { Field, FieldDescription, FieldLabel } from '@/registry/base/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from '@/registry/base/ui/input-group'
import { Slider } from '@/registry/base/ui/slider'

// Util Imports
import { cn } from '@/registry/base/lib/utils'

const min = 0
const max = 12000
const step = 500

const projectsPerBucket = [4, 9, 16, 24, 31, 38, 34, 29, 27, 22, 19, 17, 14, 12, 10, 9, 7, 6, 5, 4, 3, 3, 2, 2]

const tallestBucket = Math.max(...projectsPerBucket)
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

const FieldBudgetRangeDemo = () => {
  // States
  const [range, setRange] = useState<[number, number]>([2000, 7500])

  // Vars
  const matching = projectsPerBucket.reduce((total, count, index) => {
    const bucketStart = index * step

    return bucketStart >= range[0] && bucketStart < range[1] ? total + count : total
  }, 0)

  const updateBound = (bound: 0 | 1, raw: string) => {
    const value = Number(raw)

    if (Number.isNaN(value)) return

    setRange(current =>
      bound === 0
        ? [Math.min(Math.max(value, min), current[1]), current[1]]
        : [current[0], Math.max(Math.min(value, max), current[0])]
    )
  }

  return (
    <Field className='w-full max-w-sm'>
      <div className='flex items-baseline justify-between gap-2'>
        <FieldLabel htmlFor='budget-min'>Project budget</FieldLabel>
        <span className='text-muted-foreground text-xs' aria-live='polite'>
          <span className='text-foreground font-medium tabular-nums'>{matching}</span> projects match
        </span>
      </div>
      <div className='flex flex-col'>
        <div className='flex h-16 items-end gap-0.5' aria-hidden='true'>
          {projectsPerBucket.map((count, index) => {
            const bucketStart = index * step
            const inRange = bucketStart >= range[0] && bucketStart < range[1]

            return (
              <span
                key={bucketStart}
                className={cn('flex-1 rounded-t-sm transition-colors', inRange ? 'bg-primary' : 'bg-muted')}
                style={{ height: `${(count / tallestBucket) * 100}%` }}
              />
            )
          })}
        </div>
        <Slider
          value={range}
          onValueChange={value => {
            const [start, end] = value as number[]

            setRange([start, end])
          }}
          min={min}
          max={max}
          step={step}
          minStepsBetweenValues={1}
          aria-label='Budget range'
        />
      </div>
      <div className='flex items-center gap-2'>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>Min</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            id='budget-min'
            type='number'
            inputMode='numeric'
            min={min}
            max={range[1]}
            step={step}
            value={range[0]}
            onChange={event => updateBound(0, event.target.value)}
            className='tabular-nums'
          />
        </InputGroup>
        <span className='text-muted-foreground' aria-hidden='true'>
          –
        </span>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>Max</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            type='number'
            inputMode='numeric'
            min={range[0]}
            max={max}
            step={step}
            value={range[1]}
            onChange={event => updateBound(1, event.target.value)}
            aria-label='Maximum budget'
            className='tabular-nums'
          />
        </InputGroup>
      </div>
      <FieldDescription>
        Showing projects between {currency.format(range[0])} and {currency.format(range[1])}.
      </FieldDescription>
    </Field>
  )
}

export default FieldBudgetRangeDemo
