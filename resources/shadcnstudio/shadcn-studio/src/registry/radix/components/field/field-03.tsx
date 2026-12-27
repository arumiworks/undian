'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Field, FieldDescription, FieldLabel } from '@/registry/radix/ui/field'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/registry/radix/ui/input-group'

const pricePerSeat = 12
const minSeats = 1
const maxSeats = 50

const FieldSeatStepperDemo = () => {
  // States
  const [seats, setSeats] = useState(3)

  const update = (next: number) => setSeats(Math.min(Math.max(next, minSeats), maxSeats))

  return (
    <Field className='w-full max-w-48'>
      <FieldLabel htmlFor='team-seats'>Seats</FieldLabel>
      <InputGroup>
        <InputGroupAddon>
          <InputGroupButton
            size='icon-xs'
            onClick={() => update(seats - 1)}
            disabled={seats <= minSeats}
            aria-label='Remove a seat'
          >
            <IconPlaceholder
              lucide='MinusIcon'
              tabler='IconMinus'
              hugeicons='MinusSignIcon'
              phosphor='MinusIcon'
              remixicon='RiSubtractLine'
            />
          </InputGroupButton>
        </InputGroupAddon>
        <InputGroupInput
          id='team-seats'
          type='number'
          inputMode='numeric'
          min={minSeats}
          max={maxSeats}
          value={seats}
          onChange={event => update(Number(event.target.value) || minSeats)}
          aria-describedby='team-seats-total'
          className='text-center tabular-nums'
        />
        <InputGroupAddon align='inline-end'>
          <InputGroupButton
            size='icon-xs'
            onClick={() => update(seats + 1)}
            disabled={seats >= maxSeats}
            aria-label='Add a seat'
          >
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
            />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <FieldDescription id='team-seats-total' aria-live='polite'>
        ${seats * pricePerSeat}/month · ${pricePerSeat} per seat
      </FieldDescription>
    </Field>
  )
}

export default FieldSeatStepperDemo
