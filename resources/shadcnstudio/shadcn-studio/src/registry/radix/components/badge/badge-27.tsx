'use client'

import { useId, useState } from 'react'

import { cn } from '@/registry/radix/lib/utils'

type SegmentedPillOption = {
  value: string
  label: string
  disabled?: boolean
}

type SegmentedPillProps = {
  options: SegmentedPillOption[]
  value: string
  onValueChange: (value: string) => void
  label: string
  disabled?: boolean
  className?: string
}

const SegmentedPill = ({ options, value, onValueChange, label, disabled, className }: SegmentedPillProps) => {
  const name = useId()
  const activeIndex = options.findIndex(option => option.value === value)

  return (
    <fieldset
      disabled={disabled}
      className={cn('bg-muted inline-flex rounded-full p-1 disabled:opacity-50', className)}
    >
      <legend className='sr-only'>{label}</legend>
      <div className='relative grid auto-cols-fr grid-flow-col'>
        {activeIndex >= 0 && (
          <span
            aria-hidden='true'
            className='bg-background dark:bg-input/50 absolute inset-y-0 left-0 rounded-full shadow-sm transition-transform duration-300 ease-out motion-reduce:transition-none'
            style={{ width: `${100 / options.length}%`, transform: `translateX(${activeIndex * 100}%)` }}
          />
        )}
        {options.map(option => (
          <label key={option.value} className='relative cursor-pointer has-disabled:cursor-not-allowed'>
            <input
              type='radio'
              name={name}
              value={option.value}
              checked={value === option.value}
              disabled={option.disabled}
              onChange={() => onValueChange(option.value)}
              className='peer sr-only'
            />
            <span className='text-muted-foreground peer-checked:text-foreground peer-focus-visible:ring-ring/50 peer-enabled:hover:text-foreground flex h-8 items-center justify-center rounded-full px-5 text-sm font-medium transition-colors peer-focus-visible:ring-[3px] peer-disabled:opacity-50'>
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

const options: SegmentedPillOption[] = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' }
]

const SegmentedPillDemo = () => {
  const [value, setValue] = useState('week')

  return <SegmentedPill label='Select time range' options={options} value={value} onValueChange={setValue} />
}

export default SegmentedPillDemo
