'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/registry/base/ui/badge'
import { Button } from '@/registry/base/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/registry/base/ui/dropdown-menu'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle
} from '@/registry/base/ui/item'

const initialCards = [
  { id: 'visa', brand: 'Visa', last4: '4242', expiry: '08/28', holder: 'Personal' },
  { id: 'amex', brand: 'Amex', last4: '1005', expiry: '02/27', holder: 'Company card' },
  { id: 'mastercard', brand: 'Mastercard', last4: '8810', expiry: '11/26', holder: 'Travel', expiring: true }
]

const ItemPaymentMethodsDemo = () => {
  const [cards, setCards] = useState(initialCards)
  const [defaultId, setDefaultId] = useState('visa')

  return (
    <ItemGroup className='w-full max-w-md gap-2'>
      {cards.map(card => (
        <Item key={card.id} variant='outline'>
          <ItemMedia variant='icon' className='w-12'>
            <IconPlaceholder
              lucide='CreditCardIcon'
              tabler='IconCreditCard'
              hugeicons='CreditCardIcon'
              phosphor='CreditCardIcon'
              remixicon='RiBankCardLine'
            />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>
              {card.brand} •••• {card.last4}
              {defaultId === card.id && <Badge variant='secondary'>Default</Badge>}
            </ItemTitle>
            <ItemDescription>
              {card.holder} ·{' '}
              {card.expiring ? (
                <span className='text-destructive'>Expires {card.expiry}</span>
              ) : (
                `Expires ${card.expiry}`
              )}
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant='ghost' size='icon-sm' aria-label={`Manage ${card.brand} ending ${card.last4}`} />
                }
              >
                <IconPlaceholder
                  lucide='EllipsisIcon'
                  tabler='IconDots'
                  hugeicons='MoreHorizontalCircle01Icon'
                  phosphor='DotsThreeIcon'
                  remixicon='RiMoreLine'
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-44'>
                <DropdownMenuItem disabled={defaultId === card.id} onClick={() => setDefaultId(card.id)}>
                  <IconPlaceholder
                    lucide='StarIcon'
                    tabler='IconStar'
                    hugeicons='StarIcon'
                    phosphor='StarIcon'
                    remixicon='RiStarLine'
                  />
                  Set as default
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <IconPlaceholder
                    lucide='PencilIcon'
                    tabler='IconPencil'
                    hugeicons='PencilEdit01Icon'
                    phosphor='PencilSimpleIcon'
                    remixicon='RiPencilLine'
                  />
                  Edit details
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant='destructive'
                  disabled={defaultId === card.id}
                  onClick={() => setCards(current => current.filter(item => item.id !== card.id))}
                >
                  <IconPlaceholder
                    lucide='Trash2Icon'
                    tabler='IconTrash'
                    hugeicons='Delete02Icon'
                    phosphor='TrashIcon'
                    remixicon='RiDeleteBinLine'
                  />
                  Remove
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  )
}

export default ItemPaymentMethodsDemo
