'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/registry/radix/ui/item'

const ItemAnnouncementDemo = () => {
  const [visible, setVisible] = useState(true)

  if (!visible) {
    return (
      <Button variant='outline' size='sm' onClick={() => setVisible(true)}>
        Show announcement
      </Button>
    )
  }

  return (
    <Item variant='muted' className='w-full max-w-md'>
      <ItemMedia variant='icon'>
        <IconPlaceholder
          lucide='MegaphoneIcon'
          tabler='IconSpeakerphone'
          hugeicons='MegaphoneIcon'
          phosphor='MegaphoneIcon'
          remixicon='RiMegaphoneLine'
        />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Dark mode is here</ItemTitle>
        <ItemDescription>Switch themes anytime from your profile settings.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button size='sm'>Try it</Button>
        <Button variant='ghost' size='icon-sm' aria-label='Dismiss announcement' onClick={() => setVisible(false)}>
          <IconPlaceholder
            lucide='XIcon'
            tabler='IconX'
            hugeicons='Cancel01Icon'
            phosphor='XIcon'
            remixicon='RiCloseLine'
          />
        </Button>
      </ItemActions>
    </Item>
  )
}

export default ItemAnnouncementDemo
