// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/registry/radix/ui/item'

const ItemFileDemo = () => {
  return (
    <Item variant='outline' className='w-full max-w-sm'>
      <ItemMedia variant='icon'>
        <IconPlaceholder
          lucide='FileTextIcon'
          tabler='IconFileText'
          hugeicons='File01Icon'
          phosphor='FileTextIcon'
          remixicon='RiFileTextLine'
        />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>quarterly-report.pdf</ItemTitle>
        <ItemDescription>2.4 MB · Updated 3 days ago</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button variant='outline' size='icon-sm' aria-label='Download quarterly-report.pdf'>
          <IconPlaceholder
            lucide='DownloadIcon'
            tabler='IconDownload'
            hugeicons='Download01Icon'
            phosphor='DownloadSimpleIcon'
            remixicon='RiDownload2Line'
          />
        </Button>
      </ItemActions>
    </Item>
  )
}

export default ItemFileDemo
