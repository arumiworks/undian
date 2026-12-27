'use client'

// React Imports
import type { KeyboardEvent } from 'react'
import { useEffect, useRef, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import type { FileTreeNode } from '@/registry/radix/ui/file-tree'
import { getFileExtension } from '@/registry/radix/ui/file-tree'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

type ColumnNode = FileTreeNode & {
  size?: string
  modified?: string
  children?: ColumnNode[]
}

const tree: ColumnNode[] = [
  {
    id: 'brand',
    name: 'Brand',
    children: [
      {
        id: 'brand/logos',
        name: 'Logos',
        children: [
          { id: 'brand/logos/logo-dark.svg', name: 'logo-dark.svg', size: '4 KB', modified: 'Nov 28, 2026' },
          { id: 'brand/logos/logo-light.svg', name: 'logo-light.svg', size: '4 KB', modified: 'Nov 28, 2026' },
          { id: 'brand/logos/wordmark.png', name: 'wordmark.png', size: '182 KB', modified: 'Oct 02, 2026' }
        ]
      },
      { id: 'brand/guidelines.pdf', name: 'guidelines.pdf', size: '6.4 MB', modified: 'Sep 14, 2026' }
    ]
  },
  {
    id: 'marketing',
    name: 'Marketing',
    children: [
      {
        id: 'marketing/campaigns',
        name: 'Campaigns',
        children: [
          {
            id: 'marketing/campaigns/winter',
            name: 'Winter Launch',
            children: [
              { id: 'marketing/campaigns/winter/brief.md', name: 'brief.md', size: '12 KB', modified: 'Dec 01, 2026' },
              { id: 'marketing/campaigns/winter/hero.png', name: 'hero.png', size: '2.1 MB', modified: 'Nov 30, 2026' }
            ]
          }
        ]
      },
      { id: 'marketing/calendar.csv', name: 'calendar.csv', size: '28 KB', modified: 'Nov 18, 2026' }
    ]
  },
  { id: 'roadmap.md', name: 'roadmap.md', size: '9 KB', modified: 'Nov 25, 2026' }
]

const kindLabels: Record<string, string> = {
  svg: 'SVG image',
  png: 'PNG image',
  pdf: 'PDF document',
  md: 'Markdown',
  csv: 'Spreadsheet'
}

const NodeIcon = ({ node, className }: { node: ColumnNode; className?: string }) => {
  if (node.children) {
    return (
      <IconPlaceholder
        lucide='FolderIcon'
        tabler='IconFolder'
        hugeicons='Folder01Icon'
        phosphor='FolderIcon'
        remixicon='RiFolderLine'
        aria-hidden='true'
        className={cn('size-4 shrink-0 text-sky-500', className)}
      />
    )
  }

  if (['svg', 'png'].includes(getFileExtension(node.name))) {
    return (
      <IconPlaceholder
        lucide='ImageIcon'
        tabler='IconPhoto'
        hugeicons='Image02Icon'
        phosphor='ImageIcon'
        remixicon='RiImageLine'
        aria-hidden='true'
        className={cn('size-4 shrink-0 text-violet-500', className)}
      />
    )
  }

  return (
    <IconPlaceholder
      lucide='FileTextIcon'
      tabler='IconFileText'
      hugeicons='File02Icon'
      phosphor='FileTextIcon'
      remixicon='RiFileTextLine'
      aria-hidden='true'
      className={cn('text-muted-foreground size-4 shrink-0', className)}
    />
  )
}

const FileTreeColumnViewDemo = () => {
  const [path, setPath] = useState<ColumnNode[]>([tree[1], tree[1].children![0]])
  const scrollRef = useRef<HTMLDivElement>(null)

  const columns = [tree, ...path.filter(node => node.children).map(node => node.children!)]
  const active = path[path.length - 1]
  const preview = active && !active.children ? active : null

  useEffect(() => {
    scrollRef.current?.scrollTo({ left: scrollRef.current.scrollWidth, behavior: 'smooth' })
  }, [path])

  const choose = (depth: number, node: ColumnNode) => setPath([...path.slice(0, depth), node])

  const focusAt = (column: number, row: number) =>
    scrollRef.current?.querySelector<HTMLElement>(`[data-column="${column}"][data-row="${row}"]`)?.focus()

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, column: number, row: number) => {
    const nodes = columns[column]

    if (event.key === 'ArrowDown' && row < nodes.length - 1) {
      choose(column, nodes[row + 1])
      focusAt(column, row + 1)
    } else if (event.key === 'ArrowUp' && row > 0) {
      choose(column, nodes[row - 1])
      focusAt(column, row - 1)
    } else if (event.key === 'ArrowRight' && nodes[row].children?.length) {
      choose(column + 1, nodes[row].children![0])
      requestAnimationFrame(() => focusAt(column + 1, 0))
    } else if (event.key === 'ArrowLeft' && column > 0) {
      setPath(path.slice(0, column))
      focusAt(column - 1, columns[column - 1].indexOf(path[column - 1]))
    } else {
      return
    }

    event.preventDefault()
  }

  return (
    <div className='bg-card flex w-full max-w-3xl flex-col overflow-hidden rounded-xl border shadow-xs'>
      <div className='flex items-center gap-2 border-b px-2 py-1.5'>
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label='Go up one level'
          disabled={!path.length}
          onClick={() => setPath(path.slice(0, -1))}
        >
          <IconPlaceholder
            lucide='ChevronLeftIcon'
            tabler='IconChevronLeft'
            hugeicons='ArrowLeft01Icon'
            phosphor='CaretLeftIcon'
            remixicon='RiArrowLeftSLine'
          />
        </Button>
        <nav aria-label='Current folder' className='flex min-w-0 items-center gap-1 text-sm'>
          <button
            type='button'
            onClick={() => setPath([])}
            className='text-muted-foreground hover:text-foreground rounded-sm outline-none focus-visible:underline'
          >
            Workspace
          </button>
          {path.map((node, index) => (
            <span key={node.id} className='flex min-w-0 items-center gap-1'>
              <span className='text-muted-foreground'>/</span>
              <button
                type='button'
                onClick={() => setPath(path.slice(0, index + 1))}
                className={cn(
                  'truncate rounded-sm outline-none focus-visible:underline',
                  index === path.length - 1 ? 'font-medium' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {node.name}
              </button>
            </span>
          ))}
        </nav>
      </div>
      <div ref={scrollRef} className='flex h-72 overflow-x-auto'>
        {columns.map((nodes, column) => (
          <ul
            key={column}
            role='listbox'
            aria-label={column === 0 ? 'Workspace' : path[column - 1].name}
            className='animate-in fade-in slide-in-from-left-2 flex w-48 shrink-0 flex-col gap-0.5 overflow-y-auto border-e p-1.5 duration-200'
          >
            {nodes.map((node, row) => {
              const isSelected = path[column]?.id === node.id

              return (
                <li key={node.id} role='presentation'>
                  <button
                    type='button'
                    role='option'
                    aria-selected={isSelected}
                    data-column={column}
                    data-row={row}
                    tabIndex={isSelected || (!path[column] && row === 0) ? 0 : -1}
                    onClick={() => choose(column, node)}
                    onKeyDown={event => handleKeyDown(event, column, row)}
                    className={cn(
                      'hover:bg-accent/60 focus-visible:ring-ring/50 flex h-8 w-full items-center gap-2 rounded-md px-2 text-start text-sm outline-none focus-visible:ring-[3px]',
                      isSelected && 'bg-primary text-primary-foreground hover:bg-primary [&_svg]:text-current'
                    )}
                  >
                    <NodeIcon node={node} />
                    <span className='min-w-0 flex-1 truncate'>{node.name}</span>
                    {node.children && (
                      <IconPlaceholder
                        lucide='ChevronRightIcon'
                        tabler='IconChevronRight'
                        hugeicons='ArrowRight01Icon'
                        phosphor='CaretRightIcon'
                        remixicon='RiArrowRightSLine'
                        aria-hidden='true'
                        className='size-3.5 shrink-0 opacity-60'
                      />
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        ))}
        {preview && (
          <div className='animate-in fade-in flex w-60 shrink-0 flex-col items-center gap-4 p-4 text-center duration-200'>
            <span className='bg-muted flex size-20 items-center justify-center rounded-xl'>
              <NodeIcon node={preview} className='size-8' />
            </span>
            <div className='flex flex-col gap-0.5'>
              <span className='text-sm font-medium break-all'>{preview.name}</span>
              <span className='text-muted-foreground text-xs'>
                {kindLabels[getFileExtension(preview.name)] ?? 'Document'}
              </span>
            </div>
            <dl className='grid w-full grid-cols-2 gap-y-1.5 border-t pt-3 text-xs'>
              <dt className='text-muted-foreground text-start'>Size</dt>
              <dd className='text-end'>{preview.size}</dd>
              <dt className='text-muted-foreground text-start'>Modified</dt>
              <dd className='text-end'>{preview.modified}</dd>
              <dt className='text-muted-foreground text-start'>Where</dt>
              <dd className='truncate text-end'>
                {path
                  .slice(0, -1)
                  .map(node => node.name)
                  .join(' / ') || 'Workspace'}
              </dd>
            </dl>
          </div>
        )}
      </div>
    </div>
  )
}

export default FileTreeColumnViewDemo
