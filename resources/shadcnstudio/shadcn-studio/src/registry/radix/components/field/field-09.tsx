'use client'

// React Imports
import { useRef, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/radix/ui/badge'
import { Button } from '@/registry/radix/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/registry/radix/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/radix/ui/input-group'

type Brand = { name: string; pattern: RegExp; groups: number[]; cvcLength: number }
type Part = 'number' | 'expiry' | 'cvc'

const brands: Brand[] = [
  { name: 'Amex', pattern: /^3[47]/, groups: [4, 6, 5], cvcLength: 4 },
  { name: 'Visa', pattern: /^4/, groups: [4, 4, 4, 4], cvcLength: 3 },
  { name: 'Mastercard', pattern: /^(5[1-5]|2[2-7])/, groups: [4, 4, 4, 4], cvcLength: 3 },
  { name: 'Discover', pattern: /^6(011|5)/, groups: [4, 4, 4, 4], cvcLength: 3 }
]

const fallbackBrand: Brand = { name: '', pattern: /.*/, groups: [4, 4, 4, 4], cvcLength: 3 }

const detectBrand = (digits: string) => brands.find(brand => brand.pattern.test(digits)) ?? fallbackBrand
const cardLength = (brand: Brand) => brand.groups.reduce((total, size) => total + size, 0)

const formatNumber = (digits: string, groups: number[]) => {
  const chunks: string[] = []
  let index = 0

  for (const size of groups) {
    if (index >= digits.length) break
    chunks.push(digits.slice(index, index + size))
    index += size
  }

  return chunks.join(' ')
}

// Card networks use the Luhn checksum, so a single mistyped digit makes the number fail.
const passesLuhn = (digits: string) => {
  let sum = 0

  for (let index = 0; index < digits.length; index++) {
    let digit = Number(digits[digits.length - 1 - index])

    if (index % 2 === 1) {
      digit *= 2
      if (digit > 9) digit -= 9
    }

    sum += digit
  }

  return sum % 10 === 0
}

const validate = (number: string, expiry: string, cvc: string, brand: Brand): Record<Part, string | null> => {
  const month = Number(expiry.slice(0, 2))
  const year = 2000 + Number(expiry.slice(2))
  const now = new Date()
  const expired = year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)

  return {
    number:
      number.length < cardLength(brand)
        ? 'Enter the full card number.'
        : passesLuhn(number)
          ? null
          : 'This card number isn’t valid. Check for a typo.',
    expiry:
      expiry.length < 4
        ? 'Enter month and year.'
        : month < 1 || month > 12
          ? 'Month must be 01–12.'
          : expired
            ? 'This card has expired.'
            : null,
    cvc: cvc.length < brand.cvcLength ? `Enter ${brand.cvcLength} digits.` : null
  }
}

