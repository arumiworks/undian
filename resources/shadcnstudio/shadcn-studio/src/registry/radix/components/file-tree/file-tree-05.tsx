'use client'

// React Imports
import { useRef, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import type { FileTreeNode } from '@/registry/radix/ui/file-tree'
import { FileTree, FileTreeFile, FileTreeFolder, flattenTree } from '@/registry/radix/ui/file-tree'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/radix/ui/input-group'
import { Kbd } from '@/registry/radix/ui/kbd'

const tree: FileTreeNode[] = [
  {
    id: 'src',
    name: 'src',
    children: [
      {
        id: 'src/hooks',
        name: 'hooks',
        children: [
          { id: 'src/hooks/use-debounce.ts', name: 'use-debounce.ts' },
          { id: 'src/hooks/use-media-query.ts', name: 'use-media-query.ts' },
          { id: 'src/hooks/use-local-storage.ts', name: 'use-local-storage.ts' }
        ]
      },
      {
        id: 'src/features',
        name: 'features',
        children: [
          {
            id: 'src/features/billing',
            name: 'billing',
            children: [
              { id: 'src/features/billing/invoice-table.tsx', name: 'invoice-table.tsx' },
              { id: 'src/features/billing/plan-picker.tsx', name: 'plan-picker.tsx' }
            ]
          },
          {
            id: 'src/features/auth',
            name: 'auth',
            children: [
              { id: 'src/features/auth/sign-in-form.tsx', name: 'sign-in-form.tsx' },
              { id: 'src/features/auth/session.ts', name: 'session.ts' }
            ]
          }
        ]
      },
      { id: 'src/main.tsx', name: 'main.tsx' }
    ]
  },
  {
    id: 'tests',
    name: 'tests',
    children: [
      { id: 'tests/invoice-table.test.tsx', name: 'invoice-table.test.tsx' },
      { id: 'tests/use-debounce.test.ts', name: 'use-debounce.test.ts' }
    ]
  },
  { id: 'vite.config.ts', name: 'vite.config.ts' },
  { id: 'tsconfig.json', name: 'tsconfig.json' }
]

const fuzzyMatch = (text: string, query: string) => {
  const target = text.toLowerCase()
  const needle = query.toLowerCase().replace(/\s+/g, '')
  const indices: number[] = []
  let cursor = 0

  for (let index = 0; index < target.length && cursor < needle.length; index++) {
    if (target[index] === needle[cursor]) {
      indices.push(index)
      cursor++
    }
  }

  return cursor === needle.length ? indices : null
}

const filterTree = (nodes: FileTreeNode[], query: string): FileTreeNode[] =>
  nodes.flatMap(node => {
    if (!node.children) return fuzzyMatch(node.name, query) ? [node] : []

    const children = filterTree(node.children, query)

    return children.length ? [{ ...node, children }] : []
  })

const Highlight = ({ text, query }: { text: string; query: string }) => {
  const indices = query ? (fuzzyMatch(text, query) ?? []) : []

  return (
    <>
      {text.split('').map((char, index) =>
        indices.includes(index) ? (
          <mark key={index} className='bg-transparent font-semibold text-sky-600 dark:text-sky-400'>
            {char}
          </mark>
        ) : (
          char
        )
      )}
    </>
  )
}

const FileTreeFuzzyFinderDemo = () => {
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState<string[]>(['src'])
  const [searchCollapsed, setSearchCollapsed] = useState<string[]>([])
  const treeRef = useRef<HTMLDivElement>(null)

  const trimmed = query.trim()
  const visible = trimmed ? filterTree(tree, trimmed) : tree
  const visibleItems = flattenTree(visible)
  const matchCount = visibleItems.filter(node => !node.children).length
  const searchExpanded = visibleItems.filter(node => node.children).map(node => node.id)

  const renderNodes = (nodes: FileTreeNode[]) =>
    nodes.map(node =>
      node.children ? (
        <FileTreeFolder key={node.id} id={node.id} name={node.name}>
          {renderNodes(node.children)}
        </FileTreeFolder>
      ) : (
        <FileTreeFile key={node.id} id={node.id} name={<Highlight text={node.name} query={trimmed} />} />
      )
    )

  return (
    <div className='bg-card flex w-full max-w-sm flex-col gap-3 rounded-xl border p-3 shadow-xs'>
      <InputGroup>
        <InputGroupAddon>
          <IconPlaceholder
            lucide='SearchIcon'
            tabler='IconSearch'
            hugeicons='SearchIcon'
            phosphor='MagnifyingGlassIcon'
            remixicon='RiSearchLine'
          />
        </InputGroupAddon>
        <InputGroupInput
          aria-label='Find a file'
          autoComplete='off'
          placeholder='Find a file… try “ivtbl”'
          value={query}
          onChange={event => {
            setQuery(event.target.value)
            setSearchCollapsed([])
          }}
          onKeyDown={event => {
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              Array.from(treeRef.current?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [])
                .find(item => !item.closest('[role="group"][data-state="closed"]'))
                ?.focus()
            }
          }}
        />
        <InputGroupAddon align='inline-end'>
          {query ? (
            <Button variant='ghost' size='icon-xs' aria-label='Clear search' onClick={() => setQuery('')}>
              <IconPlaceholder
                lucide='XIcon'
                tabler='IconX'
                hugeicons='Cancel01Icon'
                phosphor='XIcon'
                remixicon='RiCloseLine'
              />
            </Button>
          ) : (
            <Kbd>↓</Kbd>
          )}
        </InputGroupAddon>
      </InputGroup>
      <div className='text-muted-foreground flex items-center justify-between px-1 text-xs' aria-live='polite'>
        <span>{trimmed ? `${matchCount} ${matchCount === 1 ? 'match' : 'matches'}` : 'All files'}</span>
        {trimmed && <span>Folders opened to show results</span>}
      </div>
      {visible.length ? (
        <FileTree
          ref={treeRef}
          aria-label='Search results'
          expanded={trimmed ? searchExpanded.filter(id => !searchCollapsed.includes(id)) : expanded}
          onExpandedChange={
            trimmed ? next => setSearchCollapsed(searchExpanded.filter(id => !next.includes(id))) : setExpanded
          }
          indent={14}
          className='min-h-64'
        >
          {renderNodes(visible)}
        </FileTree>
      ) : (
        <div className='flex min-h-64 flex-col items-center justify-center gap-2 text-center'>
          <IconPlaceholder
            lucide='FileIcon'
            tabler='IconFile'
            hugeicons='FileEmpty02Icon'
            phosphor='FileIcon'
            remixicon='RiFile3Line'
            aria-hidden='true'
            className='text-muted-foreground size-6'
          />
          <p className='line-clamp-2 max-w-full px-4 text-sm font-medium break-all'>No files match “{trimmed}”</p>
          <p className='text-muted-foreground text-xs'>Letters only need to appear in order.</p>
        </div>
      )}
    </div>
  )
}

export default FileTreeFuzzyFinderDemo
