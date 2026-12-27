import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/radix/ui/badge'

const BadgeTagPillDemo = () => {
  return (
    <Badge variant='secondary' className='rounded-full'>
      #design-system
      <button
        type='button'
        className='text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 -me-1 inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full transition-[color,box-shadow] outline-none focus-visible:ring-[3px]'
        aria-label='Remove design-system tag'
      >
        <IconPlaceholder
          lucide='XIcon'
          tabler='IconX'
          hugeicons='Cancel01Icon'
          phosphor='XIcon'
          remixicon='RiCloseLine'
          className='size-3'
          aria-hidden='true'
        />
      </button>
    </Badge>
  )
}

export default BadgeTagPillDemo
