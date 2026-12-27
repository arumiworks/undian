'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/radix/ui/badge'
import { Button } from '@/registry/radix/ui/button'
import { FileTree, FileTreeFile, FileTreeFolder } from '@/registry/radix/ui/file-tree'
import { Input } from '@/registry/radix/ui/input'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

type Status = 'M' | 'A' | 'D' | 'U'

type Change = {
  path: string
  status: Status
  added: number
  removed: number
  staged: boolean
}

type ChangeNode = {
  id: string
  name: string
  change?: Change
  children?: ChangeNode[]
}

const initialChanges: Change[] = [
  { path: 'src/components/ui/button.tsx', status: 'M', added: 12, removed: 4, staged: true },
  { path: 'src/components/ui/badge.tsx', status: 'A', added: 48, removed: 0, staged: true },
  { path: 'src/app/dashboard/page.tsx', status: 'M', added: 7, removed: 15, staged: false },
  { path: 'src/app/dashboard/loading.tsx', status: 'U', added: 22, removed: 0, staged: false },
  { path: 'src/lib/legacy-utils.ts', status: 'D', added: 0, removed: 64, staged: false },
  { path: 'docs/guides/theming/colors.md', status: 'M', added: 3, removed: 1, staged: false }
]

const statusStyles: Record<Status, { label: string; className: string }> = {
  M: { label: 'Modified', className: 'text-amber-600 dark:text-amber-400' },
  A: { label: 'Added', className: 'text-emerald-600 dark:text-emerald-400' },
  D: { label: 'Deleted', className: 'text-destructive' },
  U: { label: 'Untracked', className: 'text-sky-600 dark:text-sky-400' }
}

const buildTree = (changes: Change[], scope: string): ChangeNode[] => {
  const root: ChangeNode = { id: scope, name: '', children: [] }

  changes.forEach(change => {
    const parts = change.path.split('/')
    let node = root

    parts.forEach((part, index) => {
      const id = `${scope}:${parts.slice(0, index + 1).join('/')}`
      let child = node.children?.find(item => item.id === id)

      if (!child) {
        child = index === parts.length - 1 ? { id, name: part, change } : { id, name: part, children: [] }
        node.children?.push(child)
      }

      node = child
    })
  })

  const compact = (node: ChangeNode): ChangeNode => {
    if (!node.children) return node

    let current = node

    while (current.children?.length === 1 && current.children[0].children) {
      const only = current.children[0]

      current = { ...only, name: `${current.name}/${only.name}` }
    }

    return { ...current, children: current.children?.map(compact) }
  }

  return (root.children ?? []).map(compact)
}

const collectChanges = (node: ChangeNode): Change[] =>
  node.change ? [node.change] : (node.children ?? []).flatMap(collectChanges)

const collectFolderIds = (node: ChangeNode): string[] =>
  node.children ? [node.id, ...node.children.flatMap(collectFolderIds)] : []

const LineStats = ({ added, removed }: { added: number; removed: number }) => (
  <span className='flex shrink-0 gap-1.5 font-mono text-xs tabular-nums'>
    {added > 0 && <span className='text-emerald-600 dark:text-emerald-400'>+{added}</span>}
    {removed > 0 && <span className='text-destructive'>−{removed}</span>}
  </span>
)

