'use client'

// React Imports
import { useRef, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Field, FieldDescription, FieldLabel } from '@/registry/radix/ui/field'
import { Textarea } from '@/registry/radix/ui/textarea'

const phrases = ['Easy to set up', 'Fast support', 'Needs a dark mode', 'Pricing is unclear']

const FieldQuickPhrasesDemo = () => {
  // States
  const [feedback, setFeedback] = useState('')

  // Refs
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const insert = (phrase: string) => {
    setFeedback(current => (current.trim() ? `${current.trimEnd()} ${phrase}.` : `${phrase}.`))
    textareaRef.current?.focus()
  }

  return (
    <Field className='w-full max-w-sm'>
      <FieldLabel htmlFor='product-feedback'>What should we know?</FieldLabel>
      <div className='flex flex-wrap gap-1.5' role='group' aria-label='Quick phrases'>
        {phrases.map(phrase => (
          <Button
            key={phrase}
            type='button'
            variant='outline'
            size='xs'
            onClick={() => insert(phrase)}
            disabled={feedback.includes(phrase)}
            className='rounded-full'
          >
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
            />
            {phrase}
          </Button>
        ))}
      </div>
      <Textarea
        ref={textareaRef}
        id='product-feedback'
        value={feedback}
        onChange={event => setFeedback(event.target.value)}
        rows={3}
        placeholder='Tap a phrase or write your own…'
      />
      <FieldDescription>Only the product team can read this.</FieldDescription>
    </Field>
  )
}

export default FieldQuickPhrasesDemo
