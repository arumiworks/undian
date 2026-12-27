'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Field, FieldDescription, FieldLabel, FieldSeparator } from '@/registry/radix/ui/field'
import { Input } from '@/registry/radix/ui/input'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

const projectName = 'acme-web'

const consequences = ['14 preview environments', '2,341 deployment logs', 'The acme-web.studio domain']

const FieldDeleteConfirmDemo = () => {
  // States
  const [typed, setTyped] = useState('')
  const [deleted, setDeleted] = useState(false)

  // Vars
  const matches = typed === projectName

  if (deleted) {
    return (
      <div className='flex w-full max-w-sm items-center justify-between gap-3 rounded-lg border p-4'>
        <div className='flex flex-col gap-0.5'>
          <p className='text-sm font-medium'>{projectName} is scheduled for deletion</p>
          <p className='text-muted-foreground text-xs'>You can restore it for the next 7 days.</p>
        </div>
        <Button
          variant='outline'
          size='sm'
          onClick={() => {
            setDeleted(false)
            setTyped('')
          }}
        >
          <IconPlaceholder
            lucide='UndoIcon'
            tabler='IconRotate2'
            hugeicons='Undo02Icon'
            phosphor='ArrowUUpLeftIcon'
            remixicon='RiArrowGoBackLine'
          />
          Undo
        </Button>
      </div>
    )
  }

  return (
    <div className='border-destructive/40 flex w-full max-w-sm flex-col gap-4 rounded-lg border p-4'>
      <div className='flex gap-3'>
        <span className='bg-destructive/10 text-destructive flex size-8 shrink-0 items-center justify-center rounded-md'>
          <IconPlaceholder
            lucide='TriangleAlertIcon'
            tabler='IconAlertTriangle'
            hugeicons='AlertIcon'
            phosphor='WarningIcon'
            remixicon='RiAlertLine'
            className='size-4'
          />
        </span>
        <div className='flex flex-col gap-1.5'>
          <p className='text-sm font-medium'>Delete this project</p>
          <ul className='text-muted-foreground flex list-disc flex-col gap-0.5 pl-4 text-xs'>
            {consequences.map(item => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      <FieldSeparator />
      <Field>
        <FieldLabel htmlFor='confirm-project-name' className='inline'>
          Type <span className='bg-muted rounded-sm px-1 py-0.5 font-mono text-xs'>{projectName}</span> to confirm
        </FieldLabel>
        <Input
          id='confirm-project-name'
          value={typed}
          onChange={event => setTyped(event.target.value)}
          spellCheck={false}
          autoComplete='off'
          aria-describedby='confirm-project-progress'
          className='font-mono'
        />
        <FieldDescription id='confirm-project-progress' className='flex items-center gap-2'>
          <span className='flex font-mono tracking-wide' aria-hidden='true'>
            {[...projectName].map((char, index) => (
              <span
                key={index}
                className={cn(
                  'transition-colors',
                  index >= typed.length
                    ? 'text-muted-foreground/50'
                    : typed[index] === char
                      ? 'text-foreground'
                      : 'text-destructive'
                )}
              >
                {char}
              </span>
            ))}
          </span>
          <span className={cn('text-xs', matches && 'text-foreground')} aria-live='polite'>
            {matches ? 'Name matches' : `${Math.min(typed.length, projectName.length)}/${projectName.length}`}
          </span>
        </FieldDescription>
      </Field>
      <Button variant='destructive' disabled={!matches} onClick={() => setDeleted(true)}>
        <IconPlaceholder
          lucide='Trash2Icon'
          tabler='IconTrash'
          hugeicons='Delete02Icon'
          phosphor='TrashIcon'
          remixicon='RiDeleteBinLine'
        />
        Delete project
      </Button>
    </div>
  )
}

export default FieldDeleteConfirmDemo
