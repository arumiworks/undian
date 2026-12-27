'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { Button } from '@/registry/radix/ui/button'
import { Item, ItemActions, ItemContent, ItemGroup, ItemTitle } from '@/registry/radix/ui/item'
import { Kbd, KbdGroup } from '@/registry/radix/ui/kbd'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

type Platform = 'mac' | 'windows'

const modifierLabels: Record<Platform, Record<string, string>> = {
  mac: { mod: '⌘', shift: '⇧', alt: '⌥' },
  windows: { mod: 'Ctrl', shift: 'Shift', alt: 'Alt' }
}

const shortcuts: { action: string; keys: string[] }[] = [
  { action: 'Copy link', keys: ['mod', 'L'] },
  { action: 'Bold text', keys: ['mod', 'B'] },
  { action: 'Add comment', keys: ['mod', 'alt', 'M'] },
  { action: 'Duplicate', keys: ['mod', 'D'] },
  { action: 'Reopen closed tab', keys: ['mod', 'shift', 'T'] }
]

const platforms: { value: Platform; label: string }[] = [
  { value: 'mac', label: 'Mac' },
  { value: 'windows', label: 'Windows' }
]

const ItemShortcutsDemo = () => {
  const [platform, setPlatform] = useState<Platform>('mac')

  return (
    <div className='w-full max-w-sm rounded-lg border'>
      <div className='flex items-center justify-between gap-2 border-b px-3 py-2'>
        <p className='text-sm font-medium'>Shortcuts</p>
        <div className='bg-muted flex rounded-md p-0.5' role='group' aria-label='Keyboard layout'>
          {platforms.map(option => (
            <Button
              key={option.value}
              variant='ghost'
              size='xs'
              aria-pressed={platform === option.value}
              onClick={() => setPlatform(option.value)}
              className={cn(
                'text-muted-foreground hover:bg-transparent',
                platform === option.value && 'bg-background text-foreground hover:bg-background shadow-sm'
              )}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </div>
      <ItemGroup className='p-1'>
        {shortcuts.map(shortcut => (
          <Item key={shortcut.action} size='xs' className='hover:bg-muted'>
            <ItemContent>
              <ItemTitle className='font-normal'>{shortcut.action}</ItemTitle>
            </ItemContent>
            <ItemActions>
              <KbdGroup>
                {shortcut.keys.map(key => (
                  <Kbd key={key}>{modifierLabels[platform][key] ?? key}</Kbd>
                ))}
              </KbdGroup>
            </ItemActions>
          </Item>
        ))}
      </ItemGroup>
    </div>
  )
}

export default ItemShortcutsDemo
