'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { Button } from '@/registry/radix/ui/button'
import { Field, FieldDescription, FieldLabel } from '@/registry/radix/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from '@/registry/radix/ui/input-group'

const presets = [5, 10, 20]

const FieldTipAmountDemo = () => {
  // States
  const [amount, setAmount] = useState('10')

  return (
    <Field className='w-full max-w-xs'>
      <FieldLabel htmlFor='tip-amount'>Leave a tip</FieldLabel>
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>$</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          id='tip-amount'
          type='number'
          inputMode='decimal'
          min={0}
          step={1}
          value={amount}
          onChange={event => setAmount(event.target.value)}
          className='tabular-nums'
        />
        <InputGroupAddon align='inline-end'>
          <InputGroupText>USD</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      <div className='flex gap-1.5'>
        {presets.map(preset => (
          <Button
            key={preset}
            type='button'
            size='sm'
            variant={Number(amount) === preset ? 'secondary' : 'ghost'}
            aria-pressed={Number(amount) === preset}
            onClick={() => setAmount(String(preset))}
            className='flex-1 tabular-nums'
          >
            ${preset}
          </Button>
        ))}
      </div>
      <FieldDescription>100% goes to your courier.</FieldDescription>
    </Field>
  )
}

export default FieldTipAmountDemo
