// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/base/ui/button'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle
} from '@/registry/base/ui/item'
import { Progress } from '@/registry/base/ui/progress'

// Util Imports
import { cn } from '@/registry/base/lib/utils'

const fileIcons = {
  doc: (
    <IconPlaceholder
      lucide='FileTextIcon'
      tabler='IconFileText'
      hugeicons='File01Icon'
      phosphor='FileTextIcon'
      remixicon='RiFileTextLine'
    />
  ),
  image: (
    <IconPlaceholder
      lucide='ImageIcon'
      tabler='IconPhoto'
      hugeicons='Image02Icon'
      phosphor='ImageIcon'
      remixicon='RiImageLine'
    />
  ),
  video: (
    <IconPlaceholder
      lucide='FilmIcon'
      tabler='IconVideo'
      hugeicons='Video01Icon'
      phosphor='FilmStripIcon'
      remixicon='RiFilmLine'
    />
  )
}

type Upload = {
  name: string
  type: keyof typeof fileIcons
  size: string
  status: 'uploading' | 'done' | 'failed'
  progress?: number
}

const uploads: Upload[] = [
  { name: 'brand-guidelines.pdf', type: 'doc', size: '4.2 MB', status: 'done' },
  { name: 'hero-shot-final.png', type: 'image', size: '8.7 MB', status: 'uploading', progress: 62 },
  { name: 'product-walkthrough.mp4', type: 'video', size: '148 MB', status: 'failed' }
]

const ItemUploadQueueDemo = () => {
  return (
    <ItemGroup className='w-full max-w-md gap-2'>
      {uploads.map(file => (
        <Item
          key={file.name}
          variant='outline'
          size='sm'
          className={cn(file.status === 'failed' && 'border-destructive/40 bg-destructive/5')}
        >
          <ItemMedia
            variant='icon'
            className={cn(file.status === 'failed' && 'bg-destructive/10 text-destructive border-destructive/20')}
          >
            {fileIcons[file.type]}
          </ItemMedia>
          <ItemContent className='min-w-0'>
            <ItemTitle className='w-full truncate'>{file.name}</ItemTitle>
            {file.status === 'uploading' && (
              <div className='flex items-center gap-2'>
                <Progress value={file.progress ?? null} aria-label={`Uploading ${file.name}`} className='flex-1' />
                <span className='text-muted-foreground text-xs tabular-nums'>{file.progress}%</span>
              </div>
            )}
            {file.status === 'done' && <ItemDescription>{file.size} · Uploaded</ItemDescription>}
            {file.status === 'failed' && (
              <ItemDescription className='text-destructive'>{file.size} · Exceeds 100 MB limit</ItemDescription>
            )}
          </ItemContent>
          <ItemActions>
            {file.status === 'done' && (
              <IconPlaceholder
                lucide='CircleCheckIcon'
                tabler='IconCircleCheck'
                hugeicons='CheckmarkCircle02Icon'
                phosphor='CheckCircleIcon'
                remixicon='RiCheckboxCircleLine'
                className='text-primary size-5'
                aria-hidden='true'
              />
            )}
            {file.status === 'failed' && (
              <Button variant='outline' size='icon-sm' aria-label={`Retry ${file.name}`}>
                <IconPlaceholder
                  lucide='RotateCcwIcon'
                  tabler='IconRotate'
                  hugeicons='RotateLeft01Icon'
                  phosphor='ArrowCounterClockwiseIcon'
                  remixicon='RiRestartLine'
                />
              </Button>
            )}
            {file.status !== 'done' && (
              <Button variant='ghost' size='icon-sm' aria-label={`Remove ${file.name}`}>
                <IconPlaceholder
                  lucide='XIcon'
                  tabler='IconX'
                  hugeicons='Cancel01Icon'
                  phosphor='XIcon'
                  remixicon='RiCloseLine'
                />
              </Button>
            )}
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  )
}

export default ItemUploadQueueDemo
