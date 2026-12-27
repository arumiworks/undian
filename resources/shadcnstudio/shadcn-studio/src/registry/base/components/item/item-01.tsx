// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/registry/base/ui/avatar'
import { Badge } from '@/registry/base/ui/badge'
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/registry/base/ui/item'

const ItemProfileDemo = () => {
  return (
    <Item variant='outline' className='w-full max-w-sm'>
      <ItemMedia>
        <Avatar>
          <AvatarImage
            src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-78.png?width=40&format=auto'
            alt='Daniel Park'
            loading='lazy'
          />
          <AvatarFallback>DP</AvatarFallback>
        </Avatar>
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Daniel Park</ItemTitle>
        <ItemDescription>daniel@acme.studio</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Badge variant='outline'>Owner</Badge>
      </ItemActions>
    </Item>
  )
}

export default ItemProfileDemo
