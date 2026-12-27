'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import type { FileTreeNode } from '@/registry/radix/ui/file-tree'
import { FileTree, FileTreeFile, FileTreeFolder, flattenTree, getFileExtension } from '@/registry/radix/ui/file-tree'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

const tree: FileTreeNode[] = [
  {
    id: 'app',
    name: 'app',
    children: [
      { id: 'app/layout.tsx', name: 'layout.tsx' },
      { id: 'app/page.tsx', name: 'page.tsx' },
      { id: 'app/globals.css', name: 'globals.css' }
    ]
  },
  {
    id: 'components',
    name: 'components',
    children: [
      {
        id: 'components/ui',
        name: 'ui',
        children: [
          { id: 'components/ui/button.tsx', name: 'button.tsx' },
          { id: 'components/ui/dialog.tsx', name: 'dialog.tsx' }
        ]
      },
      { id: 'components/header.tsx', name: 'header.tsx' }
    ]
  },
  {
    id: 'public',
    name: 'public',
    children: [{ id: 'public/logo.svg', name: 'logo.svg' }]
  },
  { id: 'package.json', name: 'package.json' },
  { id: 'README.md', name: 'README.md' }
]

const folderIds = flattenTree(tree)
  .filter(node => node.children)
  .map(node => node.id)

const FileTypeIcon = ({ name }: { name: string }) => {
  const extension = getFileExtension(name)

  if (extension === 'tsx' || extension === 'ts') {
    return (
      <IconPlaceholder
        lucide='FileCodeIcon'
        tabler='IconFileCode'
        hugeicons='FileCodeIcon'
        phosphor='FileCodeIcon'
        remixicon='RiFileCodeLine'
        aria-hidden='true'
        className='size-4 shrink-0 text-sky-600 dark:text-sky-400'
      />
    )
  }

  if (extension === 'svg') {
    return (
      <IconPlaceholder
        lucide='ImageIcon'
        tabler='IconPhoto'
        hugeicons='Image02Icon'
        phosphor='ImageIcon'
        remixicon='RiImageLine'
        aria-hidden='true'
        className='size-4 shrink-0 text-violet-600 dark:text-violet-400'
      />
    )
  }

  if (extension === 'md') {
    return (
      <IconPlaceholder
        lucide='FileTextIcon'
        tabler='IconFileText'
        hugeicons='File02Icon'
        phosphor='FileTextIcon'
        remixicon='RiFileTextLine'
        aria-hidden='true'
        className='text-muted-foreground size-4 shrink-0'
      />
    )
  }

  return (
    <IconPlaceholder
      lucide='FileIcon'
      tabler='IconFile'
      hugeicons='FileEmpty02Icon'
      phosphor='FileIcon'
      remixicon='RiFile3Line'
      aria-hidden='true'
      className={cn(
        'size-4 shrink-0',
        extension === 'css' ? 'text-pink-600 dark:text-pink-400' : 'text-amber-600 dark:text-amber-400'
      )}
    />
  )
}

const renderNodes = (nodes: FileTreeNode[]) =>
  nodes.map(node =>
    node.children ? (
      <FileTreeFolder key={node.id} id={node.id} name={node.name}>
        {renderNodes(node.children)}
      </FileTreeFolder>
    ) : (
      <FileTreeFile key={node.id} id={node.id} name={node.name} icon={<FileTypeIcon name={node.name} />} />
    )
  )

const FileTreeProjectFilesDemo = () => {
  const [expanded, setExpanded] = useState(['app'])

  const allOpen = expanded.length === folderIds.length

  return (
    <div className='bg-card flex w-full max-w-xs flex-col gap-1 rounded-xl border p-2 shadow-xs'>
      <div className='flex items-center justify-between ps-2'>
        <span className='text-muted-foreground text-xs font-medium'>Files</span>
        <Button
          variant='ghost'
          size='icon-xs'
          aria-label={allOpen ? 'Collapse all folders' : 'Expand all folders'}
          onClick={() => setExpanded(allOpen ? [] : folderIds)}
        >
          <IconPlaceholder
            lucide='ChevronsUpDownIcon'
            tabler='IconSelector'
            hugeicons='UnfoldMoreIcon'
            phosphor='CaretUpDownIcon'
            remixicon='RiExpandUpDownLine'
          />
        </Button>
      </div>
      <FileTree
        aria-label='Project files'
        expanded={expanded}
        onExpandedChange={setExpanded}
        defaultSelected='app/page.tsx'
        indent={14}
      >
        {renderNodes(tree)}
      </FileTree>
    </div>
  )
}

export default FileTreeProjectFilesDemo
