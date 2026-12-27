'use client'

// React Imports
import { useMemo, useRef, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger
} from '@/registry/radix/ui/context-menu'
import type { FileTreeNode } from '@/registry/radix/ui/file-tree'
import { FileTree, FileTreeFile, FileTreeFolder, flattenTree } from '@/registry/radix/ui/file-tree'
import { ScrollArea } from '@/registry/radix/ui/scroll-area'

const menuItem = 'gap-2 rounded-sm px-2 py-1 text-[0.8125rem] [&_svg:not([class*=size-])]:size-3.5'

const contextTarget =
  'data-[context-target]:ring-primary/60 data-[context-target]:ring-1 data-[context-target]:ring-inset'

const files = (folder: string, names: string[]): FileTreeNode[] =>
  names.map(name => ({ id: `${folder}/${name}`, name }))

const initialTree: FileTreeNode[] = [
  {
    id: 'apps',
    name: 'apps',
    children: [
      {
        id: 'apps/web',
        name: 'web',
        children: [
          {
            id: 'apps/web/app',
            name: 'app',
            children: files('apps/web/app', [
              'layout.tsx',
              'page.tsx',
              'error.tsx',
              'loading.tsx',
              'not-found.tsx',
              'globals.css'
            ])
          },
          ...files('apps/web', ['next.config.ts', 'package.json', 'tsconfig.json'])
        ]
      },
      {
        id: 'apps/docs',
        name: 'docs',
        children: files('apps/docs', ['index.mdx', 'installation.mdx', 'theming.mdx', 'package.json'])
      }
    ]
  },
  {
    id: 'packages',
    name: 'packages',
    children: [
      {
        id: 'packages/ui',
        name: 'ui',
        children: files('packages/ui', ['button.tsx', 'dialog.tsx', 'input.tsx', 'tabs.tsx', 'index.ts'])
      },
      {
        id: 'packages/config',
        name: 'config',
        children: files('packages/config', ['eslint.js', 'prettier.js', 'tsconfig.base.json'])
      }
    ]
  },
  ...files('.', ['turbo.json', 'pnpm-workspace.yaml', 'package.json']).map(node => ({
    ...node,
    id: node.name
  }))
]

const updateChildren = (
  nodes: FileTreeNode[],
  parentId: string | null,
  update: (children: FileTreeNode[]) => FileTreeNode[]
): FileTreeNode[] =>
  parentId === null
    ? update(nodes)
    : nodes.map(node =>
        node.id === parentId
          ? { ...node, children: update(node.children ?? []) }
          : node.children
            ? { ...node, children: updateChildren(node.children, parentId, update) }
            : node
      )

const findParentId = (nodes: FileTreeNode[], id: string, parent: string | null = null): string | null | undefined => {
  for (const node of nodes) {
    if (node.id === id) return parent

    if (node.children) {
      const found = findParentId(node.children, id, node.id)

      if (found !== undefined) return found
    }
  }

  return undefined
}