const FileTreeSourceControlDemo = () => {
  const [changes, setChanges] = useState(initialChanges)
  const [message, setMessage] = useState('')
  const [collapsed, setCollapsed] = useState<string[]>([])

  const toggleStaged = (paths: string[], staged: boolean) =>
    setChanges(items => items.map(item => (paths.includes(item.path) ? { ...item, staged } : item)))

  const renderNodes = (nodes: ChangeNode[], staged: boolean) =>
    nodes.map(node => {
      const stageButton = (paths: string[], label: string) => (
        <Button
          variant='ghost'
          size='icon-xs'
          aria-label={`${staged ? 'Unstage' : 'Stage'} ${label}`}
          onClick={event => {
            event.stopPropagation()
            toggleStaged(paths, !staged)
          }}
          className='opacity-0 group-hover/file-tree-row:opacity-100 group-focus-visible/file-tree-row:opacity-100'
        >
          {staged ? (
            <IconPlaceholder
              lucide='MinusIcon'
              tabler='IconMinus'
              hugeicons='MinusSignIcon'
              phosphor='MinusIcon'
              remixicon='RiSubtractLine'
              className='size-3.5'
            />
          ) : (
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-3.5'
            />
          )}
        </Button>
      )

      if (node.change) {
        const { status, added, removed, path } = node.change

        return (
          <FileTreeFile
            key={node.id}
            id={node.id}
            name={<span className={cn(status === 'D' && 'line-through opacity-70')}>{node.name}</span>}
            suffix={
              <>
                {stageButton([path], node.name)}
                <LineStats added={added} removed={removed} />
                <span
                  title={statusStyles[status].label}
                  className={cn('w-3 text-center font-mono text-xs font-semibold', statusStyles[status].className)}
                >
                  {status}
                </span>
              </>
            }
          />
        )
      }

      const nested = collectChanges(node)
      const statuses = new Set(nested.map(item => item.status))
      const rollup = statuses.size === 1 ? statusStyles[nested[0].status].className : undefined

      return (
        <FileTreeFolder
          key={node.id}
          id={node.id}
          name={<span className={rollup}>{node.name}</span>}
          suffix={
            <>
              {stageButton(
                nested.map(item => item.path),
                node.name
              )}
              <span className='text-muted-foreground text-xs tabular-nums'>{nested.length}</span>
            </>
          }
        >
          {renderNodes(node.children ?? [], staged)}
        </FileTreeFolder>
      )
    })

  const groups = [
    { staged: true, title: 'Staged Changes', items: changes.filter(item => item.staged) },
    { staged: false, title: 'Changes', items: changes.filter(item => !item.staged) }
  ]

  const stagedCount = groups[0].items.length

  return (
    <div className='bg-card flex w-full max-w-md flex-col gap-3 rounded-xl border p-3 shadow-xs'>
      <div className='flex items-center justify-between gap-2 px-1'>
        <span className='flex items-center gap-1.5 text-sm font-medium'>
          <IconPlaceholder
            lucide='GitBranchIcon'
            tabler='IconGitBranch'
            hugeicons='GitBranchIcon'
            phosphor='GitBranchIcon'
            remixicon='RiGitBranchLine'
            aria-hidden='true'
            className='text-muted-foreground size-4'
          />
          feat/file-tree
        </span>
        <Badge variant='secondary'>{changes.length} changes</Badge>
      </div>
      <form
        className='flex gap-2'
        onSubmit={event => {
          event.preventDefault()
          setChanges(items => items.filter(item => !item.staged))
          setMessage('')
        }}
      >
        <Input
          aria-label='Commit message'
          autoComplete='off'
          placeholder='Commit message'
          value={message}
          onChange={event => setMessage(event.target.value)}
          className='h-8'
        />
        <Button type='submit' size='sm' disabled={!stagedCount || !message.trim()}>
          <IconPlaceholder
            lucide='GitCommitHorizontalIcon'
            tabler='IconGitCommit'
            hugeicons='GitCommitHorizontalIcon'
            phosphor='GitCommitIcon'
            remixicon='RiGitCommitLine'
          />
          Commit
        </Button>
      </form>
      {groups.map(group => {
        const nodes = buildTree(group.items, group.staged ? 'staged' : 'changes')
        const folderIds = nodes.flatMap(collectFolderIds)

        return (
          <section key={group.title} className='flex flex-col gap-1'>
            <div className='text-muted-foreground flex items-center justify-between px-2 text-xs font-medium tracking-wider uppercase'>
              {group.title}
              <LineStats
                added={group.items.reduce((sum, item) => sum + item.added, 0)}
                removed={group.items.reduce((sum, item) => sum + item.removed, 0)}
              />
            </div>
            {nodes.length ? (
              <FileTree
                aria-label={group.title}
                indent={12}
                expanded={folderIds.filter(id => !collapsed.includes(id))}
                onExpandedChange={next =>
                  setCollapsed(ids => [
                    ...ids.filter(id => !folderIds.includes(id)),
                    ...folderIds.filter(id => !next.includes(id))
                  ])
                }
              >
                {renderNodes(nodes, group.staged)}
              </FileTree>
            ) : (
              <p className='text-muted-foreground rounded-md border border-dashed px-3 py-2 text-center text-xs'>
                {group.staged ? 'Stage files with + to include them in the commit' : 'Working tree clean'}
              </p>
            )}
          </section>
        )
      })}
    </div>
  )
}

export default FileTreeSourceControlDemo
