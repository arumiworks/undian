'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/radix/ui/badge'
import { Button } from '@/registry/radix/ui/button'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/registry/radix/ui/hover-card'

type Source = {
  id: number
  type: string
  publication: string
  year: number
  title: string
  excerpt: string
  authors: string
}

const sources: Source[] = [
  {
    id: 1,
    type: 'Study',
    publication: 'Journal of Interaction Design',
    year: 2025,
    title: 'Perceived speed and task abandonment in web forms',
    excerpt: 'Participants abandoned checkout 23% more often when feedback took longer than one second to appear.',
    authors: 'Patel, R. & Okafor, L.'
  },
  {
    id: 2,
    type: 'Report',
    publication: 'Northwind Research',
    year: 2026,
    title: 'State of Frontend Performance',
    excerpt: 'Teams that set an explicit latency budget shipped 40% fewer regressions over two quarters.',
    authors: 'Northwind Research Group'
  }
]

const toCitation = (source: Source) => `${source.authors} (${source.year}). ${source.title}. ${source.publication}.`

const CitationMarker = ({ source, copied, onCopy }: { source: Source; copied: boolean; onCopy: () => void }) => {
  return (
    <HoverCard openDelay={150} closeDelay={200}>
      <HoverCardTrigger asChild>
        <button
          type='button'
          aria-label={`Source ${source.id}: ${source.title}`}
          className='text-primary hover:bg-primary/10 focus-visible:ring-ring/50 cursor-pointer rounded-sm px-0.5 align-super font-mono text-xs font-medium outline-none focus-visible:ring-2'
        >
          [{source.id}]
        </button>
      </HoverCardTrigger>
      <HoverCardContent collisionPadding={8} side='top' className='w-64 overflow-hidden p-0 sm:w-80'>
        <div className='space-y-3 p-4'>
          <div className='flex items-center gap-2 text-xs'>
            <Badge variant='outline'>{source.type}</Badge>
            <span className='text-muted-foreground truncate'>
              {source.publication} · {source.year}
            </span>
          </div>
          <p className='text-sm leading-snug font-medium'>{source.title}</p>
          <blockquote className='border-primary/40 text-muted-foreground border-l-2 pl-3 text-sm italic'>
            {source.excerpt}
          </blockquote>
        </div>
        <div className='bg-muted/50 flex items-center justify-between gap-2 border-t py-2 pr-2 pl-4'>
          <span className='text-muted-foreground truncate text-xs'>{source.authors}</span>
          <div className='flex shrink-0 items-center'>
            <Button
              variant='ghost'
              size='icon-sm'
              className='cursor-pointer'
              onClick={onCopy}
              aria-label='Copy citation'
            >
              {copied ? (
                <IconPlaceholder
                  lucide='CheckIcon'
                  tabler='IconCheck'
                  hugeicons='Tick02Icon'
                  phosphor='CheckIcon'
                  remixicon='RiCheckLine'
                  className='text-primary'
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
            <Button variant='ghost' size='icon-sm' className='cursor-pointer' aria-label='Open source'>
              <IconPlaceholder
                lucide='ExternalLinkIcon'
                tabler='IconExternalLink'
                hugeicons='LinkSquare02Icon'
                phosphor='ArrowSquareOutIcon'
                remixicon='RiExternalLinkLine'
              />
            </Button>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}

const HoverCardCitationDemo = () => {
  // States
  const [copiedId, setCopiedId] = useState<number | null>(null)

  // Refs
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timeoutRef.current), [])

  const copyCitation = async (source: Source) => {
    await navigator.clipboard.writeText(toCitation(source))
    setCopiedId(source.id)
    clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <p className='text-muted-foreground max-w-sm text-sm leading-relaxed'>
      Users notice delays beyond one second, and checkout abandonment rises sharply past that point
      <CitationMarker source={sources[0]} copied={copiedId === sources[0].id} onCopy={() => copyCitation(sources[0])} />
      . Setting a clear performance budget is one of the most reliable ways to keep regressions out of production
      <CitationMarker source={sources[1]} copied={copiedId === sources[1].id} onCopy={() => copyCitation(sources[1])} />
      .
    </p>
  )
}

export default HoverCardCitationDemo
