'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { FileTree, FileTreeFile, FileTreeFolder } from '@/registry/radix/ui/file-tree'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

type Json = string | number | boolean | null | Json[] | { [key: string]: Json }

type Entry = { path: string; key: string; value: Json; isIndex: boolean }

const response: Json = {
  id: 'ord_8421',
  status: 'paid',
  total: 129.5,
  gift: true,
  coupon: null,
  customer: {
    name: 'Ava Reed',
    email: 'ava@example.com',
    address: { city: 'Lisbon', country: 'PT' }
  },
  items: [
    { sku: 'TEE-BLK-M', qty: 2, price: 24 },
    { sku: 'CAP-OLV', qty: 1, price: 18 }
  ],
  tags: ['priority', 'repeat-customer']
}

const isContainer = (value: Json): value is Json[] | { [key: string]: Json } =>
  typeof value === 'object' && value !== null

const entriesOf = (value: Json[] | { [key: string]: Json }, parent: string): Entry[] =>
  Array.isArray(value)
    ? value.map((item, index) => ({ path: `${parent}[${index}]`, key: String(index), value: item, isIndex: true }))
    : Object.entries(value).map(([key, item]) => ({
        path: /^[A-Za-z_$][\w$]*$/.test(key) ? `${parent}.${key}` : `${parent}[${JSON.stringify(key)}]`,
        key,
        value: item,
        isIndex: false
      }))

const containerPaths = (value: Json, path = '$'): string[] =>
  isContainer(value)
    ? entriesOf(value, path).flatMap(entry =>
        isContainer(entry.value) ? [entry.path, ...containerPaths(entry.value, entry.path)] : []
      )
    : []

const allContainers = containerPaths(response)

const typeOf = (value: Json) => (value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value)

const valueStyles: Record<string, string> = {
  string: 'text-emerald-600 dark:text-emerald-400',
  number: 'text-sky-600 dark:text-sky-400',
  boolean: 'text-violet-600 dark:text-violet-400',
  null: 'text-muted-foreground italic'
}

const typeGlyphs: Record<string, string> = {
  object: '{}',
  array: '[]',
  string: 'ab',
  number: '#',
  boolean: '±',
  null: '∅'
}

const TypeGlyph = ({ value }: { value: Json }) => (
  <span aria-hidden='true' className='text-muted-foreground w-4 shrink-0 text-center font-mono text-[0.625rem]'>
    {typeGlyphs[typeOf(value)]}
  </span>
)

const KeyLabel = ({ entry }: { entry: Entry }) => (
  <span className={cn(entry.isIndex ? 'text-muted-foreground' : 'text-foreground')}>{entry.key}</span>
)

const FileTreeJsonInspectorDemo = () => {
  const [expanded, setExpanded] = useState(['$.customer', '$.customer.address', '$.items'])
  const [selected, setSelected] = useState<string | null>('$.customer.address.city')
  const [copied, setCopied] = useState(false)

  const allOpen = expanded.length === allContainers.length

  const copyPath = async () => {
    if (!selected) return

    try {
      await navigator.clipboard.writeText(selected)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  const renderEntries = (value: Json[] | { [key: string]: Json }, parent: string) =>
    entriesOf(value, parent).map(entry => {
      if (isContainer(entry.value)) {
        const size = Array.isArray(entry.value) ? entry.value.length : Object.keys(entry.value).length

        return (
          <FileTreeFolder
            key={entry.path}
            id={entry.path}
            icon={<TypeGlyph value={entry.value} />}
            name={
              <>
                <KeyLabel entry={entry} />
                <span className='text-muted-foreground ms-1.5 text-xs'>
                  {Array.isArray(entry.value) ? `[${size}]` : `{${size}}`}
                </span>
              </>
            }
          >
            {renderEntries(entry.value, entry.path)}
          </FileTreeFolder>
        )
      }

      const type = typeOf(entry.value)

      return (
        <FileTreeFile
          key={entry.path}
          id={entry.path}
          icon={<TypeGlyph value={entry.value} />}
          name={
            <>
              <KeyLabel entry={entry} />
              <span className='text-muted-foreground'>: </span>
              <span className={valueStyles[type]}>{JSON.stringify(entry.value)}</span>
            </>
          }
        />
      )
    })

  return (
    <div className='bg-card flex w-full max-w-sm flex-col overflow-hidden rounded-xl border shadow-xs'>
      <div className='flex items-center justify-between gap-2 border-b py-2 ps-3 pe-2'>
        <span className='flex items-center gap-2 text-sm font-medium'>
          <span className='rounded-sm bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[0.625rem] font-semibold text-emerald-600 dark:text-emerald-400'>
            200
          </span>
          GET /orders/8421
        </span>
        <Button variant='ghost' size='xs' onClick={() => setExpanded(allOpen ? [] : allContainers)}>
          {allOpen ? 'Collapse all' : 'Expand all'}
        </Button>
      </div>
      <FileTree
        aria-label='Response body'
        expanded={expanded}
        onExpandedChange={setExpanded}
        selected={selected}
        onSelectedChange={setSelected}
        indent={14}
        className='h-72 overflow-y-auto p-2 font-mono text-[0.8125rem]'
      >
        {isContainer(response) && renderEntries(response, '$')}
      </FileTree>
      <div className='bg-muted/50 flex items-center gap-2 border-t py-1.5 ps-3 pe-1.5'>
        <code className='min-w-0 flex-1 truncate text-xs' aria-live='polite'>
          {selected ?? 'Select a key to see its path'}
        </code>
        <Button
          variant='ghost'
          size='icon-xs'
          disabled={!selected}
          aria-label={copied ? 'Path copied' : 'Copy path'}
          onClick={copyPath}
        >
          {copied ? (
            <IconPlaceholder
              lucide='CheckIcon'
              tabler='IconCheck'
              hugeicons='Tick02Icon'
              phosphor='CheckIcon'
              remixicon='RiCheckLine'
            />
          ) : (
            <IconPlaceholder
              lucide='CopyIcon'
              tabler='IconCopy'
              hugeicons='CopyIcon'
              phosphor='CopyIcon'
              remixicon='RiFileCopyLine'
            />
          )}
        </Button>
      </div>
    </div>
  )
}

export default FileTreeJsonInspectorDemo
