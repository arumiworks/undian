'use client'

// React Imports
import type { ReactNode } from 'react'
import { useRef, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import type { FileTreeNode } from '@/registry/radix/ui/file-tree'
import { FileTree, FileTreeFile, FileTreeFolder } from '@/registry/radix/ui/file-tree'

const RootName = 'my-app'

const initialTree: FileTreeNode[] = [
  {
    id: 'src',
    name: 'src',
    children: [
      { id: 'src/routes', name: 'routes', children: [{ id: 'src/routes/index.tsx', name: 'index.tsx' }] },
      { id: 'src/main.tsx', name: 'main.tsx' }
    ]
  },
  { id: 'public', name: 'public', children: [] },
  { id: 'package.json', name: 'package.json' }
]

const sortTree = (nodes: FileTreeNode[]): FileTreeNode[] =>
  [...nodes]
    .sort((a, b) => Number(!!b.children) - Number(!!a.children) || a.name.localeCompare(b.name))
    .map(node => (node.children ? { ...node, children: sortTree(node.children) } : node))

const updateTree = (
  nodes: FileTreeNode[],
  id: string,
  update: (node: FileTreeNode) => FileTreeNode | null
): FileTreeNode[] =>
  nodes.flatMap(node => {
    if (node.id === id) {
      const next = update(node)

      return next ? [next] : []
    }

    return node.children ? [{ ...node, children: updateTree(node.children, id, update) }] : [node]
  })

const toAscii = (nodes: FileTreeNode[], prefix = ''): string[] =>
  sortTree(nodes).flatMap((node, index, list) => {
    const isLast = index === list.length - 1
    const line = `${prefix}${isLast ? '└── ' : '├── '}${node.name}${node.children ? '/' : ''}`

    return node.children ? [line, ...toAscii(node.children, `${prefix}${isLast ? '    ' : '│   '}`)] : [line]
  })

const RowAction = ({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) => (
  <Button
    variant='ghost'
    size='icon-xs'
    aria-label={label}
    onClick={event => {
      event.stopPropagation()
      onClick()
    }}
    className='hidden group-focus-within/file-tree-row:flex group-hover/file-tree-row:flex'
  >
    {children}
  </Button>
)

const FileTreeScaffoldBuilderDemo = () => {
  const [tree, setTree] = useState(initialTree)
  const [expanded, setExpanded] = useState(['src', 'src/routes'])
  const [editing, setEditing] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const counter = useRef(0)

  const addChild = (parentId: string | null, folder: boolean) => {
    counter.current += 1

    const node: FileTreeNode = {
      id: `new-${counter.current}`,
      name: folder ? 'new-folder' : 'new-file.ts',
      ...(folder && { children: [] })
    }

    setTree(current =>
      parentId
        ? updateTree(current, parentId, parent => ({ ...parent, children: [...(parent.children ?? []), node] }))
        : [...current, node]
    )
    if (parentId) setExpanded(current => (current.includes(parentId) ? current : [...current, parentId]))
    setEditing(node.id)
  }

  const rename = (id: string, name: string) => {
    const trimmed = name.trim()

    if (trimmed) setTree(current => updateTree(current, id, node => ({ ...node, name: trimmed })))
    setEditing(null)
  }

  const renderName = (node: FileTreeNode) =>
    editing === node.id ? (
      <input
        autoFocus
        autoComplete='off'
        aria-label={`Rename ${node.name}`}
        defaultValue={node.name}
        onFocus={event => event.target.select()}
        onClick={event => event.stopPropagation()}
        onBlur={event => rename(node.id, event.target.value)}
        onKeyDown={event => {
          if (event.key === 'Enter') rename(node.id, event.currentTarget.value)

          if (event.key === 'Escape') {
            // Unmounting the input fires blur, which would otherwise save the discarded text
            event.currentTarget.value = node.name
            setEditing(null)
          }
        }}
        className='bg-background focus-visible:ring-ring/50 h-6 w-full rounded-sm border px-1.5 text-sm outline-none focus-visible:ring-2'
      />
    ) : (
      node.name
    )

  const renderActions = (node: FileTreeNode) => (
    <>
      {node.children && (
        <>
          <RowAction label={`New file in ${node.name}`} onClick={() => addChild(node.id, false)}>
            <IconPlaceholder
              lucide='FilePlus2Icon'
              tabler='IconFilePlus'
              hugeicons='FilePlusIcon'
              phosphor='FilePlusIcon'
              remixicon='RiFileAddLine'
              className='size-3.5'
            />
          </RowAction>
          <RowAction label={`New folder in ${node.name}`} onClick={() => addChild(node.id, true)}>
            <IconPlaceholder
              lucide='FolderPlusIcon'
              tabler='IconFolderPlus'
              hugeicons='FolderAddIcon'
              phosphor='FolderPlusIcon'
              remixicon='RiFolderAddLine'
              className='size-3.5'
            />
          </RowAction>
        </>
      )}
      <RowAction label={`Rename ${node.name}`} onClick={() => setEditing(node.id)}>
        <IconPlaceholder
          lucide='PencilIcon'
          tabler='IconPencil'
          hugeicons='Edit03Icon'
          phosphor='PencilIcon'
          remixicon='RiPencilLine'
          className='size-3.5'
        />
      </RowAction>
      <RowAction
        label={`Delete ${node.name}`}
        onClick={() => setTree(current => updateTree(current, node.id, () => null))}
      >
        <IconPlaceholder
          lucide='Trash2Icon'
          tabler='IconTrash'
          hugeicons='Delete02Icon'
          phosphor='TrashIcon'
          remixicon='RiDeleteBinLine'
          className='size-3.5'
        />
      </RowAction>
    </>
  )

  const renderNodes = (nodes: FileTreeNode[]) =>
    sortTree(nodes).map(node =>
      node.children ? (
        <FileTreeFolder key={node.id} id={node.id} name={renderName(node)} suffix={renderActions(node)}>
          {renderNodes(node.children)}
        </FileTreeFolder>
      ) : (
        <FileTreeFile key={node.id} id={node.id} name={renderName(node)} suffix={renderActions(node)} />
      )
    )

  const ascii = [`${RootName}/`, ...toAscii(tree)].join('\n')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ascii)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className='bg-card grid w-full max-w-3xl overflow-hidden rounded-xl border shadow-xs md:grid-cols-2'>
      <div className='flex flex-col gap-2 border-b p-3 md:border-e md:border-b-0'>
        <div className='flex items-center justify-between px-1'>
          <span className='text-sm font-medium'>{RootName}</span>
          <div className='flex gap-1'>
            <Button variant='outline' size='xs' onClick={() => addChild(null, false)}>
              <IconPlaceholder
                lucide='FilePlus2Icon'
                tabler='IconFilePlus'
                hugeicons='FilePlusIcon'
                phosphor='FilePlusIcon'
                remixicon='RiFileAddLine'
              />
              File
            </Button>
            <Button variant='outline' size='xs' onClick={() => addChild(null, true)}>
              <IconPlaceholder
                lucide='FolderPlusIcon'
                tabler='IconFolderPlus'
                hugeicons='FolderAddIcon'
                phosphor='FolderPlusIcon'
                remixicon='RiFolderAddLine'
              />
              Folder
            </Button>
          </div>
        </div>
        <FileTree aria-label='Project scaffold' expanded={expanded} onExpandedChange={setExpanded} indent={14}>
          {renderNodes(tree)}
        </FileTree>
        {!tree.length && (
          <p className='text-muted-foreground px-2 py-6 text-center text-sm'>Add a file to get started</p>
        )}
      </div>
      <div className='bg-muted/40 relative flex flex-col'>
        <div className='flex items-center justify-between border-b px-3 py-2'>
          <span className='text-muted-foreground flex items-center gap-1.5 font-mono text-xs'>
            <IconPlaceholder
              lucide='TerminalIcon'
              tabler='IconTerminal'
              hugeicons='Terminal'
              phosphor='TerminalIcon'
              remixicon='RiTerminalLine'
              aria-hidden='true'
              className='size-3.5'
            />
            $ tree {RootName}
          </span>
          <Button variant='ghost' size='icon-xs' aria-label={copied ? 'Copied' : 'Copy tree'} onClick={copy}>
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
        <pre className='min-h-56 overflow-x-auto p-3 font-mono text-xs leading-5'>{ascii}</pre>
      </div>
    </div>
  )
}

export default FileTreeScaffoldBuilderDemo
