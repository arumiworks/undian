'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { Button } from '@/registry/radix/ui/button'
import type { FileTreeNode } from '@/registry/radix/ui/file-tree'
import { FileTree, FileTreeFile, FileTreeFolder, flattenTree, getAncestorIds } from '@/registry/radix/ui/file-tree'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

type Product = { id: string; name: string; category: string; price: number; swatch: string }

const AllId = 'all'

const categories: FileTreeNode[] = [
  {
    id: 'women',
    name: 'Women',
    children: [
      { id: 'women/tops', name: 'Tops' },
      { id: 'women/dresses', name: 'Dresses' },
      { id: 'women/shoes', name: 'Shoes' }
    ]
  },
  {
    id: 'men',
    name: 'Men',
    children: [
      { id: 'men/shirts', name: 'Shirts' },
      { id: 'men/outerwear', name: 'Outerwear' }
    ]
  },
  {
    id: 'home',
    name: 'Home',
    children: [
      { id: 'home/kitchen', name: 'Kitchen' },
      { id: 'home/decor', name: 'Decor' }
    ]
  }
]

const catalog: Product[] = [
  {
    id: 'p1',
    name: 'Linen Camp Shirt',
    category: 'women/tops',
    price: 68,
    swatch: 'bg-amber-100 dark:bg-amber-900/40'
  },
  { id: 'p2', name: 'Ribbed Tank', category: 'women/tops', price: 32, swatch: 'bg-stone-200 dark:bg-stone-800' },
  {
    id: 'p3',
    name: 'Wrap Midi Dress',
    category: 'women/dresses',
    price: 120,
    swatch: 'bg-rose-100 dark:bg-rose-900/40'
  },
  {
    id: 'p4',
    name: 'Satin Slip Dress',
    category: 'women/dresses',
    price: 98,
    swatch: 'bg-emerald-100 dark:bg-emerald-900/40'
  },
  {
    id: 'p5',
    name: 'Leather Loafer',
    category: 'women/shoes',
    price: 145,
    swatch: 'bg-orange-200 dark:bg-orange-900/40'
  },
  { id: 'p6', name: 'Oxford Shirt', category: 'men/shirts', price: 74, swatch: 'bg-sky-100 dark:bg-sky-900/40' },
  { id: 'p7', name: 'Flannel Overshirt', category: 'men/shirts', price: 88, swatch: 'bg-red-200 dark:bg-red-900/40' },
  {
    id: 'p8',
    name: 'Chore Jacket',
    category: 'men/outerwear',
    price: 160,
    swatch: 'bg-indigo-200 dark:bg-indigo-900/40'
  },
  { id: 'p9', name: 'Puffer Vest', category: 'men/outerwear', price: 130, swatch: 'bg-zinc-300 dark:bg-zinc-700' },
  { id: 'p10', name: 'Stoneware Mug', category: 'home/kitchen', price: 24, swatch: 'bg-teal-100 dark:bg-teal-900/40' },
  { id: 'p11', name: 'Linen Napkins', category: 'home/kitchen', price: 36, swatch: 'bg-lime-100 dark:bg-lime-900/40' },
  { id: 'p12', name: 'Ceramic Vase', category: 'home/decor', price: 58, swatch: 'bg-violet-100 dark:bg-violet-900/40' },
  { id: 'p13', name: 'Wool Throw', category: 'home/decor', price: 115, swatch: 'bg-yellow-100 dark:bg-yellow-900/40' }
]

const namesById = new Map(flattenTree(categories).map(node => [node.id, node.name]))

const inCategory = (product: Product, id: string) =>
  id === AllId || product.category === id || product.category.startsWith(`${id}/`)

const countOf = (id: string) => catalog.filter(product => inCategory(product, id)).length

const price = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

const Count = ({ id }: { id: string }) => (
  <span className='text-muted-foreground text-xs tabular-nums'>{countOf(id)}</span>
)