const FieldCardPaymentDemo = () => {
  // States
  const [number, setNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvc, setCvc] = useState('')
  const [touched, setTouched] = useState<Record<Part, boolean>>({ number: false, expiry: false, cvc: false })
  const [paid, setPaid] = useState(false)

  // Refs
  const expiryRef = useRef<HTMLInputElement>(null)
  const cvcRef = useRef<HTMLInputElement>(null)

  // Vars
  const brand = detectBrand(number)
  const errors = validate(number, expiry, cvc, brand)
  const complete = !errors.number && !errors.expiry && !errors.cvc
  const formattedExpiry = expiry.length > 2 ? `${expiry.slice(0, 2)} / ${expiry.slice(2)}` : expiry

  const showError = (part: Part) => touched[part] && !!errors[part]
  const touch = (part: Part, value: string) => value && setTouched(current => ({ ...current, [part]: true }))

  const handleNumberChange = (value: string) => {
    const digits = value.replace(/\D/g, '')
    const next = digits.slice(0, cardLength(detectBrand(digits)))

    setNumber(next)
    setPaid(false)

    if (next.length === cardLength(detectBrand(next))) {
      setTouched(current => ({ ...current, number: true }))

      if (passesLuhn(next)) expiryRef.current?.focus()
    }
  }

  const handleExpiryChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4)

    setExpiry(digits)
    setPaid(false)

    if (digits.length === 4) cvcRef.current?.focus()
  }

  return (
    <FieldGroup className='w-full max-w-sm gap-4'>
      <Field data-invalid={showError('number')}>
        <FieldLabel htmlFor='card-number'>Card number</FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <IconPlaceholder
              lucide='CreditCardIcon'
              tabler='IconCreditCard'
              hugeicons='CreditCardIcon'
              phosphor='CreditCardIcon'
              remixicon='RiBankCardLine'
            />
          </InputGroupAddon>
          <InputGroupInput
            id='card-number'
            value={formatNumber(number, brand.groups)}
            onChange={event => handleNumberChange(event.target.value)}
            onBlur={() => touch('number', number)}
            inputMode='numeric'
            autoComplete='cc-number'
            placeholder='1234 1234 1234 1234'
            aria-invalid={showError('number')}
            aria-describedby='card-number-hint'
            className='tracking-wide tabular-nums'
          />
          {brand.name && (
            <InputGroupAddon align='inline-end'>
              <Badge variant='secondary'>{brand.name}</Badge>
            </InputGroupAddon>
          )}
        </InputGroup>
        {showError('number') ? (
          <FieldError id='card-number-hint'>{errors.number}</FieldError>
        ) : (
          <FieldDescription id='card-number-hint'>Test card: 4242 4242 4242 4242</FieldDescription>
        )}
      </Field>
      <div className='flex gap-3'>
        <Field data-invalid={showError('expiry')} className='flex-1'>
          <FieldLabel htmlFor='card-expiry'>Expiry</FieldLabel>
          <InputGroup>
            <InputGroupInput
              ref={expiryRef}
              id='card-expiry'
              value={formattedExpiry}
              onChange={event => handleExpiryChange(event.target.value)}
              onKeyDown={event => {
                if (event.key === 'Backspace' && expiry.length === 2) {
                  event.preventDefault()
                  setExpiry(expiry.slice(0, 1))
                }
              }}
              onBlur={() => touch('expiry', expiry)}
              inputMode='numeric'
              autoComplete='cc-exp'
              placeholder='MM / YY'
              aria-invalid={showError('expiry')}
              className='tabular-nums'
            />
          </InputGroup>
          {showError('expiry') && <FieldError>{errors.expiry}</FieldError>}
        </Field>
        <Field data-invalid={showError('cvc')} className='flex-1'>
          <FieldLabel htmlFor='card-cvc'>CVC</FieldLabel>
          <InputGroup>
            <InputGroupInput
              ref={cvcRef}
              id='card-cvc'
              value={cvc}
              onChange={event => {
                setCvc(event.target.value.replace(/\D/g, '').slice(0, brand.cvcLength))
                setPaid(false)
              }}
              onBlur={() => touch('cvc', cvc)}
              inputMode='numeric'
              autoComplete='cc-csc'
              placeholder={brand.cvcLength === 4 ? '1234' : '123'}
              aria-invalid={showError('cvc')}
              className='tabular-nums'
            />
            <InputGroupAddon align='inline-end'>
              <IconPlaceholder
                lucide='LockIcon'
                tabler='IconLock'
                hugeicons='SquareLock02Icon'
                phosphor='LockIcon'
                remixicon='RiLockLine'
              />
            </InputGroupAddon>
          </InputGroup>
          {showError('cvc') && <FieldError>{errors.cvc}</FieldError>}
        </Field>
      </div>
      <Button type='button' disabled={!complete || paid} onClick={() => setPaid(true)}>
        {paid ? (
          <>
            <IconPlaceholder
              lucide='CircleCheckIcon'
              tabler='IconCircleCheck'
              hugeicons='CheckmarkCircle02Icon'
              phosphor='CheckCircleIcon'
              remixicon='RiCheckboxCircleLine'
            />
            Payment sent
          </>
        ) : (
          'Pay $49.00'
        )}
      </Button>
    </FieldGroup>
  )
}

export default FieldCardPaymentDemo
