'use client'

import Link from 'next/link'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/radix/ui/badge'

const BadgeAnnouncementPillDemo = () => {
  return (
    <Link
      href='#'
      onClick={event => event.preventDefault()}
      className='group focus-visible:ring-ring/50 rounded-full outline-none focus-visible:ring-[3px]'
    >
      <Badge
        variant='outline'
        className='group-hover:bg-muted h-auto gap-1.5 rounded-full p-0.5 pr-2 transition-colors'
      >
        <Badge className='rounded-full'>New</Badge>
        Pill components are live
        <IconPlaceholder
          lucide='ArrowRightIcon'
          tabler='IconArrowRight'
          hugeicons='ArrowRight02Icon'
          phosphor='ArrowRightIcon'
          remixicon='RiArrowRightLine'
          className='text-muted-foreground size-3 transition-transform group-hover:translate-x-0.5'
          aria-hidden='true'
        />
      </Badge>
    </Link>
  )
}

export default BadgeAnnouncementPillDemo