const FileTreeShopCategoriesDemo = () => {
  const [category, setCategory] = useState('women/dresses')
  const [expanded, setExpanded] = useState(['women'])
  const [sortAscending, setSortAscending] = useState<boolean | null>(null)

  const trail = category === AllId ? [] : [...(getAncestorIds(categories, category) ?? []), category]

  const results = catalog
    .filter(product => inCategory(product, category))
    .sort((a, b) => (sortAscending === null ? 0 : sortAscending ? a.price - b.price : b.price - a.price))

  const renderCategories = (nodes: FileTreeNode[]) =>
    nodes.map(node =>
      node.children ? (
        <FileTreeFolder key={node.id} id={node.id} name={node.name} icon={false} suffix={<Count id={node.id} />}>
          {renderCategories(node.children)}
        </FileTreeFolder>
      ) : (
        <FileTreeFile key={node.id} id={node.id} name={node.name} icon={false} suffix={<Count id={node.id} />} />
      )
    )

  return (
    <div className='bg-card grid w-full max-w-2xl overflow-hidden rounded-xl border shadow-xs sm:grid-cols-[13rem_1fr]'>
      <div className='flex flex-col gap-1 border-b p-2 sm:border-e sm:border-b-0'>
        <span className='text-muted-foreground px-2 pt-1 text-xs font-medium'>Shop by category</span>
        <FileTree
          aria-label='Product categories'
          expanded={expanded}
          onExpandedChange={setExpanded}
          selected={category}
          onSelectedChange={setCategory}
          indent={12}
        >
          <FileTreeFile id={AllId} name='All products' icon={false} suffix={<Count id={AllId} />} />
          {renderCategories(categories)}
        </FileTree>
      </div>
      <div className='flex min-w-0 flex-col'>
        <div className='flex items-center justify-between gap-2 border-b py-2 ps-4 pe-2'>
          <nav aria-label='Category path' className='flex min-w-0 items-center gap-1 text-sm'>
            <button
              type='button'
              onClick={() => setCategory(AllId)}
              className={cn(
                'focus-visible:ring-ring/50 shrink-0 rounded-sm outline-none focus-visible:ring-2',
                trail.length ? 'text-muted-foreground hover:text-foreground' : 'font-medium'
              )}
            >
              Shop
            </button>
            {trail.map((id, index) => (
              <span key={id} className='flex min-w-0 items-center gap-1'>
                <span aria-hidden='true' className='text-muted-foreground'>
                  /
                </span>
                {index === trail.length - 1 ? (
                  <span aria-current='page' className='truncate font-medium'>
                    {namesById.get(id)}
                  </span>
                ) : (
                  <button
                    type='button'
                    onClick={() => setCategory(id)}
                    className='text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 truncate rounded-sm outline-none focus-visible:ring-2'
                  >
                    {namesById.get(id)}
                  </button>
                )}
              </span>
            ))}
          </nav>
          <Button
            variant='ghost'
            size='xs'
            onClick={() => setSortAscending(current => !current)}
            className='text-muted-foreground shrink-0'
          >
            {sortAscending === null ? 'Sort by price' : sortAscending ? 'Price: low to high' : 'Price: high to low'}
          </Button>
        </div>
        <p aria-live='polite' className='text-muted-foreground px-4 pt-3 pb-1 text-xs'>
          {results.length} {results.length === 1 ? 'item' : 'items'}
        </p>
        <ul className='flex max-h-80 flex-col overflow-y-auto px-2 pb-2'>
          {results.map(product => (
            <li key={product.id} className='hover:bg-accent/60 flex items-center gap-3 rounded-md px-2 py-1.5'>
              <span aria-hidden='true' className={cn('size-9 shrink-0 rounded-md', product.swatch)} />
              <span className='flex min-w-0 flex-1 flex-col'>
                <span className='truncate text-sm'>{product.name}</span>
                <span className='text-muted-foreground truncate text-xs'>
                  {namesById.get(product.category.split('/')[0])} · {namesById.get(product.category)}
                </span>
              </span>
              <span className='text-sm tabular-nums'>{price.format(product.price)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default FileTreeShopCategoriesDemo