const FileTreeStickyContextMenuDemo = () => {
  const [tree, setTree] = useState(initialTree)
  const [expanded, setExpanded] = useState(['apps', 'apps/web', 'apps/web/app', 'packages', 'packages/ui'])
  const [selected, setSelected] = useState<string | null>(null)
  const [target, setTarget] = useState<FileTreeNode | null>(null)
  const [status, setStatus] = useState('Right-click any file or folder')
  const [menuKey, setMenuKey] = useState(0)
  const targetRowRef = useRef<HTMLElement | null>(null)

  const markTargetRow = (row: HTMLElement | null) => {
    targetRowRef.current?.removeAttribute('data-context-target')
    row?.setAttribute('data-context-target', '')
    targetRowRef.current = row
  }

  const nodesById = new Map(flattenTree(tree).map(node => [node.id, node]))

  const childId = (parentId: string | null, name: string) => (parentId ? `${parentId}/${name}` : name)

  const uniqueName = (parentId: string | null, base: string, extension: string) => {
    let name = `${base}${extension}`

    for (let index = 2; nodesById.has(childId(parentId, name)); index++) name = `${base}-${index}${extension}`

    return name
  }

  const addFile = (parentId: string | null) => {
    const name = uniqueName(parentId, 'untitled', '.ts')
    const id = childId(parentId, name)

    setTree(current => updateChildren(current, parentId, children => [...children, { id, name }]))
    if (parentId) setExpanded(current => (current.includes(parentId) ? current : [...current, parentId]))
    setSelected(id)
    setStatus(`Created ${id}`)
  }

  const duplicate = (node: FileTreeNode) => {
    const parentId = findParentId(tree, node.id) ?? null
    const dot = node.name.lastIndexOf('.')
    const base = dot > 0 ? node.name.slice(0, dot) : node.name
    const name = uniqueName(parentId, `${base}-copy`, dot > 0 ? node.name.slice(dot) : '')
    const id = childId(parentId, name)

    setTree(current => updateChildren(current, parentId, children => [...children, { id, name }]))
    setSelected(id)
    setStatus(`Duplicated ${node.name} as ${name}`)
  }

  const remove = (node: FileTreeNode) => {
    const parentId = findParentId(tree, node.id) ?? null

    setTree(current => updateChildren(current, parentId, children => children.filter(child => child.id !== node.id)))
    if (selected === node.id || selected?.startsWith(`${node.id}/`)) setSelected(null)
    setStatus(`Deleted ${node.id}`)
  }

  const copyPath = async (node: FileTreeNode) => {
    try {
      await navigator.clipboard.writeText(node.id)
      setStatus(`Copied ${node.id}`)
    } catch {
      setStatus('Clipboard access was blocked')
    }
  }

  // Memoized so opening the menu re-renders only the menu, not every row of the tree
  const fileTree = useMemo(() => {
    const renderNodes = (nodes: FileTreeNode[]) =>
      nodes.map(node =>
        node.children ? (
          <FileTreeFolder key={node.id} id={node.id} name={node.name} className={contextTarget}>
            {renderNodes(node.children)}
          </FileTreeFolder>
        ) : (
          <FileTreeFile key={node.id} id={node.id} name={node.name} className={contextTarget} />
        )
      )

    return (
      <FileTree
        aria-label='Workspace files'
        stickyFolders
        expanded={expanded}
        onExpandedChange={setExpanded}
        selected={selected}
        onSelectedChange={setSelected}
        indent={12}
        className='py-1.5 ps-1.5 pe-4'
      >
        {renderNodes(tree)}
      </FileTree>
    )
  }, [tree, expanded, selected])

  return (
    <div className='bg-background flex w-full max-w-sm flex-col overflow-hidden rounded-xl border shadow-xs'>
      <div className='text-muted-foreground border-b px-3 py-2 text-xs font-medium tracking-wider uppercase'>
        Workspace
      </div>
      <ContextMenu onOpenChange={open => !open && markTargetRow(null)}>
        <ContextMenuTrigger asChild>
          <div
            onContextMenu={event => {
              const row = (event.target as HTMLElement).closest<HTMLElement>('[role="treeitem"]')
              const id = row?.dataset.id

              markTargetRow(row)
              setTarget(id ? (nodesById.get(id) ?? null) : null)
              setMenuKey(key => key + 1)
            }}
          >
            <ScrollArea className='h-[28rem]'>{fileTree}</ScrollArea>
          </div>
        </ContextMenuTrigger>
        {/* Remounting per right-click repositions the menu; an already-open menu ignores the new pointer */}
        <ContextMenuContent key={menuKey} className='w-40 min-w-0 p-1'>
          <ContextMenuGroup>
            <ContextMenuLabel className='text-muted-foreground truncate px-2 py-1 text-xs font-normal'>
              {target ? target.name : 'Workspace'}
            </ContextMenuLabel>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          {(!target || target.children) && (
            <ContextMenuItem className={menuItem} onSelect={() => addFile(target?.id ?? null)}>
              <IconPlaceholder
                lucide='FilePlus2Icon'
                tabler='IconFilePlus'
                hugeicons='FilePlusIcon'
                phosphor='FilePlusIcon'
                remixicon='RiFileAddLine'
              />
              New file
            </ContextMenuItem>
          )}
          {target ? (
            <>
              {!target.children && (
                <ContextMenuItem className={menuItem} onSelect={() => duplicate(target)}>
                  <IconPlaceholder
                    lucide='CopyIcon'
                    tabler='IconCopy'
                    hugeicons='CopyIcon'
                    phosphor='CopyIcon'
                    remixicon='RiFileCopyLine'
                  />
                  Duplicate
                </ContextMenuItem>
              )}
              <ContextMenuItem className={menuItem} onSelect={() => copyPath(target)}>
                <IconPlaceholder
                  lucide='LinkIcon'
                  tabler='IconLink'
                  hugeicons='Link01Icon'
                  phosphor='LinkIcon'
                  remixicon='RiLinksLine'
                />
                Copy path
              </ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem className={menuItem} variant='destructive' onSelect={() => remove(target)}>
                <IconPlaceholder
                  lucide='Trash2Icon'
                  tabler='IconTrash'
                  hugeicons='Delete02Icon'
                  phosphor='TrashIcon'
                  remixicon='RiDeleteBinLine'
                />
                Delete
              </ContextMenuItem>
            </>
          ) : (
            <ContextMenuItem
              className={menuItem}
              onSelect={() => {
                setExpanded([])
                setStatus('Collapsed all folders')
              }}
            >
              <IconPlaceholder
                lucide='MinusIcon'
                tabler='IconMinus'
                hugeicons='MinusSignIcon'
                phosphor='MinusIcon'
                remixicon='RiSubtractLine'
              />
              Collapse all
            </ContextMenuItem>
          )}
        </ContextMenuContent>
      </ContextMenu>
      <p aria-live='polite' className='text-muted-foreground truncate border-t px-3 py-2 text-xs'>
        {status}
      </p>
    </div>
  )
}

export default FileTreeStickyContextMenuDemo
