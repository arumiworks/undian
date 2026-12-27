'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { FileTree, FileTreeFile, FileTreeFolder } from '@/registry/radix/ui/file-tree'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

type SizedNode = {
  id: string
  name: string
  size?: number
  children?: SizedNode[]
}

type SortKey = 'size' | 'name'

const Capacity = 64_000

const tree: SizedNode[] = [
  {
    id: 'media',
    name: 'Media',
    children: [
      {
        id: 'media/videos',
        name: 'Videos',
        children: [
          { id: 'media/videos/launch.mp4', name: 'launch-teaser.mp4', size: 9_400 },
          { id: 'media/videos/demo.mov', name: 'product-demo.mov', size: 14_200 }
        ]
      },
      {
        id: 'media/photos',
        name: 'Photos',
        children: [
          { id: 'media/photos/offsite.zip', name: 'offsite-2026.zip', size: 3_800 },
          { id: 'media/photos/headshots', name: 'headshots.psd', size: 1_250 }
        ]
      }
    ]
  },
  {
    id: 'projects',
    name: 'Projects',
    children: [
      { id: 'projects/node_modules', name: 'node_modules', size: 6_900 },
      { id: 'projects/build.dmg', name: 'studio-build.dmg', size: 2_100 },
      { id: 'projects/notes.md', name: 'notes.md', size: 0.4 }
    ]
  },
  {
    id: 'backups',
    name: 'Backups',
    children: [
      { id: 'backups/october.tar', name: 'october.tar.gz', size: 5_600 },
      { id: 'backups/november.tar', name: 'november.tar.gz', size: 5_900 }
    ]
  },
  { id: 'installer.pkg', name: 'installer.pkg', size: 820 }
]

const palette = ['bg-sky-500', 'bg-violet-500', 'bg-amber-500', 'bg-emerald-500']

const getSize = (node: SizedNode): number =>
  node.children ? node.children.reduce((sum, child) => sum + getSize(child), 0) : (node.size ?? 0)

const formatSize = (megabytes: number) => {
  if (megabytes >= 1000) return `${(megabytes / 1000).toFixed(1)} GB`
  if (megabytes >= 1) return `${Math.round(megabytes)} MB`

  return `${Math.round(megabytes * 1000)} KB`
}

const sortNodes = (nodes: SizedNode[], key: SortKey) =>
  [...nodes].sort((a, b) => (key === 'size' ? getSize(b) - getSize(a) : a.name.localeCompare(b.name)))

const UsageBar = ({ share, className }: { share: number; className?: string }) => (
  <span className='bg-muted hidden h-1.5 w-20 shrink-0 overflow-hidden rounded-full sm:block'>
    <span className={cn('block h-full rounded-full', className)} style={{ width: `${Math.max(share * 100, 2)}%` }} />
  </span>
)

const FileTreeDiskUsageDemo = () => {
  const [sortKey, setSortKey] = useState<SortKey>('size')

  const total = tree.reduce((sum, node) => sum + getSize(node), 0)
  const sortedRoot = sortNodes(tree, sortKey)

  const colorOf = (node: SizedNode) => palette[tree.indexOf(node) % palette.length]

  const renderNode = (node: SizedNode, parentSize: number, color: string) => {
    const size = getSize(node)

    const suffix = (
      <>
        <UsageBar share={size / parentSize} className={color} />
        <span className='text-muted-foreground w-14 shrink-0 text-end text-xs tabular-nums'>{formatSize(size)}</span>
      </>
    )

    return node.children ? (
      <FileTreeFolder key={node.id} id={node.id} name={node.name} suffix={suffix}>
        {sortNodes(node.children, sortKey).map(child => renderNode(child, size, color))}
      </FileTreeFolder>
    ) : (
      <FileTreeFile key={node.id} id={node.id} name={node.name} suffix={suffix} />
    )
  }

  return (
    <div className='bg-card flex w-full max-w-lg flex-col gap-4 rounded-xl border p-4 shadow-xs'>
      <div className='flex items-start justify-between gap-3'>
        <div className='flex items-center gap-3'>
          <span className='bg-muted flex size-9 items-center justify-center rounded-lg'>
            <IconPlaceholder
              lucide='HardDriveIcon'
              tabler='IconDeviceFloppy'
              hugeicons='HardDriveIcon'
              phosphor='HardDriveIcon'
              remixicon='RiHardDriveLine'
              aria-hidden='true'
              className='size-4'
            />
          </span>
          <div className='flex flex-col'>
            <span className='text-sm font-medium'>Macintosh HD</span>
            <span className='text-muted-foreground text-xs'>
              {formatSize(total)} of {formatSize(Capacity)} used
            </span>
          </div>
        </div>
        <Button variant='outline' size='sm' onClick={() => setSortKey(key => (key === 'size' ? 'name' : 'size'))}>
          <IconPlaceholder
            lucide='ArrowUpDownIcon'
            tabler='IconArrowsDownUp'
            hugeicons='ArrowUpDownIcon'
            phosphor='ArrowsDownUpIcon'
            remixicon='RiArrowUpDownLine'
          />
          <span className='sr-only'>Sorted by</span>
          {sortKey === 'size' ? 'Size' : 'Name'}
        </Button>
      </div>
      <div className='flex flex-col gap-2'>
        <div className='bg-muted flex h-2.5 w-full overflow-hidden rounded-full'>
          {sortedRoot.map(node => (
            <span
              key={node.id}
              title={`${node.name} · ${formatSize(getSize(node))}`}
              className={cn('border-card h-full not-last:border-e-2', colorOf(node))}
              style={{ width: `${(getSize(node) / Capacity) * 100}%` }}
            />
          ))}
        </div>
        <div className='flex flex-wrap gap-x-4 gap-y-1'>
          {sortedRoot.map(node => (
            <span key={node.id} className='text-muted-foreground flex items-center gap-1.5 text-xs'>
              <span className={cn('size-2 rounded-full', colorOf(node))} />
              {node.name}
            </span>
          ))}
        </div>
      </div>
      <FileTree aria-label='Disk usage' defaultExpanded={['media', 'media/videos']} className='-mx-2'>
        {sortedRoot.map(node => renderNode(node, total, colorOf(node)))}
      </FileTree>
    </div>
  )
}

export default FileTreeDiskUsageDemo
